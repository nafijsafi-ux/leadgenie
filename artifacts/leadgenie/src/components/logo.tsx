import { Zap } from "lucide-react";

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizes = {
    sm: { icon: 16, text: "text-lg" },
    md: { icon: 20, text: "text-xl" },
    lg: { icon: 28, text: "text-3xl" },
  };
  const s = sizes[size];
  return (
    <div className="flex items-center gap-2">
      <div className="rounded-lg bg-primary p-1.5 flex items-center justify-center">
        <Zap size={s.icon} className="text-white fill-white" />
      </div>
      <span className={`font-extrabold ${s.text} text-foreground tracking-tight`}>
        LeadGenie
      </span>
    </div>
  );
}
