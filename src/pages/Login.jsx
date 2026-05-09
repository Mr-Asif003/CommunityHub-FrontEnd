import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { Users } from "lucide-react";
import { useContext, useState } from "react";
import baseApi from "@/api/baseApi";
import { AuthContext } from "@/context/AuthContext";

export default function LoginPage() {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const {fetchUser}  = useContext(AuthContext);
 const handleSubmit = async () => {
  try {
    const response = await baseApi.post("/auth/login", {
      email,
      password,
    });

    if (response.data.success) {
      console.log(response.data);

      await fetchUser();

      alert("Login successful!");

      window.location.href = "/home";
    } else {
      alert(response.data.message);
    }

  } catch (error) {

    console.log(error);

    // 🔥 actual backend message
    const message =
      error.response?.data?.message ||
      "An error occurred during login.";

    alert(message);
  }
};


  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <AnimatedSection className="w-full max-w-md">
        <div className="rounded-2xl border bg-card p-8 shadow-lg">
          <div className="text-center mb-8">
            <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold">Welcome back</h1>
            <p className="text-sm text-muted-foreground mt-1">Sign in to your CommunityHub account</p>
          </div>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="you@example.com" 
                className="mt-1.5" 
                
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link to="/forgot-password" className="text-xs text-primary hover:underline">Forgot password?</Link>
              </div>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                className="mt-1.5" 
               
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            
              <Button className="w-full gradient-primary text-primary-foreground mt-2" onClick={handleSubmit}>
                Sign In
              </Button>
            
          </form>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary font-medium hover:underline">Sign up</Link>
          </p>
        </div>
      </AnimatedSection>
    </div>
  );
}
