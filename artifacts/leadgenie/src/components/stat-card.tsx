import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: number | string;
  icon?: string;
  colorClass?: string;
}

export function StatCard({ label, value, icon, colorClass }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground font-medium">{label}</span>
        {icon && <span className="text-xl">{icon}</span>}
      </div>
      <span className={cn("text-4xl font-black tracking-tight", colorClass ?? "text-foreground")}>
        {value}
      </span>
    </div>
  );
}
