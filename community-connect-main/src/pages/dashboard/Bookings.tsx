import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { Plus, Calendar } from "lucide-react";

const bookings = [
  { id: 1, amenity: "Community Hall", date: "Apr 5, 2026", time: "2:00 PM - 5:00 PM", status: "pending" as const },
  { id: 2, amenity: "Swimming Pool", date: "Apr 2, 2026", time: "6:00 AM - 8:00 AM", status: "active" as const },
  { id: 3, amenity: "Tennis Court", date: "Mar 30, 2026", time: "7:00 AM - 9:00 AM", status: "completed" as const },
];

const amenities = [
  { name: "Community Hall", available: true, rate: "₹2,000/session" },
  { name: "Swimming Pool", available: true, rate: "₹500/month" },
  { name: "Tennis Court", available: false, rate: "₹300/hour" },
  { name: "Gym", available: true, rate: "₹800/month" },
  { name: "Party Lawn", available: true, rate: "₹5,000/event" },
];

export default function BookingsPage() {
  return (
    <div className="space-y-8">
      <AnimatedSection>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Bookings</h1>
            <p className="text-sm text-muted-foreground">Book community amenities</p>
          </div>
          <Button className="gradient-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" /> New Booking
          </Button>
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <h2 className="font-display font-semibold mb-4">Available Amenities</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {amenities.map((a) => (
            <div key={a.name} className="rounded-xl border bg-card p-4 hover-lift">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-sm">{a.name}</h3>
                <span className={`h-2 w-2 rounded-full ${a.available ? "bg-success" : "bg-destructive"}`} />
              </div>
              <p className="text-sm text-muted-foreground mb-3">{a.rate}</p>
              <Button size="sm" variant="outline" className="w-full" disabled={!a.available}>
                <Calendar className="h-3 w-3 mr-1" /> {a.available ? "Book" : "Unavailable"}
              </Button>
            </div>
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.2}>
        <h2 className="font-display font-semibold mb-4">My Bookings</h2>
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-xl border bg-card p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">{b.amenity}</p>
                <p className="text-xs text-muted-foreground">{b.date} • {b.time}</p>
              </div>
              <StatusBadge status={b.status} />
            </div>
          ))}
        </div>
      </AnimatedSection>
    </div>
  );
}
