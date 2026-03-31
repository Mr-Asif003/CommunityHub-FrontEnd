import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Users } from "lucide-react";
import { Link } from "react-router-dom";

export default function CommunityHome() {
  return (
    <div className="space-y-8">
      <AnimatedSection>
        <div className="rounded-2xl gradient-primary p-8 text-primary-foreground">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-16 w-16 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
              <Users className="h-8 w-8" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">Sunshine Colony</h1>
              <p className="text-primary-foreground/80">Mumbai, Maharashtra • 245 members</p>
            </div>
          </div>
          <p className="text-primary-foreground/80 text-sm max-w-2xl">
            A vibrant residential community focused on clean living, mutual support, and neighborhood improvement.
          </p>
        </div>
      </AnimatedSection>

      <div className="grid sm:grid-cols-3 gap-4">
        <AnimatedSection delay={0.1}>
          <div className="rounded-xl border bg-card p-4 text-center hover-lift">
            <p className="text-2xl font-display font-bold">245</p>
            <p className="text-sm text-muted-foreground">Members</p>
          </div>
        </AnimatedSection>
        <AnimatedSection delay={0.15}>
          <div className="rounded-xl border bg-card p-4 text-center hover-lift">
            <p className="text-2xl font-display font-bold">12</p>
            <p className="text-sm text-muted-foreground">Open Issues</p>
          </div>
        </AnimatedSection>
        <AnimatedSection delay={0.2}>
          <div className="rounded-xl border bg-card p-4 text-center hover-lift">
            <p className="text-2xl font-display font-bold">3</p>
            <p className="text-sm text-muted-foreground">Upcoming Events</p>
          </div>
        </AnimatedSection>
      </div>

      <AnimatedSection delay={0.3}>
        <h2 className="font-display font-semibold text-lg mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link to="/dashboard/complaints">
            <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
              📋 <span className="text-xs">Report Issue</span>
            </Button>
          </Link>
          <Link to="/dashboard/discussions">
            <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
              💬 <span className="text-xs">Discussion</span>
            </Button>
          </Link>
          <Link to="/dashboard/events">
            <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
              📅 <span className="text-xs">Events</span>
            </Button>
          </Link>
          <Link to="/dashboard/payments">
            <Button variant="outline" className="w-full h-auto py-4 flex-col gap-2">
              💳 <span className="text-xs">Pay Bills</span>
            </Button>
          </Link>
        </div>
      </AnimatedSection>
    </div>
  );
}
