import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Plus, Users, Home, AlertTriangle, MessageSquare,
  BarChart3, Calendar, CreditCard, Bell, User, Bookmark,
  ShoppingBag, Settings, Vote, ChevronLeft, ChevronRight, MessagesSquare
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState } from "react";
import { cn } from "@/lib/utils";

const sections = [
  {
    label: "Overview",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/dashboard/my-communities", label: "Communities", icon: Users },
      { to: "/dashboard/community", label: "Community Home", icon: Home },
      { to: "/dashboard/community-chat", label: "Community Chat", icon: MessagesSquare },
    ],
  },
  {
    label: "Features",
    items: [
      { to: "/dashboard/complaints", label: "Complaints", icon: AlertTriangle },
      { to: "/dashboard/discussions", label: "Discussions", icon: MessageSquare },
      { to: "/dashboard/polls", label: "Polls", icon: Vote },
      { to: "/dashboard/events", label: "Events", icon: Calendar },
      { to: "/dashboard/bookings", label: "Bookings", icon: Bookmark },
      { to: "/dashboard/payments", label: "Payments", icon: CreditCard },
      { to: "/dashboard/services", label: "Services", icon: ShoppingBag },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "/dashboard/announcements", label: "Announcements", icon: Bell },
      { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
      { to: "/dashboard/profile", label: "Profile", icon: User },
      { to: "/dashboard/admin", label: "Admin Panel", icon: Settings },
    ],
  },
];

export function DashboardSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  return (
    <aside
      className={cn(
        "hidden lg:flex flex-col border-r bg-sidebar h-screen sticky top-0 transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex items-center justify-between p-4 border-b">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
              <Users className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold truncate">CommunityHub</span>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-6">
        {sections.map((s) => (
          <div key={s.label}>
            {!collapsed && (
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                {s.label}
              </p>
            )}
            <div className="space-y-1">
              {s.items.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      collapsed && "justify-center px-2"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t flex justify-center">
        <ThemeToggle />
      </div>
    </aside>
  );
}
