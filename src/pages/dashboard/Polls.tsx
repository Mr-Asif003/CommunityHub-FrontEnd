import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Plus, Vote, CheckCircle } from "lucide-react";

const polls = [
  { id: 1, question: "Should we install CCTV cameras at all entrances?", votes: 156, options: [
    { label: "Yes, for safety", pct: 72 }, { label: "No, privacy concern", pct: 18 }, { label: "Only at main gate", pct: 10 }
  ], status: "active" as const },
  { id: 2, question: "Preferred time for weekend community meetings?", votes: 89, options: [
    { label: "Saturday 10 AM", pct: 45 }, { label: "Sunday 11 AM", pct: 35 }, { label: "Saturday 4 PM", pct: 20 }
  ], status: "active" as const },
  { id: 3, question: "Should pets be allowed in common areas?", votes: 210, options: [
    { label: "Yes", pct: 55 }, { label: "No", pct: 30 }, { label: "With restrictions", pct: 15 }
  ], status: "completed" as const },
];

export default function PollsPage() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <AnimatedSection>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Polls</h1>
            <p className="text-sm text-muted-foreground">Vote on community decisions</p>
          </div>
          <Button className="gradient-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" /> Create Poll
          </Button>
        </div>
      </AnimatedSection>

      {polls.map((p, i) => (
        <AnimatedSection key={p.id} delay={i * 0.1}>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-start justify-between mb-4">
              <h3 className="font-display font-semibold">{p.question}</h3>
              {p.status === "completed" && <CheckCircle className="h-5 w-5 text-success shrink-0" />}
            </div>
            <div className="space-y-3 mb-4">
              {p.options.map((o) => (
                <div key={o.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{o.label}</span>
                    <span className="text-muted-foreground">{o.pct}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full gradient-primary rounded-full transition-all duration-500" style={{ width: `${o.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span><Vote className="h-3 w-3 inline mr-1" />{p.votes} votes</span>
              {p.status === "active" && <Button size="sm" variant="outline">Vote</Button>}
            </div>
          </div>
        </AnimatedSection>
      ))}
    </div>
  );
}
