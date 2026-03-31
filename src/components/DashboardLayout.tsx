import { Outlet, Link, useLocation } from "react-router-dom";
import { DashboardSidebar } from "./DashboardSidebar";
import { ThemeToggle } from "./ThemeToggle";
import { Menu, X, Users } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutDashboard, Home, AlertTriangle, MessageSquare, Vote,
  Calendar, Bookmark, CreditCard, ShoppingBag, Bell, User, Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

const mobileLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/dashboard/community", label: "Community", icon: Home },
  { to: "/dashboard/complaints", label: "Complaints", icon: AlertTriangle },
  { to: "/dashboard/discussions", label: "Discussions", icon: MessageSquare },
  { to: "/dashboard/polls", label: "Polls", icon: Vote },
  { to: "/dashboard/events", label: "Events", icon: Calendar },
  { to: "/dashboard/bookings", label: "Bookings", icon: Bookmark },
  { to: "/dashboard/payments", label: "Payments", icon: CreditCard },
  { to: "/dashboard/services", label: "Services", icon: ShoppingBag },
  { to: "/dashboard/announcements", label: "Announcements", icon: Bell },
  { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { to: "/dashboard/profile", label: "Profile", icon: User },
  { to: "/dashboard/admin", label: "Admin", icon: Settings },
];

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-50 glass border-b flex items-center justify-between h-14 px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center">
              <Users className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold">CommunityHub</span>
          </Link>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-muted">
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden bg-card border-b"
            >
              <nav className="p-3 grid grid-cols-3 gap-2">
                {mobileLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-medium transition-colors",
                      location.pathname === item.to ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
