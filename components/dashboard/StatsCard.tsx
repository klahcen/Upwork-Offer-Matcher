import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  accent?: "default" | "success" | "warning" | "danger" | "accent";
}

const accentColors = {
  default: "text-text",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  accent: "text-accent",
};

export function StatsCard({ title, value, icon: Icon, accent = "default" }: StatsCardProps) {
  return (
    <Card className="flex items-start justify-between">
      <div>
        <p className="text-sm text-muted">{title}</p>
        <p className={cn("mt-1 font-mono text-2xl font-semibold", accentColors[accent])}>
          {value}
        </p>
      </div>
      <div className="rounded-lg bg-accent/10 p-2.5">
        <Icon className={cn("h-5 w-5", accentColors[accent])} />
      </div>
    </Card>
  );
}
