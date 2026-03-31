import { AnimatedSection } from "@/components/AnimatedSection";
import { Bell, MessageSquare, AlertTriangle, Calendar, CreditCard } from "lucide-react";

const notifications = [
  { id: 1, icon: AlertTriangle, title: "Your complaint has been resolved", desc: "Street light near Gate 2 has been fixed", time: "2 hours ago", read: false },
  { id: 2, icon: MessageSquare, title: "New reply on your post", desc: "Rajesh Kumar replied to your discussion", time: "5 hours ago", read: false },
  { id: 3, icon: Calendar, title: "Event reminder", desc: "Community Clean-up Drive is tomorrow at 9 AM", time: "1 day ago", read: true },
  { id: 4, icon: CreditCard, title: "Payment received", desc: "₹3,500 maintenance payment confirmed", time: "2 days ago", read: true },
  { id: 5, icon: Bell, title: "New announcement", desc: "Water supply interruption on April 1st", time: "3 days ago", read: true },
];

export default function NotificationsPage() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <AnimatedSection>
        <h1 className="font-display text-2xl font-bold">Notifications</h1>
        <p className="text-sm text-muted-foreground">Stay updated with community activity</p>
      </AnimatedSection>

      <div className="space-y-2">
        {notifications.map((n, i) => (
          <AnimatedSection key={n.id} delay={i * 0.05}>
            <div className={`rounded-xl border p-4 flex items-start gap-3 transition-colors ${n.read ? "bg-card" : "bg-primary/5 border-primary/20"}`}>
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${n.read ? "bg-muted" : "bg-primary/10"}`}>
                <n.icon className={`h-4 w-4 ${n.read ? "text-muted-foreground" : "text-primary"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{n.desc}</p>
                <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
              </div>
              {!n.read && <div className="h-2 w-2 rounded-full bg-primary mt-2 shrink-0" />}
            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  );
}
