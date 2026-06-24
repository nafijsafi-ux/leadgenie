import { PrivateHeader } from "@/components/private-header";
import { StatCard } from "@/components/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetLeadStats, useGetLeadAnalytics } from "@workspace/api-client-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
  BarChart, Bar,
} from "recharts";
import { format, parseISO } from "date-fns";

const SCORE_COLORS: Record<string, string> = {
  hot: "#f43f5e",
  warm: "#f59e0b",
  cold: "#3b82f6",
};

const CHART_COLORS = ["#7c3aed", "#a855f7", "#c084fc", "#ddd6fe", "#ede9fe"];

export default function Analytics() {
  const { data: stats } = useGetLeadStats();
  const { data: analytics, isLoading } = useGetLeadAnalytics();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PrivateHeader />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-black">Analytics</h1>
          <p className="text-muted-foreground mt-1">Insights about your lead pipeline.</p>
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
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          )}
        </div>

        {isLoading ? (
          <div className="grid lg:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : !analytics || analytics.volumeByDay.every(d => d.count === 0) && analytics.scoreDistribution.every(s => s.count === 0) ? (
          <div className="text-center py-24 rounded-2xl border border-dashed border-border">
            <h3 className="text-xl font-bold mb-2">No data yet</h3>
            <p className="text-muted-foreground">Analytics will appear here once you have leads.</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Volume */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold mb-4">Lead Volume (Last 30 Days)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={analytics?.volumeByDay.map(d => ({ ...d, date: format(parseISO(d.date), "MMM d") }))}>
                  <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  <Line type="monotone" dataKey="count" stroke="#7c3aed" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Score Distribution */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold mb-4">Score Distribution</h3>
              {analytics?.scoreDistribution.some(s => s.count > 0) ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={analytics.scoreDistribution.filter(s => s.count > 0)}
                      cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                      dataKey="count" nameKey="label"
                    >
                      {analytics.scoreDistribution.filter(s => s.count > 0).map((entry) => (
                        <Cell key={entry.label} fill={SCORE_COLORS[entry.label] || "#7c3aed"} />
                      ))}
                    </Pie>
                    <Legend formatter={(val) => <span style={{ color: "hsl(var(--foreground))", textTransform: "capitalize" }}>{val}</span>} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">No scored leads yet</div>
              )}
            </div>

            {/* Service Breakdown */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold mb-4">Service Breakdown</h3>
              {analytics?.serviceBreakdown.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={analytics.serviceBreakdown} layout="vertical">
                    <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="label" width={120} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Bar dataKey="count" fill="#7c3aed" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">No data yet</div>
              )}
            </div>

            {/* Budget Breakdown */}
            <div className="rounded-xl border border-border bg-card p-6">
              <h3 className="font-bold mb-4">Budget Range Breakdown</h3>
              {analytics?.budgetBreakdown.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={analytics.budgetBreakdown} layout="vertical">
                    <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="label" width={100} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Bar dataKey="count" fill="#a855f7" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[220px] text-muted-foreground text-sm">No data yet</div>
              )}
            </div>

            {/* Source Breakdown */}
            {analytics?.sourceBreakdown.length ? (
              <div className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
                <h3 className="font-bold mb-4">Lead Sources</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={analytics.sourceBreakdown}>
                    <XAxis dataKey="label" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8 }} />
                    <Bar dataKey="count" fill="#c084fc" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : null}
          </div>
        )}
      </main>
    </div>
  );
}
