import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Camera, Mail, MapPin, Phone } from "lucide-react";

export default function ProfilePage() {
  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <AnimatedSection>
        <h1 className="font-display text-2xl font-bold">Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your account settings</p>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <div className="h-20 w-20 rounded-full gradient-primary flex items-center justify-center text-2xl font-bold text-primary-foreground">
                JD
              </div>
              <button className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-card border flex items-center justify-center hover:bg-muted transition-colors">
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <div>
              <h2 className="font-display font-bold text-xl">John Doe</h2>
              <p className="text-sm text-muted-foreground">Member since January 2026</p>
            </div>
          </div>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>First Name</Label>
                <Input defaultValue="John" className="mt-1.5" />
              </div>
              <div>
                <Label>Last Name</Label>
                <Input defaultValue="Doe" className="mt-1.5" />
              </div>
            </div>
            <div>
              <Label className="flex items-center gap-1"><Mail className="h-3 w-3" /> Email</Label>
              <Input defaultValue="john@example.com" className="mt-1.5" />
            </div>
            <div>
              <Label className="flex items-center gap-1"><Phone className="h-3 w-3" /> Phone</Label>
              <Input defaultValue="+91 98765 43210" className="mt-1.5" />
            </div>
            <div>
              <Label className="flex items-center gap-1"><MapPin className="h-3 w-3" /> Address</Label>
              <Textarea defaultValue="Block C, Unit 204, Sunshine Colony" className="mt-1.5" rows={2} />
            </div>
            <Button className="gradient-primary text-primary-foreground">Save Changes</Button>
          </form>
        </div>
      </AnimatedSection>
    </div>
  );
}
