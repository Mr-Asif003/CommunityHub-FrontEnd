import { cn } from "@/lib/utils";

type Status = "open" | "in-progress" | "resolved" | "closed" | "pending" | "active" | "upcoming" | "completed" | "paid" | "unpaid";

const statusStyles: Record<Status, string> = {
  open: "bg-warning/10 text-warning",
  "in-progress": "bg-info/10 text-info",
  resolved: "bg-success/10 text-success",
  closed: "bg-muted text-muted-foreground",
  pending: "bg-warning/10 text-warning",
  active: "bg-success/10 text-success",
  upcoming: "bg-info/10 text-info",
  completed: "bg-success/10 text-success",
  paid: "bg-success/10 text-success",
  unpaid: "bg-destructive/10 text-destructive",
};

interface Props {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: Props) {
  return (
    <span className={cn("inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize", statusStyles[status], className)}>
      {status.replace("-", " ")}
    </span>
  );
}
