import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import { useState } from "react";
import baseApi from "@/api/baseApi";
export default function SignupPage() {
  
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [firstName,setFirstName] = useState("");
  const [lastName,setLastName] = useState("");
  const [btnClicked,setBtnClicked] = useState(false);
  const [phone,setPhone] = useState(0);
  const navigate=useNavigate();

 const handleSubmit = async () => {
  try {
    const response = await baseApi.post("/auth/register", {
      fullName: `${firstName} ${lastName}`,
       
email: email,
password: password, 
    phone: phone,
    role: "user",
    profileImage: null  
    });
    
    if (response.data.success) {
      alert("Verification email sent!");
      navigate(`/verify`);

    } else {
      alert(response.data.message);
    }

  } catch (err) {
    console.error(err);
    alert("Error occurred");
  }
};

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <AnimatedSection className="w-full max-w-md">
        <div className="rounded-2xl border bg-card p-8 shadow-lg">
          <div className="text-center mb-8">
            <div className="h-12 w-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold">Create your account</h1>
            <p className="text-sm text-muted-foreground mt-1">Join CommunityHub and connect with your neighbors</p>
          </div>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="first">First name</Label>
                <Input id="first" placeholder="John" className="mt-1.5" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="last">Last name</Label>
                <Input id="last" placeholder="Doe" className="mt-1.5" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" className="mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" className="mt-1.5" value={password} onChange={(e) => setPassword(e.target.value)}    />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" type="tel" placeholder="(123) 456-7890" className="mt-1.5" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            
              <Button className="w-full gradient-primary text-primary-foreground mt-2" onClick={handleSubmit}>Create Account</Button>
            
          </form>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </AnimatedSection>
    </div>
  );
}
