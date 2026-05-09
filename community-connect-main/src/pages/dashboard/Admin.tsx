import { AnimatedSection } from "@/components/AnimatedSection";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Users, AlertTriangle, Bell, BarChart3, UserPlus, Trash2 } from "lucide-react";

const members = [
  { name: "Priya Sharma", role: "Admin", email: "priya@example.com", joined: "Jan 2026" },
  { name: "Rajesh Kumar", role: "Member", email: "rajesh@example.com", joined: "Feb 2026" },
  { name: "Anita Desai", role: "Moderator", email: "anita@example.com", joined: "Jan 2026" },
  { name: "Suresh M.", role: "Member", email: "suresh@example.com", joined: "Mar 2026" },
];

const recentComplaints = [
  { title: "Water leakage in Block C", status: "open" as const, date: "Mar 28" },
  { title: "Parking violation", status: "in-progress" as const, date: "Mar 27" },
  { title: "Noise complaint", status: "resolved" as const, date: "Mar 25" },
];

export default function AdminPage() {
  return (
    <div className="space-y-8">
      <AnimatedSection>
        <h1 className="font-display text-2xl font-bold">Admin Panel</h1>
        <p className="text-sm text-muted-foreground">Manage your community</p>
      </AnimatedSection>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <AnimatedSection><StatCard title="Total Members" value={245} icon={Users} trend="+8 this month" trendUp /></AnimatedSection>
        <AnimatedSection delay={0.05}><StatCard title="Open Complaints" value={12} icon={AlertTriangle} /></AnimatedSection>
        <AnimatedSection delay={0.1}><StatCard title="Announcements" value={5} icon={Bell} /></AnimatedSection>
        <AnimatedSection delay={0.15}><StatCard title="Collection Rate" value="87%" icon={BarChart3} trend="+5% vs last month" trendUp /></AnimatedSection>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <AnimatedSection delay={0.2}>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold">Member Management</h2>
              <Button size="sm" className="gradient-primary text-primary-foreground"><UserPlus className="h-3 w-3 mr-1" /> Add</Button>
            </div>
            <div className="space-y-3">
              {members.map((m) => (
                <div key={m.email} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                      {m.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{m.name}</p>
                      <p className="text-xs text-muted-foreground">{m.role} • {m.joined}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </AnimatedSection>

        <AnimatedSection delay={0.3}>
          <div className="rounded-xl border bg-card p-6">
            <h2 className="font-display font-semibold mb-4">Complaint Overview</h2>
            <div className="space-y-3 mb-6">
              {recentComplaints.map((c) => (
                <div key={c.title} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground">{c.date}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 rounded-lg bg-warning/10">
                <p className="text-xl font-bold text-warning">5</p>
                <p className="text-xs text-muted-foreground">Open</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-info/10">
                <p className="text-xl font-bold text-info">4</p>
                <p className="text-xs text-muted-foreground">In Progress</p>
              </div>
              <div className="text-center p-3 rounded-lg bg-success/10">
                <p className="text-xl font-bold text-success">3</p>
                <p className="text-xs text-muted-foreground">Resolved</p>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
