import { AnimatedSection } from "@/components/AnimatedSection";
import { Users, Target, Heart, Shield } from "lucide-react";

const values = [
  { icon: Users, title: "Community First", desc: "We believe in the power of connected neighborhoods to solve problems together." },
  { icon: Target, title: "Simplicity", desc: "Technology should be accessible to everyone, regardless of tech experience." },
  { icon: Heart, title: "Inclusivity", desc: "Every voice matters. Our platform ensures all community members can participate." },
  { icon: Shield, title: "Trust & Safety", desc: "Your data is secure. We prioritize privacy and transparency in everything." },
];

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-20">
      <AnimatedSection className="text-center max-w-3xl mx-auto mb-16">
        <h1 className="font-display text-4xl md:text-5xl font-bold mb-6">About CommunityHub</h1>
        <p className="text-lg text-muted-foreground">
          We're on a mission to make local communities more connected, organized, and empowered. 
          CommunityHub brings neighbors together to solve problems, share resources, and build stronger bonds.
        </p>
      </AnimatedSection>

      <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {values.map((v, i) => (
          <AnimatedSection key={v.title} delay={i * 0.1}>
            <div className="rounded-xl border bg-card p-6 hover-lift">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <v.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold mb-2">{v.title}</h3>
              <p className="text-sm text-muted-foreground">{v.desc}</p>
            </div>
          </AnimatedSection>
        ))}
      </div>
    </div>
  );
}
