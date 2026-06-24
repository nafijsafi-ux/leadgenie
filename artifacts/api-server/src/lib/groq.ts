import Groq from "groq-sdk";
import { logger } from "./logger";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface AnalysisResult {
  score: number;
  score_label: "hot" | "warm" | "cold";
  reasoning: string[];
  company_research: string;
  email_draft: string;
}

export async function analyzeLead(lead: {
  name: string;
  company?: string | null;
  website?: string | null;
  service_needed: string;
  budget_range: string;
  timeline: string;
  project_description: string;
}, settings: {
  owner_name?: string;
  service_types?: string | null;
  min_budget?: string | null;
  ideal_client_description?: string | null;
}): Promise<AnalysisResult> {
  const prompt = `You are an expert freelance business consultant with 10 years of experience qualifying leads for freelancers. You have reviewed thousands of project briefs and know exactly which clients are serious buyers and which are time-wasters.

Analyze this lead for a freelancer and score them.

LEAD INFORMATION:
- Name: ${lead.name}
- Company: ${lead.company || "Not provided"}
- Website: ${lead.website || "Not provided"}
- Service Needed: ${lead.service_needed}
- Budget Range: ${lead.budget_range}
- Timeline: ${lead.timeline}
- Project Description: ${lead.project_description}

OWNER/FREELANCER CONTEXT:
- Owner Name: ${settings.owner_name || "Freelancer"}
- Services Offered: ${settings.service_types || "Not specified"}
- Minimum Budget: ${settings.min_budget || "Not specified"}
- Ideal Client: ${settings.ideal_client_description || "Not specified"}

SCORING RULES (think step by step):
1. Budget Fit: Does the budget match owner's minimum? Is it realistic for the scope?
2. Timeline Fit: Is the timeline reasonable for the project described?
3. Brief Quality: Is the project description clear, detailed, and specific?
4. Service Match: Does the service needed match what the owner offers?

Score:
- 70-100 = hot (strong budget, clear brief, timeline matches, service matches)
- 40-69 = warm (some positives but missing elements)
- 0-39 = cold (vague brief, no budget, unrealistic timeline, service mismatch)

EMAIL DRAFT RULES:
- Hot leads (70-100): warm, enthusiastic, suggest a discovery call
- Warm leads (40-69): professional, ask clarifying questions
- Cold leads (0-39): polite but brief, redirect to minimum requirements

Respond ONLY with valid JSON in this exact format:
{
  "score": <integer 0-100>,
  "score_label": "<hot|warm|cold>",
  "reasoning": ["<reason 1>", "<reason 2>", "<reason 3>", "<reason 4>"],
  "company_research": "<2-3 sentences about what you know or can infer about their company/website>",
  "email_draft": "<full personalized email draft ready to send, starting with Dear [Name]>"
}`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.3,
    max_tokens: 2000,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from Groq");
  }

  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Could not parse JSON from Groq response");
  }

  const result = JSON.parse(jsonMatch[0]) as AnalysisResult;

  if (result.score < 40) result.score_label = "cold";
  else if (result.score < 70) result.score_label = "warm";
  else result.score_label = "hot";

  logger.info({ score: result.score, label: result.score_label }, "AI analysis complete");
  return result;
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
