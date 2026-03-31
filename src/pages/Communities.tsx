import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, Users, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const communities = [
  { name: "Sunshine Colony", type: "Colony", members: 245, location: "Mumbai", color: "bg-primary/10" },
  { name: "Green Valley Apartments", type: "Apartment", members: 180, location: "Bangalore", color: "bg-accent/10" },
  { name: "Lakeview Ward 12", type: "Ward", members: 1200, location: "Chennai", color: "bg-warning/10" },
  { name: "Peaceful Village", type: "Village", members: 530, location: "Pune", color: "bg-success/10" },
  { name: "Hillside Residency", type: "Apartment", members: 320, location: "Hyderabad", color: "bg-info/10" },
  { name: "Unity Nagar", type: "Colony", members: 410, location: "Delhi", color: "bg-primary/10" },
];

export default function CommunitiesPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <AnimatedSection className="text-center mb-12">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Discover Communities</h1>
        <p className="text-muted-foreground max-w-lg mx-auto mb-8">
          Find your neighborhood or create a new community to get started.
        </p>
        <div className="max-w-md mx-auto relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name, city, or type..." className="pl-10" />
        </div>
      </AnimatedSection>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {communities.map((c, i) => (
          <AnimatedSection key={c.name} delay={i * 0.08}>
            <motion.div whileHover={{ y: -4 }} className="rounded-xl border bg-card p-6 hover:shadow-lg transition-shadow">
              <div className={`h-12 w-12 rounded-xl ${c.color} flex items-center justify-center mb-4`}>
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg mb-1">{c.name}</h3>
              <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{c.location}</span>
                <span>{c.type}</span>
                <span>{c.members} members</span>
              </div>
              <Link to="/dashboard">
                <Button size="sm" variant="outline" className="w-full">
                  Join <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </motion.div>
          </AnimatedSection>
        ))}
      </div>

      <AnimatedSection className="text-center mt-12">
        <p className="text-muted-foreground mb-4">Can't find your community?</p>
        <Link to="/dashboard/create-community">
          <Button variant="hero">Create Your Community</Button>
        </Link>
      </AnimatedSection>
    </div>
  );
}
