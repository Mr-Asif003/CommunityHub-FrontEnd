import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

export function StatCard({ title, value, icon: Icon, trend, trendUp, className }: Props) {
  return (
    <div className={cn("rounded-xl border bg-card p-6 hover-lift", className)}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="h-5 w-5 text-primary" />
        </div>
      </div>
      <p className="text-3xl font-display font-bold">{value}</p>
      {trend && (
        <p className={cn("text-xs mt-1 font-medium", trendUp ? "text-success" : "text-destructive")}>
          {trend}
        </p>
      )}
    </div>
  );
}
