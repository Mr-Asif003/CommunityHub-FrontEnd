import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion } from "framer-motion";
import {
  Users, MessageSquare, AlertTriangle, Calendar, CreditCard,
  ShoppingBag, ArrowRight, CheckCircle, Star, Shield
} from "lucide-react";
import heroImg from "@/assets/hero-community.jpg";

const features = [
  { icon: AlertTriangle, title: "Report Issues", desc: "Quickly report and track local issues in your community." },
  { icon: MessageSquare, title: "Discussions", desc: "Start conversations and connect with your neighbors." },
  { icon: Calendar, title: "Events", desc: "Organize and discover local community events." },
  { icon: CreditCard, title: "Payments", desc: "Pay bills and manage community finances easily." },
  { icon: ShoppingBag, title: "Services", desc: "Book local services from trusted providers." },
  { icon: Users, title: "Community", desc: "Build stronger bonds with people around you." },
];

const stats = [
  { value: "10K+", label: "Active Communities" },
  { value: "500K+", label: "Members" },
  { value: "1M+", label: "Issues Resolved" },
  { value: "4.9", label: "User Rating" },
];

const testimonials = [
  { name: "Priya Sharma", role: "Colony Secretary", text: "CommunityHub transformed how we manage our colony. Complaints are resolved 3x faster!" },
  { name: "Rajesh Kumar", role: "Apartment Resident", text: "Paying maintenance bills and booking amenities is so easy now. Love the clean interface!" },
  { name: "Anita Desai", role: "Village Head", text: "Even our older members find it easy to use. The discussions feature keeps everyone informed." },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto px-4 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <AnimatedSection>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Star className="h-4 w-4" />
                Trusted by 10,000+ communities
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                Your Neighborhood,{" "}
                <span className="gradient-text">Connected</span>
              </h1>
              <p className="text-lg text-muted-foreground max-w-lg mb-8">
                Report issues, organize events, pay bills, and build stronger local communities — all in one simple platform.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/signup">
                  <Button variant="hero" size="lg">
                    Get Started <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
                <Link to="/communities">
                  <Button variant="hero-outline" size="lg">
                    Explore Communities
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><CheckCircle className="h-4 w-4 text-success" /> Free to start</span>
                <span className="flex items-center gap-1"><Shield className="h-4 w-4 text-success" /> Secure & Private</span>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.2}>
              <motion.div
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative"
              >
                <img
                  src={heroImg}
                  alt="Community illustration"
                  className="w-full rounded-2xl shadow-2xl"
                />
                <div className="absolute -bottom-4 -left-4 bg-card rounded-xl border p-4 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-success/10 flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-success" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Issue Resolved!</p>
                      <p className="text-xs text-muted-foreground">Street light fixed in 2 days</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <AnimatedSection key={s.label} delay={i * 0.1} className="text-center">
                <p className="text-3xl md:text-4xl font-display font-bold gradient-text">{s.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-20">
        <AnimatedSection className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Everything your community needs</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            From issue reporting to event management, CommunityHub brings all your local needs into one clean platform.
          </p>
        </AnimatedSection>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <AnimatedSection key={f.title} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -4, scale: 1.02 }}
                className="rounded-xl border bg-card p-6 transition-shadow hover:shadow-lg"
              >
                <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <f.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </motion.div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-muted/30 border-y">
        <div className="container mx-auto px-4 py-20">
          <AnimatedSection className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Loved by communities</h2>
            <p className="text-muted-foreground">Hear from people who've transformed their neighborhoods.</p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <AnimatedSection key={t.name} delay={i * 0.15}>
                <div className="rounded-xl border bg-card p-6">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-warning text-warning" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">"{t.text}"</p>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-20">
        <AnimatedSection>
          <div className="rounded-2xl gradient-primary p-12 text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to connect your community?
            </h2>
            <p className="text-primary-foreground/80 max-w-lg mx-auto mb-8">
              Join thousands of communities already using CommunityHub to make their neighborhoods better.
            </p>
            <Link to="/signup">
              <Button size="lg" className="bg-card text-foreground hover:bg-card/90 shadow-lg">
                Get Started Free <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </AnimatedSection>
      </section>
    </div>
  );
}
