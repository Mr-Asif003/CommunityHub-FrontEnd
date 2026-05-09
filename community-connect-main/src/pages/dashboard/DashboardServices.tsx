import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Star, ArrowRight, Wrench, Paintbrush, Zap, Droplets, Bug, Truck } from "lucide-react";

const categories = [
  { icon: Wrench, title: "Plumbing", count: 24 },
  { icon: Paintbrush, title: "Painting", count: 18 },
  { icon: Zap, title: "Electrician", count: 32 },
  { icon: Droplets, title: "Cleaning", count: 45 },
  { icon: Bug, title: "Pest Control", count: 12 },
  { icon: Truck, title: "Moving", count: 8 },
];

const providers = [
  { name: "QuickFix Plumbing", category: "Plumbing", rating: 4.8, reviews: 120, price: "₹500/hr" },
  { name: "BrightHome Cleaning", category: "Cleaning", rating: 4.9, reviews: 210, price: "₹800/visit" },
  { name: "PowerUp Electricals", category: "Electrician", rating: 4.7, reviews: 95, price: "₹600/hr" },
  { name: "PaintPro Services", category: "Painting", rating: 4.6, reviews: 67, price: "₹1,200/room" },
];

export default function DashboardServicesPage() {
  return (
    <div className="space-y-8">
      <AnimatedSection>
        <h1 className="font-display text-2xl font-bold">Services</h1>
        <p className="text-sm text-muted-foreground">Book local services from trusted providers</p>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {categories.map((c) => (
            <div key={c.title} className="rounded-xl border bg-card p-3 text-center hover-lift cursor-pointer">
              <c.icon className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-xs font-medium">{c.title}</p>
              <p className="text-xs text-muted-foreground">{c.count}</p>
            </div>
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.2}>
        <h2 className="font-display font-semibold mb-4">Available Providers</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {providers.map((p) => (
            <div key={p.name} className="rounded-xl border bg-card p-5 hover-lift">
              <div className="flex items-center gap-3 mb-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center font-display font-bold text-primary">
                  {p.name[0]}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{p.name}</h3>
                  <p className="text-xs text-muted-foreground">{p.category}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-warning text-warning" />
                  <span className="font-medium">{p.rating}</span>
                  <span className="text-muted-foreground">({p.reviews})</span>
                </div>
                <span className="text-sm font-semibold text-primary">{p.price}</span>
              </div>
              <Button size="sm" variant="outline" className="w-full mt-4">
                Book <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
          ))}
        </div>
      </AnimatedSection>
    </div>
  );
}
