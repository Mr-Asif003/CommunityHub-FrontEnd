import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PublicLayout } from "@/components/PublicLayout";
import { DashboardLayout } from "@/components/DashboardLayout";

import CommunitiesPage from "./pages/Communities";
import Landing from "./pages/Landing";
import About from "./pages/About";
import Communities from "./pages/Communities";
import Services from "./pages/Services";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import NotFound from "./pages/NotFound";

import Dashboard from "./pages/dashboard/Dashboard";
import Complaints from "./pages/community/Complaints";
import Discussions from "./pages/dashboard/Discussions";
import Polls from "./pages/dashboard/Polls";
import Events from "./pages/dashboard/Events";
import Bookings from "./pages/dashboard/Bookings";
import Payments from "./pages/dashboard/Payments";
import DashboardServices from "./pages/dashboard/DashboardServices";
import Notifications from "./pages/dashboard/Notifications";
import Announcements from "./pages/dashboard/Announcements";
import Profile from "./pages/dashboard/Profile";

import Admin from "./pages/dashboard/Admin";
import MyCommunities from "./pages/dashboard/MyCommunities";
import { CommunityLayout } from "./components/CommunityLayout";
import VerifyEmail from "./pages/EmailVerification";
import CommunityChat from "./pages/dashboard/CommunityChat";
import { AuthProvider } from "./context/AuthContext";
import CommunityHome from "./pages/community/CommunityHome";
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>    
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/about" element={<About />} />
            <Route path="/communities" element={<Communities />} />
            <Route path="/services" element={<Services />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/verify" element={<VerifyEmail />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>

          {/* home pages */}
          
          <Route path="/home" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route  path="community" element={<MyCommunities />} />
           
            <Route path="complaints" element={<Complaints />} />
          
            <Route path="notifications" element={<Notifications />} />
           
            <Route path="profile" element={<Profile />} />
            <Route path="admin" element={<Admin />} />

          </Route>
           <Route path="community/:id" element={<CommunityLayout/>}>
              <Route index element={<CommunityHome />} /> 
            <Route  path="chat" element={<CommunityChat />} />
          <Route path="complaints" element={<Complaints />} />
          <Route path="discussions" element={<Discussions />} />
           
            <Route path="polls" element={<Polls />} />
            <Route path="events" element={<Events />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="payments" element={<Payments />} />
            <Route path="services" element={<DashboardServices />} />
             <Route path="announcements" element={<Announcements />} />
            </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>

);

export default App;
