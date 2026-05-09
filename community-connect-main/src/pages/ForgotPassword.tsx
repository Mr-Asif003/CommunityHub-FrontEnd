import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <AnimatedSection className="w-full max-w-md">
        <div className="rounded-2xl border bg-card p-8 shadow-lg">
          <Link to="/login" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="h-4 w-4" /> Back to login
          </Link>
          <h1 className="font-display text-2xl font-bold mb-2">Reset password</h1>
          <p className="text-sm text-muted-foreground mb-6">Enter your email and we'll send you a reset link.</p>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" className="mt-1.5" />
            </div>
            <Button className="w-full gradient-primary text-primary-foreground">Send Reset Link</Button>
          </form>
        </div>
      </AnimatedSection>
    </div>
  );
}
