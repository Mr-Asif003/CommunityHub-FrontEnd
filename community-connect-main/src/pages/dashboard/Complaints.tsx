import { AnimatedSection } from "@/components/AnimatedSection";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Filter } from "lucide-react";
import { Link } from "react-router-dom";

const complaints = [
  { id: 1, title: "Water leakage in Block C parking", status: "open" as const, category: "Plumbing", date: "Mar 28", author: "Rahul S." },
  { id: 2, title: "Street light not working near Gate 2", status: "in-progress" as const, category: "Electrical", date: "Mar 27", author: "Priya K." },
  { id: 3, title: "Garbage not collected for 3 days", status: "resolved" as const, category: "Sanitation", date: "Mar 25", author: "Anita D." },
  { id: 4, title: "Broken bench in garden area", status: "open" as const, category: "Maintenance", date: "Mar 24", author: "Suresh M." },
  { id: 5, title: "Noise complaint from unit 401", status: "closed" as const, category: "Noise", date: "Mar 22", author: "Meera R." },
];

export default function ComplaintsPage() {
  return (
    <div className="space-y-6">
      <AnimatedSection>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Complaints</h1>
            <p className="text-sm text-muted-foreground">Track and manage community issues</p>
          </div>
          <Button className="gradient-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" /> New Complaint
          </Button>
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search complaints..." className="pl-10" />
          </div>
          <Button variant="outline" size="icon"><Filter className="h-4 w-4" /></Button>
        </div>
      </AnimatedSection>

      <div className="space-y-3">
        {complaints.map((c, i) => (
          <AnimatedSection key={c.id} delay={i * 0.05}>
            <div className="rounded-xl border bg-card p-4 hover-lift cursor-pointer">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm">{c.title}</h3>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>{c.category}</span>
                    <span>•</span>
                    <span>{c.author}</span>
                    <span>•</span>
                    <span>{c.date}</span>
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </div>
            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  );
}
