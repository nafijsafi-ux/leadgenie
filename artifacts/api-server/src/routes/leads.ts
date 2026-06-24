import { Router, type IRouter } from "express";
import { eq, desc, ilike, or, sql } from "drizzle-orm";
import { db, leadsTable, settingsTable } from "@workspace/db";
import {
  GetLeadsQueryParams,
  GetLeadParams,
  UpdateLeadParams,
  UpdateLeadBody,
  DeleteLeadParams,
  AnalyzeLeadParams,
  CreateLeadBody,
} from "@workspace/api-zod";
import { analyzeLead, sendTelegramNotification } from "../lib/groq";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/leads/stats", async (_req, res): Promise<void> => {
  const leads = await db.select().from(leadsTable);
  const stats = {
    total: leads.length,
    hot: leads.filter((l) => l.score_label === "hot").length,
    warm: leads.filter((l) => l.score_label === "warm").length,
    cold: leads.filter((l) => l.score_label === "cold").length,
    new_count: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
    archived: leads.filter((l) => l.status === "archived").length,
  };
  res.json(stats);
});

router.get("/leads/analytics", async (_req, res): Promise<void> => {
  const leads = await db.select().from(leadsTable);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const volumeMap = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    volumeMap.set(d.toISOString().split("T")[0], 0);
  }
  for (const lead of leads) {
    const d = new Date(lead.created_at).toISOString().split("T")[0];
    if (volumeMap.has(d)) {
      volumeMap.set(d, (volumeMap.get(d) || 0) + 1);
    }
  }
  const volumeByDay = Array.from(volumeMap.entries()).map(([date, count]) => ({ date, count }));

  const scoreMap: Record<string, number> = { hot: 0, warm: 0, cold: 0 };
  for (const lead of leads) {
    if (lead.score_label && lead.score_label in scoreMap) {
      scoreMap[lead.score_label]++;
    }
  }
  const scoreDistribution = Object.entries(scoreMap).map(([label, count]) => ({ label, count }));

  const serviceMap = new Map<string, number>();
  for (const lead of leads) {
    serviceMap.set(lead.service_needed, (serviceMap.get(lead.service_needed) || 0) + 1);
  }
  const serviceBreakdown = Array.from(serviceMap.entries()).map(([label, count]) => ({ label, count }));

  const budgetMap = new Map<string, number>();
  for (const lead of leads) {
    budgetMap.set(lead.budget_range, (budgetMap.get(lead.budget_range) || 0) + 1);
  }
  const budgetBreakdown = Array.from(budgetMap.entries()).map(([label, count]) => ({ label, count }));

  const sourceMap = new Map<string, number>();
  for (const lead of leads) {
    if (lead.how_did_you_hear) {
      sourceMap.set(lead.how_did_you_hear, (sourceMap.get(lead.how_did_you_hear) || 0) + 1);
    }
  }
  const sourceBreakdown = Array.from(sourceMap.entries()).map(([label, count]) => ({ label, count }));

  res.json({ volumeByDay, scoreDistribution, serviceBreakdown, budgetBreakdown, sourceBreakdown });
});

router.get("/leads", async (req, res): Promise<void> => {
  const parsed = GetLeadsQueryParams.safeParse(req.query);

  let query = db.select().from(leadsTable).$dynamic();

  if (parsed.success) {
    const { status, search, score_label } = parsed.data;
    if (status) {
      query = query.where(eq(leadsTable.status, status));
    }
    if (score_label) {
      query = query.where(eq(leadsTable.score_label, score_label));
    }
    if (search) {
      query = query.where(
        or(
          ilike(leadsTable.name, `%${search}%`),
          ilike(leadsTable.email, `%${search}%`),
          ilike(sql`COALESCE(${leadsTable.company}, '')`, `%${search}%`)
        )
      );
    }
  }

  const leads = await query.orderBy(desc(leadsTable.created_at));
  res.json(leads);
});

router.post("/leads", async (req, res): Promise<void> => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [lead] = await db.insert(leadsTable).values({
    ...parsed.data,
    status: "new",
  }).returning();

  res.status(201).json({ success: true, leadId: lead.id });

  // Async AI analysis in background
  (async () => {
    try {
      const [settings] = await db.select().from(settingsTable).limit(1);
      const result = await analyzeLead(lead, settings || {});

      const updated = await db.update(leadsTable)
        .set({
          score: result.score,
          score_label: result.score_label,
          reasoning: JSON.stringify(result.reasoning),
          company_research: result.company_research,
          email_draft: result.email_draft,
          updated_at: new Date(),
        })
        .where(eq(leadsTable.id, lead.id))
        .returning();

      if (settings?.telegram_bot_token && settings?.telegram_chat_id) {
        const emoji = result.score_label === "hot" ? "🔥" : result.score_label === "warm" ? "🌤️" : "❄️";
        const label = result.score_label.toUpperCase();
        const dashboardUrl = process.env.REPLIT_DOMAINS
          ? `https://${process.env.REPLIT_DOMAINS.split(",")[0]}`
          : "http://localhost";
        const msg = `${emoji} NEW ${label} LEAD\n\n👤 Name: ${lead.name}\n🏢 Company: ${lead.company || "N/A"}\n📧 Email: ${lead.email}\n💼 Service: ${lead.service_needed}\n💰 Budget: ${lead.budget_range}\n⏰ Timeline: ${lead.timeline}\n📊 Score: ${result.score}/100\n\n🤖 AI Summary: ${result.reasoning[0] || ""}\n\nView full details: ${dashboardUrl}/leads/${lead.id}`;
        await sendTelegramNotification(settings.telegram_bot_token, settings.telegram_chat_id, msg);
      }
    } catch (err) {
      logger.error({ err, leadId: lead.id }, "Background AI analysis failed");
    }
  })();
});

router.get("/leads/:id", async (req, res): Promise<void> => {
  const params = GetLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid lead ID" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, params.data.id));
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json(lead);
});

router.patch("/leads/:id", async (req, res): Promise<void> => {
  const params = UpdateLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid lead ID" });
    return;
  }

  const parsed = UpdateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [lead] = await db.update(leadsTable)
    .set({ ...parsed.data, updated_at: new Date() })
    .where(eq(leadsTable.id, params.data.id))
    .returning();

  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json(lead);
});

router.delete("/leads/:id", async (req, res): Promise<void> => {
  const params = DeleteLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid lead ID" });
    return;
  }

  const [lead] = await db.delete(leadsTable).where(eq(leadsTable.id, params.data.id)).returning();
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json({ success: true });
});

router.post("/leads/:id/analyze", async (req, res): Promise<void> => {
  const params = AnalyzeLeadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid lead ID" });
    return;
  }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, params.data.id));
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  const [settings] = await db.select().from(settingsTable).limit(1);
  const result = await analyzeLead(lead, settings || {});

  const [updated] = await db.update(leadsTable)
    .set({
      score: result.score,
      score_label: result.score_label,
      reasoning: JSON.stringify(result.reasoning),
      company_research: result.company_research,
      email_draft: result.email_draft,
      updated_at: new Date(),
    })
    .where(eq(leadsTable.id, params.data.id))
    .returning();

  res.json(updated);
});

export default router;
