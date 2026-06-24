import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Copy, ExternalLink, RefreshCw, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { PrivateHeader } from "@/components/private-header";
import { ScoreCircle, ScoreBadge } from "@/components/score-badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetLead, useUpdateLead, useDeleteLead, useAnalyzeLead,
  getGetLeadsQueryKey, getGetLeadQueryKey, getGetLeadStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function Section({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 font-bold text-left hover:bg-secondary/30 transition-colors"
      >
        <span>{title}</span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      {open && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}

export default function LeadDetail() {
  const { id } = useParams<{ id: string }>();
  const leadId = parseInt(id, 10);
  const [, setLocation] = useLocation();
  const qc = useQueryClient();

  const { data: lead, isLoading } = useGetLead(leadId, {
    query: { enabled: !!leadId, queryKey: getGetLeadQueryKey(leadId) },
  });
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();
  const analyzeLead = useAnalyzeLead();

  async function handleStatusChange(status: string) {
    await updateLead.mutateAsync({ id: leadId, data: { status } });
    qc.invalidateQueries({ queryKey: getGetLeadQueryKey(leadId) });
    qc.invalidateQueries({ queryKey: getGetLeadsQueryKey() });
    toast.success("Status updated");
  }

  async function handleDelete() {
    await deleteLead.mutateAsync({ id: leadId });
    qc.invalidateQueries({ queryKey: getGetLeadsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetLeadStatsQueryKey() });
    setLocation("/dashboard");
    toast.success("Lead deleted");
  }

  async function handleAnalyze() {
    await analyzeLead.mutateAsync({ id: leadId });
    qc.invalidateQueries({ queryKey: getGetLeadQueryKey(leadId) });
    toast.success("Analysis complete!");
  }

  function copyEmailDraft() {
    if (lead?.email_draft) {
      navigator.clipboard.writeText(lead.email_draft);
      toast.success("Email draft copied!");
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <PrivateHeader />
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-4">
          <Skeleton className="h-10 w-32" />
          <div className="grid lg:grid-cols-2 gap-6">
            <Skeleton className="h-80 rounded-xl" />
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="min-h-screen bg-background">
        <PrivateHeader />
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <h2 className="text-2xl font-bold">Lead not found</h2>
          <button onClick={() => setLocation("/dashboard")} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const reasoning: string[] = lead.reasoning ? JSON.parse(lead.reasoning) : [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PrivateHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => setLocation("/dashboard")}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
          data-testid="button-back"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-start gap-4">
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, type: "spring" }}>
                  <ScoreCircle score={lead.score} label={lead.score_label as "hot" | "warm" | "cold" | null} />
                </motion.div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl font-black">{lead.name}</h1>
                  <p className="text-muted-foreground">{lead.email}</p>
                  {lead.company && <p className="text-sm mt-1">{lead.company}</p>}
                  {lead.website && (
                    <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-primary text-sm flex items-center gap-1 mt-1 hover:underline">
                      <ExternalLink size={14} /> {lead.website}
                    </a>
                  )}
                  {lead.score_label && (
                    <div className="mt-3">
                      <ScoreBadge label={lead.score_label as "hot" | "warm" | "cold"} size="md" />
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border text-sm text-muted-foreground">
                Submitted {format(new Date(lead.created_at), "MMMM d, yyyy 'at' h:mm a")}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-4">
              <div>
                <label className="text-sm font-semibold text-muted-foreground mb-2 block">Status</label>
                <Select defaultValue={lead.status} onValueChange={handleStatusChange}>
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">New</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={analyzeLead.isPending}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-secondary text-sm font-medium hover:border-primary/30 transition-colors disabled:opacity-60"
                  data-testid="button-analyze"
                >
                  <RefreshCw size={16} className={analyzeLead.isPending ? "animate-spin" : ""} />
                  {analyzeLead.isPending ? "Analyzing..." : lead.score != null ? "Re-analyze" : "Analyze Now"}
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-destructive/30 bg-destructive/10 text-destructive text-sm font-medium hover:bg-destructive/20 transition-colors"
                      data-testid="button-delete"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this lead?</AlertDialogTitle>
                      <AlertDialogDescription>This will permanently delete {lead.name}'s lead. This action cannot be undone.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete Lead
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <Section title="Project Brief" defaultOpen>
              <div className="space-y-3 text-sm">
                {[
                  { label: "Service Needed", value: lead.service_needed },
                  { label: "Budget Range", value: lead.budget_range },
                  { label: "Timeline", value: lead.timeline },
                  { label: "How They Found You", value: lead.how_did_you_hear },
                ].filter(r => r.value).map(row => (
                  <div key={row.label} className="flex justify-between gap-4">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-medium text-right">{row.value}</span>
                  </div>
                ))}
                <div className="pt-3 border-t border-border">
                  <p className="text-muted-foreground mb-2 font-medium">Project Description</p>
                  <p className="text-foreground whitespace-pre-wrap">{lead.project_description}</p>
                </div>
              </div>
            </Section>

            <Section title="AI Analysis" defaultOpen={!!lead.score}>
              {lead.score != null ? (
                <ul className="space-y-2">
                  {reasoning.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm">
                      <span className="text-primary mt-0.5 shrink-0">·</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center py-6">
                  <p className="text-muted-foreground mb-4">No AI analysis yet.</p>
                  <button
                    onClick={handleAnalyze}
                    disabled={analyzeLead.isPending}
                    className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 mx-auto"
                  >
                    <RefreshCw size={16} className={analyzeLead.isPending ? "animate-spin" : ""} />
                    {analyzeLead.isPending ? "Analyzing..." : "Analyze Now"}
                  </button>
                </div>
              )}
            </Section>

            <Section title="Company Research">
              {lead.company_research ? (
                <p className="text-sm text-muted-foreground leading-relaxed">{lead.company_research}</p>
              ) : (
                <p className="text-sm text-muted-foreground">No company research yet. Run analysis first.</p>
              )}
            </Section>

            <Section title="Email Draft">
              {lead.email_draft ? (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-muted-foreground">{lead.email_draft.length} characters</span>
                    <button
                      onClick={copyEmailDraft}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-secondary transition-colors"
                      data-testid="button-copy-email"
                    >
                      <Copy size={14} /> Copy
                    </button>
                  </div>
                  <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-sans leading-relaxed">{lead.email_draft}</pre>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No email draft yet. Run analysis first.</p>
              )}
            </Section>
          </div>
        </div>
      </main>
    </div>
  );
}
