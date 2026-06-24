import { Router, type IRouter } from "express";
import { db, settingsTable } from "@workspace/db";
import { SaveSettingsBody } from "@workspace/api-zod";
import { sendTelegramNotification } from "../lib/groq";

const router: IRouter = Router();

router.get("/settings", async (_req, res): Promise<void> => {
  let [settings] = await db.select().from(settingsTable).limit(1);

  if (!settings) {
    [settings] = await db.insert(settingsTable).values({
      owner_name: "Freelancer",
      custom_form_title: "Work With Me",
    }).returning();
  }

  res.json(settings);
});

router.post("/settings", async (req, res): Promise<void> => {
  const parsed = SaveSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db.select().from(settingsTable).limit(1);

  let settings;
  if (existing) {
    const result = await db.update(settingsTable)
      .set(parsed.data)
      .returning();
    settings = result[0];
  } else {
    const result = await db.insert(settingsTable)
      .values({ ...parsed.data, owner_name: parsed.data.owner_name || "Freelancer" })
      .returning();
    settings = result[0];
  }

  res.json(settings);
});

router.post("/settings/test-telegram", async (req, res): Promise<void> => {
  const [settings] = await db.select().from(settingsTable).limit(1);

  if (!settings?.telegram_bot_token || !settings?.telegram_chat_id) {
    res.status(400).json({ success: false, message: "Telegram credentials not configured. Please save your bot token and chat ID first." });
    return;
  }

  await sendTelegramNotification(
    settings.telegram_bot_token,
    settings.telegram_chat_id,
    "🎉 LeadGenie test notification! Your Telegram notifications are working correctly."
  );

  res.json({ success: true, message: "Test notification sent successfully!" });
});

export default router;
