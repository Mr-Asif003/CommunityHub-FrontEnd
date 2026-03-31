import { StatCard } from "@/components/StatCard";
import { AnimatedSection } from "@/components/AnimatedSection";
import { StatusBadge } from "@/components/StatusBadge";
import { AlertTriangle, Calendar, CreditCard, MessageSquare, Users, Bell } from "lucide-react";
import { Link } from "react-router-dom";

const recentComplaints = [
  { id: 1, title: "Water leakage in Block C", status: "open" as const, date: "Mar 28" },
  { id: 2, title: "Street light not working", status: "in-progress" as const, date: "Mar 27" },
  { id: 3, title: "Garbage not collected", status: "resolved" as const, date: "Mar 25" },
];

const upcomingEvents = [
  { id: 1, title: "Community Clean-up Drive", date: "Apr 2", time: "9:00 AM" },
  { id: 2, title: "Monthly Town Hall", date: "Apr 5", time: "6:00 PM" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <AnimatedSection>
        <h1 className="font-display text-2xl md:text-3xl font-bold mb-1">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's what's happening in your community.</p>
      </AnimatedSection>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedSection delay={0}><StatCard title="Open Complaints" value={12} icon={AlertTriangle} trend="+2 this week" /></AnimatedSection>
        <AnimatedSection delay={0.1}><StatCard title="Active Members" value={245} icon={Users} trend="+8 new" trendUp /></AnimatedSection>
        <AnimatedSection delay={0.2}><StatCard title="Upcoming Events" value={3} icon={Calendar} /></AnimatedSection>
        <AnimatedSection delay={0.3}><StatCard title="Pending Bills" value="₹2,400" icon={CreditCard} /></AnimatedSection>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <AnimatedSection delay={0.2}>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold">Recent Complaints</h2>
              <Link to="/dashboard/complaints" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            <div className="space-y-3">
              {recentComplaints.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.date}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={0.3}>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold">Upcoming Events</h2>
              <Link to="/dashboard/events" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            <div className="space-y-3">
              {upcomingEvents.map((e) => (
                <div key={e.id} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex flex-col items-center justify-center text-primary shrink-0">
                    <span className="text-xs font-bold">{e.date.split(" ")[0]}</span>
                    <span className="text-lg font-bold leading-none">{e.date.split(" ")[1]}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-muted-foreground">{e.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </div>

      <AnimatedSection delay={0.4}>
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold">Recent Announcements</h2>
            <Link to="/dashboard/announcements" className="text-sm text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Bell className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">Water supply will be interrupted on April 1st (8AM-2PM)</p>
                <p className="text-xs text-muted-foreground mt-1">Posted by Admin • 2 hours ago</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <MessageSquare className="h-5 w-5 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-medium">New discussion: Should we install CCTV cameras at entrance?</p>
                <p className="text-xs text-muted-foreground mt-1">12 replies • 5 hours ago</p>
              </div>
            </div>
          </div>
        </div>
      </AnimatedSection>
    </div>
  );
}
