import { logger } from "./logger";

export interface AnalysisResult {
  score: number;
  score_label: "hot" | "warm" | "cold";
  reasoning: string[];
  company_research: string;
  email_draft: string;
}

export async function analyzeLeadWithN8n(lead: {
  id: number;
  name: string;
  email: string;
  company?: string | null;
  website?: string | null;
  service_needed: string;
  budget_range: string;
  timeline: string;
  project_description: string;
}): Promise<void> {
  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new Error("N8N_WEBHOOK_URL is not set");
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      leadId: lead.id,
      name: lead.name,
      email: lead.email,
      company: lead.company || "",
      website: lead.website || "",
      service_needed: lead.service_needed,
      budget_range: lead.budget_range,
      timeline: lead.timeline,
      project_description: lead.project_description,
    }),
  });

  if (!response.ok) {
    throw new Error(`n8n webhook failed: ${response.status}`);
  }

  logger.info({ leadId: lead.id }, "Lead sent to n8n agent for analysis");
}

export async function sendTelegramNotification(
  botToken: string,
  chatId: string,
  message: string
): Promise<void> {
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: "HTML" }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Telegram error: ${err}`);
  }
}
