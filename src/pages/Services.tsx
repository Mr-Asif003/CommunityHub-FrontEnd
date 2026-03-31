import { AnimatedSection } from "@/components/AnimatedSection";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Wrench, Paintbrush, Zap, Droplets, Bug, Truck, Star, ArrowRight } from "lucide-react";

const categories = [
  { icon: Wrench, title: "Plumbing", providers: 24 },
  { icon: Paintbrush, title: "Painting", providers: 18 },
  { icon: Zap, title: "Electrician", providers: 32 },
  { icon: Droplets, title: "Cleaning", providers: 45 },
  { icon: Bug, title: "Pest Control", providers: 12 },
  { icon: Truck, title: "Moving", providers: 8 },
];

const providers = [
  { name: "QuickFix Plumbing", category: "Plumbing", rating: 4.8, reviews: 120, price: "₹500/hr" },
  { name: "BrightHome Cleaning", category: "Cleaning", rating: 4.9, reviews: 210, price: "₹800/visit" },
  { name: "PowerUp Electricals", category: "Electrician", rating: 4.7, reviews: 95, price: "₹600/hr" },
];

export default function ServicesPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <AnimatedSection className="text-center mb-16">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Service Marketplace</h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Find trusted local service providers in your community.
        </p>
      </AnimatedSection>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-16">
        {categories.map((c, i) => (
          <AnimatedSection key={c.title} delay={i * 0.08}>
            <motion.div whileHover={{ scale: 1.05 }} className="rounded-xl border bg-card p-4 text-center cursor-pointer hover:shadow-md transition-shadow">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <c.icon className="h-6 w-6 text-primary" />
              </div>
              <p className="text-sm font-medium">{c.title}</p>
              <p className="text-xs text-muted-foreground">{c.providers} providers</p>
            </motion.div>
          </AnimatedSection>
        ))}
      </div>

      <AnimatedSection>
        <h2 className="font-display text-2xl font-bold mb-6">Top Rated Providers</h2>
      </AnimatedSection>
      <div className="grid md:grid-cols-3 gap-6">
        {providers.map((p, i) => (
          <AnimatedSection key={p.name} delay={i * 0.1}>
            <div className="rounded-xl border bg-card p-6 hover-lift">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center font-display font-bold text-primary">
                  {p.name[0]}
                </div>
                <div>
                  <h3 className="font-semibold">{p.name}</h3>
                  <p className="text-xs text-muted-foreground">{p.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm mb-4">
                <Star className="h-4 w-4 fill-warning text-warning" />
                <span className="font-medium">{p.rating}</span>
                <span className="text-muted-foreground">({p.reviews} reviews)</span>
                <span className="ml-auto font-semibold text-primary">{p.price}</span>
              </div>
              <Link to="/dashboard/services">
                <Button size="sm" variant="outline" className="w-full">Book Now <ArrowRight className="h-3 w-3 ml-1" /></Button>
              </Link>
            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  );
}
