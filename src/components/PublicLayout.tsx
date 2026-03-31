import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Link } from "react-router-dom";
import { Users } from "lucide-react";

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t bg-card">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary-foreground" />
                </div>
                <span className="font-display text-lg font-bold">CommunityHub</span>
              </Link>
              <p className="text-sm text-muted-foreground">
                Building stronger communities, one neighborhood at a time.
              </p>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-3">Platform</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <Link to="/communities" className="block hover:text-foreground transition-colors">Communities</Link>
                <Link to="/services" className="block hover:text-foreground transition-colors">Services</Link>
                <Link to="/about" className="block hover:text-foreground transition-colors">About</Link>
              </div>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-3">Support</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="hover:text-foreground transition-colors cursor-pointer">Help Center</p>
                <p className="hover:text-foreground transition-colors cursor-pointer">Contact</p>
                <p className="hover:text-foreground transition-colors cursor-pointer">Privacy</p>
              </div>
            </div>
            <div>
              <h4 className="font-display font-semibold mb-3">Connect</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p className="hover:text-foreground transition-colors cursor-pointer">Twitter</p>
                <p className="hover:text-foreground transition-colors cursor-pointer">Facebook</p>
                <p className="hover:text-foreground transition-colors cursor-pointer">Instagram</p>
              </div>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2026 CommunityHub. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
