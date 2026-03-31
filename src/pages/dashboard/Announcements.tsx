import { AnimatedSection } from "@/components/AnimatedSection";
import { Bell, Megaphone } from "lucide-react";

const announcements = [
  { id: 1, title: "Water supply interruption on April 1st", content: "Due to pipeline maintenance, water supply will be interrupted from 8 AM to 2 PM on April 1st. Please store water accordingly.", date: "Mar 29, 2026", author: "Admin", priority: "high" },
  { id: 2, title: "New parking rules effective April 5th", content: "All residents must display parking stickers on their vehicles. Unregistered vehicles will be towed.", date: "Mar 27, 2026", author: "Admin", priority: "medium" },
  { id: 3, title: "Community garden open for planting", content: "The community garden plots are now available for spring planting. Contact the office to reserve your plot.", date: "Mar 25, 2026", author: "Garden Committee", priority: "low" },
];

export default function AnnouncementsPage() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <AnimatedSection>
        <h1 className="font-display text-2xl font-bold">Announcements</h1>
        <p className="text-sm text-muted-foreground">Important updates from your community</p>
      </AnimatedSection>

      {announcements.map((a, i) => (
        <AnimatedSection key={a.id} delay={i * 0.1}>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-start gap-3">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${a.priority === "high" ? "bg-destructive/10" : "bg-primary/10"}`}>
                {a.priority === "high" ? <Megaphone className="h-5 w-5 text-destructive" /> : <Bell className="h-5 w-5 text-primary" />}
              </div>
              <div>
                <h3 className="font-display font-semibold">{a.title}</h3>
                <p className="text-sm text-muted-foreground mt-2">{a.content}</p>
                <p className="text-xs text-muted-foreground mt-3">Posted by {a.author} • {a.date}</p>
              </div>
            </div>
          </div>
        </AnimatedSection>
      ))}
    </div>
  );
}
