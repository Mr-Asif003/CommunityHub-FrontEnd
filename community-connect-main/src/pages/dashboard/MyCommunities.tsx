import { useState } from "react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Plus,
  Search,
  Users,
  MapPin,
  ChevronRight,
  Crown,
  UserPlus,
  Hash,
  Building2,
  ArrowLeft,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

const myCommunities = [
  {
    id: 1,
    name: "Sunshine Colony",
    type: "Colony",
    members: 245,
    location: "Mumbai",
    lastMessage: "New event: Weekend cleanup drive 🧹",
    time: "2m ago",
    unread: 3,
    color: "bg-blue-500",
    initials: "SC",
    role: "admin",
  },
  {
    id: 2,
    name: "Green Valley Apartments",
    type: "Apartment",
    members: 180,
    location: "Bangalore",
    lastMessage: "Maintenance bill for April is due",
    time: "15m ago",
    unread: 1,
    color: "bg-emerald-500",
    initials: "GV",
    role: "member",
  },
  {
    id: 3,
    name: "Lakeview Ward 12",
    type: "Ward",
    members: 1200,
    location: "Chennai",
    lastMessage: "Poll: Should we install new street lights?",
    time: "1h ago",
    unread: 0,
    color: "bg-amber-500",
    initials: "LW",
    role: "member",
  },
  {
    id: 4,
    name: "Peaceful Village",
    type: "Village",
    members: 530,
    location: "Pune",
    lastMessage: "Water supply schedule updated",
    time: "3h ago",
    unread: 0,
    color: "bg-violet-500",
    initials: "PV",
    role: "member",
  },
  {
    id: 5,
    name: "Hillside Residency",
    type: "Apartment",
    members: 320,
    location: "Hyderabad",
    lastMessage: "Gym booking slots open for next week",
    time: "5h ago",
    unread: 5,
    color: "bg-rose-500",
    initials: "HR",
    role: "admin",
  },
];

const discoverCommunities = [
  { id: 10, name: "Unity Nagar", type: "Colony", members: 410, location: "Delhi", initials: "UN", color: "bg-cyan-500" },
  { id: 11, name: "Riverside Heights", type: "Apartment", members: 150, location: "Kolkata", initials: "RH", color: "bg-orange-500" },
  { id: 12, name: "Meadow Park", type: "Colony", members: 290, location: "Jaipur", initials: "MP", color: "bg-teal-500" },
  { id: 13, name: "Silver Oak Society", type: "Apartment", members: 200, location: "Ahmedabad", initials: "SO", color: "bg-pink-500" },
];

type ModalView = "menu" | "create" | "join";

export default function MyCommunities() {
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState<ModalView>("menu");
  const [joinSearch, setJoinSearch] = useState("");

  const filtered = myCommunities.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredDiscover = discoverCommunities.filter((c) =>
    c.name.toLowerCase().includes(joinSearch.toLowerCase())
  );

  const openModal = (view: ModalView) => {
    setModalView(view);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setTimeout(() => setModalView("menu"), 200);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] lg:h-screen">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 space-y-3">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Communities</h1>
          <Button
            size="icon"
            className="rounded-full h-10 w-10 shadow-lg"
            onClick={() => openModal("menu")}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search communities..."
            className="pl-10 rounded-xl bg-muted/50 border-0 focus-visible:ring-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Community List */}
      <ScrollArea className="flex-1">
        <div className="px-2 pb-4">
          <AnimatePresence>
            {filtered.map((community, i) => (
              <motion.div
                key={community.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  to="/dashboard/community"
                  className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-muted/60 transition-colors cursor-pointer group"
                >
                  <div className="relative">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback
                        className={`${community.color} text-white font-semibold text-sm`}
                      >
                        {community.initials}
                      </AvatarFallback>
                    </Avatar>
                    {community.role === "admin" && (
                      <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-amber-400 flex items-center justify-center border-2 border-background">
                        <Crown className="h-2.5 w-2.5 text-amber-900" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm truncate">
                        {community.name}
                      </h3>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {community.time}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="text-xs text-muted-foreground truncate">
                        {community.lastMessage}
                      </p>
                      {community.unread > 0 && (
                        <span className="flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold shrink-0">
                          {community.unread}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                        <MapPin className="h-2.5 w-2.5" />
                        {community.location}
                      </span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                        <Users className="h-2.5 w-2.5" />
                        {community.members}
                      </span>
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-1.5 py-0 h-4"
                      >
                        {community.type}
                      </Badge>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No communities found</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* FAB + Modal */}
      <Dialog open={modalOpen} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="sm:max-w-md">
          <AnimatePresence mode="wait">
            {modalView === "menu" && (
              <motion.div
                key="menu"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15 }}
              >
                <DialogHeader>
                  <DialogTitle>What would you like to do?</DialogTitle>
                  <DialogDescription>
                    Create a new community or join an existing one.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-3 mt-4">
                  <button
                    onClick={() => setModalView("create")}
                    className="flex items-center gap-4 p-4 rounded-xl border hover:bg-muted/60 transition-colors text-left group"
                  >
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Create Community</p>
                      <p className="text-xs text-muted-foreground">
                        Start a new community for your neighborhood
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
                  </button>
                  <button
                    onClick={() => setModalView("join")}
                    className="flex items-center gap-4 p-4 rounded-xl border hover:bg-muted/60 transition-colors text-left group"
                  >
                    <div className="h-12 w-12 rounded-xl bg-accent/50 flex items-center justify-center shrink-0 group-hover:bg-accent/70 transition-colors">
                      <UserPlus className="h-6 w-6 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">Join Community</p>
                      <p className="text-xs text-muted-foreground">
                        Search and join an existing community
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
                  </button>
                </div>
              </motion.div>
            )}

            {modalView === "create" && (
              <motion.div
                key="create"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.15 }}
              >
                <DialogHeader>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setModalView("menu")}
                      className="p-1 rounded-lg hover:bg-muted transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <DialogTitle>Create Community</DialogTitle>
                  </div>
                  <DialogDescription>
                    Fill in the details to create your community.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Community Name</Label>
                    <Input id="name" placeholder="e.g. Sunshine Colony" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="type">Type</Label>
                    <select
                      id="type"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option>Colony</option>
                      <option>Apartment</option>
                      <option>Ward</option>
                      <option>Village</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input id="location" placeholder="e.g. Mumbai, Maharashtra" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="desc">Description</Label>
                    <Textarea
                      id="desc"
                      placeholder="Describe your community..."
                      className="resize-none"
                      rows={3}
                    />
                  </div>
                </div>
                <DialogFooter className="mt-4">
                  <Button variant="outline" onClick={closeModal}>
                    Cancel
                  </Button>
                  <Button onClick={closeModal}>Create</Button>
                </DialogFooter>
              </motion.div>
            )}

            {modalView === "join" && (
              <motion.div
                key="join"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.15 }}
              >
                <DialogHeader>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setModalView("menu")}
                      className="p-1 rounded-lg hover:bg-muted transition-colors"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <DialogTitle>Join Community</DialogTitle>
                  </div>
                  <DialogDescription>
                    Search for a community or enter an invite code.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search or enter invite code..."
                        className="pl-10"
                        value={joinSearch}
                        onChange={(e) => setJoinSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {filteredDiscover.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/60 transition-colors"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarFallback
                            className={`${c.color} text-white font-semibold text-xs`}
                          >
                            {c.initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">
                            {c.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {c.location} • {c.members} members • {c.type}
                          </p>
                        </div>
                        <Button size="sm" variant="outline" className="shrink-0">
                          Join
                        </Button>
                      </div>
                    ))}
                    {filteredDiscover.length === 0 && (
                      <p className="text-center text-sm text-muted-foreground py-8">
                        No communities found
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </div>
  );
}
