import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Copy, ExternalLink, Archive, CheckCircle2, Eye } from "lucide-react";
import { PrivateHeader } from "@/components/private-header";
import { ScoreBadge } from "@/components/score-badge";
import { StatCard } from "@/components/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useGetLeads, useGetLeadStats, useUpdateLead,
  getGetLeadsQueryKey, getGetLeadStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { format } from "date-fns";
import type { Lead } from "@workspace/api-client-react";

type FilterKey = "all" | "hot" | "warm" | "cold" | "new" | "contacted" | "archived";

const filters: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "hot", label: "Hot" },
  { key: "warm", label: "Warm" },
  { key: "cold", label: "Cold" },
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "archived", label: "Archived" },
];

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");
  const qc = useQueryClient();

  const scoreFilters = ["hot", "warm", "cold"];
  const statusFilters = ["new", "contacted", "archived"];

  const params = {
    search: search || undefined,
    score_label: scoreFilters.includes(activeFilter) ? activeFilter : undefined,
    status: statusFilters.includes(activeFilter) ? activeFilter : undefined,
  };

  const { data: leads, isLoading } = useGetLeads(params);
  const { data: stats } = useGetLeadStats();
  const updateLead = useUpdateLead();

  async function markContacted(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    await updateLead.mutateAsync({ id, data: { status: "contacted" } });
    qc.invalidateQueries({ queryKey: getGetLeadsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetLeadStatsQueryKey() });
    toast.success("Marked as contacted");
  }

  async function archiveLead(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    await updateLead.mutateAsync({ id, data: { status: "archived" } });
    qc.invalidateQueries({ queryKey: getGetLeadsQueryKey() });
    qc.invalidateQueries({ queryKey: getGetLeadStatsQueryKey() });
    toast.success("Lead archived");
  }

  function copyFormLink() {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");
    const url = `${window.location.origin}${base}/form`;
    navigator.clipboard.writeText(url);
    toast.success("Form link copied to clipboard!");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PrivateHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-black">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage and qualify your incoming leads.</p>
          </div>
          <button
            onClick={copyFormLink}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card text-sm font-medium hover:border-primary/50 transition-colors"
            data-testid="button-copy-form-link"
          >
            <Copy size={16} /> Copy Form Link
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats ? (
            <>
              <StatCard label="Total Leads" value={stats.total} />
              <StatCard label="Hot Leads" value={stats.hot} colorClass="text-rose-400" />
              <StatCard label="Warm Leads" value={stats.warm} colorClass="text-amber-400" />
              <StatCard label="Cold Leads" value={stats.cold} colorClass="text-blue-400" />
            </>
          ) : (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))
          )}
        </div>

        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search by name, company, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              data-testid="input-search"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeFilter === f.key
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
                data-testid={`filter-${f.key}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lead Cards */}
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : !leads?.length ? (
          <div className="text-center py-24 rounded-2xl border border-dashed border-border">
            <div className="text-5xl mb-4 text-muted-foreground">
              <Search className="inline" size={48} />
            </div>
            <h3 className="text-xl font-bold mb-2">No leads yet</h3>
            <p className="text-muted-foreground mb-6">Share your form link to start receiving inquiries.</p>
            <button onClick={copyFormLink} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity flex items-center gap-2 mx-auto">
              <Copy size={16} /> Copy Form Link
            </button>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {leads.map((lead: Lead, i: number) => (
                <motion.div
                  key={lead.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  onClick={() => setLocation(`/leads/${lead.id}`)}
                  className="rounded-xl border border-border bg-card p-5 cursor-pointer hover:border-primary/30 transition-colors"
                  data-testid={`card-lead-${lead.id}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-bold text-lg">{lead.name}</span>
                          {lead.company && <span className="text-muted-foreground text-sm">{lead.company}</span>}
                          <ScoreBadge label={lead.score_label as "hot" | "warm" | "cold" | null} score={lead.score} />
                          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                            lead.status === "new" ? "text-primary border-primary/30 bg-primary/10"
                            : lead.status === "contacted" ? "text-emerald-400 border-emerald-500/30 bg-emerald-500/10"
                            : "text-muted-foreground border-border bg-secondary"
                          }`}>{lead.status}</span>
                        </div>
                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground flex-wrap">
                          <span>{lead.service_needed}</span>
                          <span>·</span>
                          <span>{lead.budget_range}</span>
                          <span>·</span>
                          <span>{format(new Date(lead.created_at), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setLocation(`/leads/${lead.id}`)}
                        className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        title="View details"
                        data-testid={`button-view-${lead.id}`}
                      ><Eye size={16} /></button>
                      {lead.status !== "contacted" && (
                        <button
                          onClick={(e) => markContacted(lead.id, e)}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-emerald-400 hover:border-emerald-500/30 transition-colors"
                          title="Mark as contacted"
                          data-testid={`button-contact-${lead.id}`}
                        ><CheckCircle2 size={16} /></button>
                      )}
                      {lead.status !== "archived" && (
                        <button
                          onClick={(e) => archiveLead(lead.id, e)}
                          className="p-2 rounded-lg border border-border text-muted-foreground hover:text-muted-foreground/60 hover:bg-secondary transition-colors"
                          title="Archive"
                          data-testid={`button-archive-${lead.id}`}
                        ><Archive size={16} /></button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </main>
    </div>
  );
}
