import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, UserPlus, Share2, Bell, Search, Heart, MessageCircle,
  Repeat2, Image as ImageIcon, BarChart3, Calendar, FileText,
  Settings, Shield, Crown, Plus, TrendingUp, Activity, Sparkles,
  MoreHorizontal, Send, Eye, Award,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

// ---------- Mock Data ----------
const members = [
  { id: 1, name: "Aarav Sharma", role: "Admin", online: true, initial: "AS", color: "from-purple-500 to-pink-500" },
  { id: 2, name: "Priya Patel", role: "Moderator", online: true, initial: "PP", color: "from-blue-500 to-cyan-500" },
  { id: 3, name: "Rohan Mehta", role: "Member", online: false, initial: "RM", color: "from-orange-500 to-red-500" },
  { id: 4, name: "Sneha Iyer", role: "Moderator", online: true, initial: "SI", color: "from-green-500 to-emerald-500" },
  { id: 5, name: "Vikram Singh", role: "Member", online: true, initial: "VS", color: "from-indigo-500 to-purple-500" },
  { id: 6, name: "Anita Rao", role: "Admin", online: false, initial: "AR", color: "from-rose-500 to-pink-500" },
  { id: 7, name: "Karan Kapoor", role: "Member", online: true, initial: "KK", color: "from-teal-500 to-blue-500" },
  { id: 8, name: "Maya Nair", role: "Member", online: false, initial: "MN", color: "from-amber-500 to-orange-500" },
];

const growthData = [
  { day: "Mon", members: 180 }, { day: "Tue", members: 195 },
  { day: "Wed", members: 210 }, { day: "Thu", members: 222 },
  { day: "Fri", members: 235 }, { day: "Sat", members: 240 }, { day: "Sun", members: 245 },
];
const activityData = [
  { name: "Posts", value: 42 }, { name: "Comments", value: 128 },
  { name: "Likes", value: 310 }, { name: "Events", value: 8 }, { name: "Polls", value: 12 },
];
const roleData = [
  { name: "Members", value: 232 }, { name: "Mods", value: 11 }, { name: "Admins", value: 2 },
];
const PIE_COLORS = ["hsl(var(--primary))", "hsl(var(--accent))", "hsl(var(--warning))"];

const posts = [
  {
    id: 1, author: "Priya Patel", initial: "PP", color: "from-blue-500 to-cyan-500",
    role: "Moderator", time: "2h ago",
    text: "🎉 Reminder: Community cleanup drive this Saturday at 8am. Bring gloves & enthusiasm! Let's make Sunshine Colony shine.",
    likes: 42, comments: 12, shares: 4, image: true,
  },
  {
    id: 2, author: "Aarav Sharma", initial: "AS", color: "from-purple-500 to-pink-500",
    role: "Admin", time: "5h ago",
    text: "Quick poll — should we install solar panels in common areas?",
    poll: [{ opt: "Yes, eco-friendly", pct: 72 }, { opt: "Need more info", pct: 22 }, { opt: "No", pct: 6 }],
    likes: 88, comments: 31, shares: 9,
  },
  {
    id: 3, author: "Sneha Iyer", initial: "SI", color: "from-green-500 to-emerald-500",
    role: "Moderator", time: "Yesterday",
    text: "Welcome to all new members joining this week 👋 Don't forget to introduce yourself in #intros!",
    likes: 124, comments: 27, shares: 6,
  },
];

const NAV_TABS = [
  { id: "overview", label: "Overview", icon: Sparkles },
  { id: "posts", label: "Posts", icon: FileText },
  { id: "members", label: "Members", icon: Users },
  { id: "events", label: "Events", icon: Calendar },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

// ---------- Subcomponents ----------
function GradientAvatar({ initial, color, size = "h-10 w-10", online }: any) {
  return (
    <div className="relative shrink-0">
      <div className={cn("rounded-full bg-gradient-to-br flex items-center justify-center text-white font-semibold shadow-md", color, size)}>
        {initial}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-success border-2 border-background" />
      )}
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const cfg: Record<string, { cls: string; Icon: any }> = {
    Admin: { cls: "bg-warning/15 text-warning border-warning/30", Icon: Crown },
    Moderator: { cls: "bg-primary/15 text-primary border-primary/30", Icon: Shield },
    Member: { cls: "bg-muted text-muted-foreground border-border", Icon: Users },
  };
  const { cls, Icon } = cfg[role];
  return (
    <span className={cn("inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border", cls)}>
      <Icon className="h-3 w-3" /> {role}
    </span>
  );
}

function StatPill({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="flex flex-col px-4 py-2 rounded-xl bg-background/40 backdrop-blur-md border border-white/20"
    >
      <span className={cn("font-display text-lg font-bold", accent)}>{value}</span>
      <span className="text-[11px] text-white/80 font-medium">{label}</span>
    </motion.div>
  );
}

function MemberCard({ m }: { m: typeof members[number] }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="group glass rounded-2xl p-4 flex items-center gap-3 hover:shadow-lg hover:border-primary/40 transition-all"
    >
      <GradientAvatar initial={m.initial} color={m.color} online={m.online} size="h-12 w-12" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{m.name}</p>
        <div className="flex items-center gap-2 mt-1">
          <RoleBadge role={m.role} />
          <span className="text-[10px] text-muted-foreground">{m.online ? "Online" : "Offline"}</span>
        </div>
      </div>
      <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
        <MessageCircle className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}

function PostCard({ p }: { p: typeof posts[number] }) {
  const [liked, setLiked] = useState(false);
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="glass rounded-2xl p-5 shadow-sm hover:shadow-xl transition-shadow"
    >
      <header className="flex items-center gap-3">
        <GradientAvatar initial={p.initial} color={p.color} size="h-11 w-11" />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm">{p.author}</p>
            <RoleBadge role={p.role} />
          </div>
          <p className="text-xs text-muted-foreground">{p.time}</p>
        </div>
        <Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button>
      </header>

      <p className="mt-3 text-sm leading-relaxed">{p.text}</p>

      {p.image && (
        <div className="mt-3 h-40 rounded-xl bg-gradient-to-br from-primary/30 via-accent/20 to-warning/30 flex items-center justify-center">
          <ImageIcon className="h-10 w-10 text-white/60" />
        </div>
      )}

      {p.poll && (
        <div className="mt-3 space-y-2">
          {p.poll.map((o, i) => (
            <button key={i} className="w-full text-left relative overflow-hidden rounded-lg border bg-muted/40 px-3 py-2 text-xs hover:border-primary transition-colors">
              <motion.div
                initial={{ width: 0 }} animate={{ width: `${o.pct}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute inset-y-0 left-0 bg-primary/20"
              />
              <span className="relative font-medium">{o.opt}</span>
              <span className="relative float-right font-semibold">{o.pct}%</span>
            </button>
          ))}
        </div>
      )}

      <footer className="mt-4 flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
        <button onClick={() => setLiked(!liked)} className="flex items-center gap-1.5 hover:text-destructive transition-colors group">
          <motion.span animate={{ scale: liked ? [1, 1.4, 1] : 1 }}>
            <Heart className={cn("h-4 w-4", liked && "fill-destructive text-destructive")} />
          </motion.span>
          {p.likes + (liked ? 1 : 0)}
        </button>
        <button className="flex items-center gap-1.5 hover:text-primary transition-colors">
          <MessageCircle className="h-4 w-4" /> {p.comments}
        </button>
        <button className="flex items-center gap-1.5 hover:text-accent transition-colors">
          <Repeat2 className="h-4 w-4" /> {p.shares}
        </button>
        <button className="flex items-center gap-1.5 hover:text-foreground transition-colors">
          <Share2 className="h-4 w-4" />
        </button>
      </footer>
    </motion.article>
  );
}

function AnimatedCounter({ value, suffix = "" }: { value: number; suffix?: string }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      className="font-display text-3xl font-bold gradient-text"
    >
      {value.toLocaleString()}{suffix}
    </motion.span>
  );
}

// ---------- Main Page ----------
export default function CommunityHome() {
  const [tab, setTab] = useState("overview");
  const [memberFilter, setMemberFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [joined, setJoined] = useState(true);

  const filtered = members.filter((m) => {
    const roleOk =
      memberFilter === "all" ? true :
      memberFilter === "admins" ? m.role === "Admin" :
      memberFilter === "mods" ? m.role === "Moderator" : true;
    return roleOk && m.name.toLowerCase().includes(search.toLowerCase());
  });

  const adminsPreview = members.filter((m) => m.role === "Admin" || m.role === "Moderator").slice(0, 5);

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* ======= COMMUNITY HEADER ======= */}
      <motion.section
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden border shadow-xl"
      >
        {/* Cover */}
        <div className="relative h-44 sm:h-56 bg-gradient-to-br from-primary via-accent to-purple-600">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.15),transparent_50%)]" />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <Button size="icon" variant="ghost" className="bg-white/15 backdrop-blur-md hover:bg-white/25 text-white rounded-full">
              <Bell className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" className="bg-white/15 backdrop-blur-md hover:bg-white/25 text-white rounded-full">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
          {/* Stats floating */}
          <div className="absolute bottom-4 right-4 hidden sm:flex gap-2">
            <StatPill label="Members" value="245" accent="text-white" />
            <StatPill label="Online" value="68" accent="text-white" />
            <StatPill label="Posts" value="412" accent="text-white" />
          </div>
        </div>

        {/* Profile bar */}
        <div className="relative px-5 sm:px-8 pb-6 bg-card">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-14">
            <motion.div
              whileHover={{ rotate: -3, scale: 1.05 }}
              className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl bg-gradient-to-br from-primary to-accent border-4 border-background shadow-2xl flex items-center justify-center"
            >
              <Users className="h-12 w-12 text-white" />
            </motion.div>
            <div className="flex-1 sm:pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl sm:text-3xl font-bold">Sunshine Colony</h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-primary/15 text-primary px-2 py-0.5 rounded-full">
                  <Award className="h-3 w-3" /> Verified
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                A vibrant residential community focused on clean living & neighborhood improvement 🌿
              </p>
            </div>

            <div className="flex items-center gap-2 sm:pb-2">
              <motion.div whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={() => setJoined(!joined)}
                  variant={joined ? "outline" : "hero"}
                  className="rounded-full"
                >
                  {joined ? "Leave" : "Join"}
                </Button>
              </motion.div>
              <Button variant="hero" className="rounded-full">
                <UserPlus className="h-4 w-4" /> Invite
              </Button>
            </div>
          </div>

          {/* Mobile stats */}
          <div className="grid grid-cols-3 gap-2 mt-5 sm:hidden">
            <div className="rounded-xl bg-muted/50 py-2 text-center">
              <p className="font-display text-lg font-bold">245</p>
              <p className="text-[10px] text-muted-foreground">Members</p>
            </div>
            <div className="rounded-xl bg-muted/50 py-2 text-center">
              <p className="font-display text-lg font-bold text-success">68</p>
              <p className="text-[10px] text-muted-foreground">Online</p>
            </div>
            <div className="rounded-xl bg-muted/50 py-2 text-center">
              <p className="font-display text-lg font-bold">412</p>
              <p className="text-[10px] text-muted-foreground">Posts</p>
            </div>
          </div>

          {/* Admins preview */}
          <div className="mt-5 flex items-center gap-3">
            <span className="text-xs font-medium text-muted-foreground">Led by</span>
            <div className="flex -space-x-2">
              {adminsPreview.map((a) => (
                <div key={a.id} className="ring-2 ring-background rounded-full">
                  <GradientAvatar initial={a.initial} color={a.color} size="h-8 w-8" />
                </div>
              ))}
            </div>
            <span className="text-xs text-muted-foreground">+ 8 mods</span>
          </div>
        </div>
      </motion.section>

      {/* ======= STICKY TABS ======= */}
      <div className="sticky top-0 lg:top-2 z-30 -mx-4 sm:mx-0 px-4 sm:px-0">
        <div className="glass rounded-2xl p-1.5 overflow-x-auto">
          <div className="flex gap-1 min-w-max">
            {NAV_TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap",
                    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="active-tab"
                      className="absolute inset-0 gradient-primary rounded-xl shadow-md"
                      transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    />
                  )}
                  <t.icon className="relative h-4 w-4" />
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ======= TAB CONTENT ======= */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="grid lg:grid-cols-3 gap-6"
        >
          {/* MAIN COL */}
          <div className="lg:col-span-2 space-y-6">
            {tab === "overview" && (
              <>
                {/* Quick KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: "Active Today", value: 68, icon: Activity, color: "from-blue-500 to-cyan-500" },
                    { label: "New Posts", value: 12, icon: FileText, color: "from-purple-500 to-pink-500" },
                    { label: "Engagement", value: 84, suffix: "%", icon: TrendingUp, color: "from-emerald-500 to-teal-500" },
                  ].map((s) => (
                    <motion.div
                      key={s.label} whileHover={{ y: -4 }}
                      className="glass rounded-2xl p-4 relative overflow-hidden"
                    >
                      <div className={cn("absolute -top-6 -right-6 h-20 w-20 rounded-full bg-gradient-to-br opacity-20", s.color)} />
                      <s.icon className="h-5 w-5 text-primary mb-2" />
                      <AnimatedCounter value={s.value} suffix={s.suffix || ""} />
                      <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Activity feed preview */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold">Recent Activity</h2>
                    <button onClick={() => setTab("posts")} className="text-xs text-primary hover:underline">View all</button>
                  </div>
                  {posts.slice(0, 2).map((p) => <PostCard key={p.id} p={p} />)}
                </div>
              </>
            )}

            {tab === "posts" && (
              <div className="space-y-4">
                {/* Composer */}
                <div className="glass rounded-2xl p-4">
                  <div className="flex gap-3">
                    <GradientAvatar initial="ME" color="from-primary to-accent" size="h-10 w-10" />
                    <Input placeholder="Share something with Sunshine Colony…" className="rounded-full bg-muted/50 border-0" />
                    <Button size="icon" variant="hero" className="rounded-full"><Send className="h-4 w-4" /></Button>
                  </div>
                </div>
                {posts.map((p) => <PostCard key={p.id} p={p} />)}
              </div>
            )}

            {tab === "members" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search members…" className="pl-10 rounded-full" />
                  </div>
                  <Tabs value={memberFilter} onValueChange={setMemberFilter}>
                    <TabsList className="rounded-full">
                      <TabsTrigger value="all" className="rounded-full">All</TabsTrigger>
                      <TabsTrigger value="admins" className="rounded-full">Admins</TabsTrigger>
                      <TabsTrigger value="mods" className="rounded-full">Mods</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {filtered.map((m) => <MemberCard key={m.id} m={m} />)}
                  {filtered.length === 0 && (
                    <div className="col-span-2 text-center py-12 text-muted-foreground">
                      <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                      No members found.
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "events" && (
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { title: "Community Cleanup", date: "Sat, May 9", time: "8:00 AM", going: 42 },
                  { title: "Yoga in the Park", date: "Sun, May 10", time: "6:30 AM", going: 18 },
                  { title: "Monthly Society Meeting", date: "Wed, May 13", time: "7:00 PM", going: 96 },
                  { title: "Kids Art Workshop", date: "Sat, May 16", time: "4:00 PM", going: 24 },
                ].map((e, i) => (
                  <motion.div key={i} whileHover={{ y: -4 }} className="glass rounded-2xl overflow-hidden">
                    <div className="h-24 bg-gradient-to-br from-primary via-accent to-purple-500 relative">
                      <div className="absolute top-3 left-3 bg-background/90 rounded-xl px-3 py-1 text-center">
                        <p className="text-[10px] font-semibold text-muted-foreground uppercase">{e.date.split(",")[0]}</p>
                        <p className="font-display font-bold text-sm">{e.date.split(",")[1]}</p>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="font-semibold">{e.title}</p>
                      <p className="text-xs text-muted-foreground mt-1">{e.time} • {e.going} going</p>
                      <Button size="sm" variant="outline" className="w-full mt-3 rounded-full">RSVP</Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {tab === "media" && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <motion.div
                    key={i} whileHover={{ scale: 1.04 }}
                    className={cn(
                      "aspect-square rounded-xl bg-gradient-to-br flex items-center justify-center cursor-pointer",
                      [
                        "from-primary/40 to-accent/40", "from-purple-500/40 to-pink-500/40",
                        "from-orange-500/40 to-red-500/40", "from-emerald-500/40 to-teal-500/40",
                      ][i % 4]
                    )}
                  >
                    <ImageIcon className="h-6 w-6 text-white/70" />
                  </motion.div>
                ))}
              </div>
            )}

            {tab === "analytics" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: "Total Members", value: 245, icon: Users },
                    { label: "Daily Active", value: 68, icon: Activity },
                    { label: "Engagement", value: 84, suffix: "%", icon: TrendingUp },
                  ].map((s) => (
                    <div key={s.label} className="glass rounded-2xl p-4">
                      <s.icon className="h-5 w-5 text-primary mb-2" />
                      <AnimatedCounter value={s.value} suffix={s.suffix || ""} />
                      <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                    </div>
                  ))}
                </div>

                <div className="glass rounded-2xl p-5">
                  <h3 className="font-semibold mb-4">Member Growth (Last 7 days)</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={growthData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
                      <Line type="monotone" dataKey="members" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="glass rounded-2xl p-5">
                    <h3 className="font-semibold mb-4">Activity Breakdown</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={activityData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
                        <Bar dataKey="value" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="glass rounded-2xl p-5">
                    <h3 className="font-semibold mb-4">Role Distribution</h3>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={roleData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={4} dataKey="value">
                          {roleData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12 }} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-3 mt-2 text-xs">
                      {roleData.map((r, i) => (
                        <div key={r.name} className="flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full" style={{ background: PIE_COLORS[i] }} /> {r.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "settings" && (
              <div className="glass rounded-2xl p-6 space-y-4">
                <h3 className="font-display font-bold text-lg">Community Settings</h3>
                <p className="text-sm text-muted-foreground">Admin-only controls for managing your community.</p>
                {["Privacy & visibility", "Member permissions", "Moderation rules", "Notifications", "Danger zone"].map((s) => (
                  <button key={s} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors text-sm">
                    <span>{s}</span>
                    <span className="text-muted-foreground">›</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* SIDEBAR COL */}
          <aside className="space-y-4 hidden lg:block">
            <div className="glass rounded-2xl p-5 sticky top-24">
              <h3 className="font-display font-bold mb-3 flex items-center gap-2">
                <Crown className="h-4 w-4 text-warning" /> Top Members
              </h3>
              <div className="space-y-3">
                {members.filter(m => m.role !== "Member").slice(0, 4).map((m) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <GradientAvatar initial={m.initial} color={m.color} size="h-9 w-9" online={m.online} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{m.name}</p>
                      <RoleBadge role={m.role} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass rounded-2xl p-5">
              <h3 className="font-display font-bold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" /> Online Now · 68
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {members.filter(m => m.online).map((m) => (
                  <GradientAvatar key={m.id} initial={m.initial} color={m.color} size="h-8 w-8" />
                ))}
              </div>
            </div>
          </aside>
        </motion.div>
      </AnimatePresence>

      {/* Floating Create Post FAB */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 90 }}
        whileTap={{ scale: 0.9 }}
        className="fixed bottom-20 lg:bottom-8 right-6 z-40 h-14 w-14 rounded-full gradient-primary text-primary-foreground shadow-2xl flex items-center justify-center"
      >
        <Plus className="h-6 w-6" />
      </motion.button>
    </div>
  );
}
