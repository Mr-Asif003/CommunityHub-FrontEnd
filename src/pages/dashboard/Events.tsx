import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Plus, MapPin, Clock, Users } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";

const events = [
  { id: 1, title: "Community Clean-up Drive", date: "Apr 2, 2026", time: "9:00 AM - 12:00 PM", location: "Main Garden", attendees: 45, status: "upcoming" as const },
  { id: 2, title: "Monthly Town Hall Meeting", date: "Apr 5, 2026", time: "6:00 PM - 8:00 PM", location: "Community Hall", attendees: 120, status: "upcoming" as const },
  { id: 3, title: "Kids Summer Camp Registration", date: "Apr 10, 2026", time: "10:00 AM - 1:00 PM", location: "Block A Lobby", attendees: 30, status: "upcoming" as const },
  { id: 4, title: "Holi Celebration", date: "Mar 14, 2026", time: "10:00 AM - 3:00 PM", location: "Central Lawn", attendees: 200, status: "completed" as const },
];

export default function EventsPage() {
  return (
    <div className="space-y-6">
      <AnimatedSection>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Events</h1>
            <p className="text-sm text-muted-foreground">Community events and gatherings</p>
          </div>
          <Button className="gradient-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" /> Create Event
          </Button>
        </div>
      </AnimatedSection>

      <div className="grid md:grid-cols-2 gap-4">
        {events.map((e, i) => (
          <AnimatedSection key={e.id} delay={i * 0.08}>
            <div className="rounded-xl border bg-card p-6 hover-lift">
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-display font-semibold">{e.title}</h3>
                <StatusBadge status={e.status} />
              </div>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="flex items-center gap-2"><Clock className="h-4 w-4" />{e.date} • {e.time}</p>
                <p className="flex items-center gap-2"><MapPin className="h-4 w-4" />{e.location}</p>
                <p className="flex items-center gap-2"><Users className="h-4 w-4" />{e.attendees} attending</p>
              </div>
              {e.status === "upcoming" && (
                <Button size="sm" variant="outline" className="mt-4 w-full">RSVP</Button>
              )}
            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  );
}
