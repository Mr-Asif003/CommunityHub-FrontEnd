import { useState, useEffect, useRef, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, MessageSquare, Settings, Plus, Search, Heart, MessageCircle, Share2,
  Send, Smile, Mic, Image as ImageIcon, Crown, Trophy, Flame, Sparkles,
  Users, TrendingUp, Zap, ChevronRight, X, ThumbsUp, Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import  {fetchCommunities}  from "@/api/community";
import { useAuth } from "@/context/UseAuth";
const communities = [
  { id: 1, name: "Sunshine Colony", desc: "Mumbai • Residential", members: 245, color: "from-orange-400 to-pink-500", active: 18, emoji: "🏘️" },
  { id: 2, name: "Green Valley", desc: "Pune • Eco-friendly", members: 132, color: "from-green-400 to-emerald-600", active: 9, emoji: "🌳" },
  { id: 3, name: "Tech Park Residences", desc: "Bangalore • Apartments", members: 478, color: "from-blue-400 to-indigo-600", active: 42, emoji: "🏢" },
  { id: 4, name: "Riverside Ward", desc: "Delhi • Civic", members: 1024, color: "from-purple-400 to-fuchsia-600", active: 76, emoji: "🌊" },
];

const trending = [
  { id: 1, name: "Smart City Forum", members: "12.4k", emoji: "🚀" },
  { id: 2, name: "Mumbai Foodies", members: "8.1k", emoji: "🍱" },
  { id: 3, name: "Cycle Commuters", members: "3.2k", emoji: "🚴" },
  { id: 4, name: "Pet Parents", members: "5.7k", emoji: "🐾" },
  { id: 5, name: "Yoga Mornings", members: "2.9k", emoji: "🧘" },
];

const initialFeed = [
  { id: 1, author: "Priya Sharma", avatar: "PS", time: "2h", content: "New park renovations look stunning! 🌳 Great work team.", likes: 24, comments: 8, color: "from-pink-500 to-rose-500" },
  { id: 2, author: "Rajesh Kumar", avatar: "RK", time: "5h", content: "Reminder: Maintenance payment due April 5th. Pay easily through CommunityHub! 💳", likes: 12, comments: 3, color: "from-blue-500 to-cyan-500" },
  { id: 3, author: "Anita Desai", avatar: "AD", time: "1d", content: "Wonderful clean-up drive yesterday — 60+ volunteers showed up. Proud of our community! ✨", likes: 45, comments: 15, color: "from-purple-500 to-indigo-500" },
];

const conversations = [
  { id: 1, name: "Priya Sharma", msg: "See you at the meeting!", time: "2m", online: true, unread: 2 },
  { id: 2, name: "Block C Group", msg: "Rajesh: shared a photo", time: "10m", online: true, unread: 5 },
  { id: 3, name: "Anita Desai", msg: "Thanks for organising 🙌", time: "1h", online: false, unread: 0 },
  { id: 4, name: "Admin Team", msg: "Notice posted", time: "3h", online: true, unread: 0 },
];

export default function DashboardPage() {
    const [userName, setUserName] = useState("");

const { user, loading } = useAuth(); // ✅ TOP LEVEL

useEffect(() => {
  if (!loading && user) {
    setUserName(user?.fullName);
  } else {
    setUserName("User");
  }
}, [user, loading]); // ✅ dependencies

  useEffect(()=>{
    const fetchCommunitiesData = async () => {
      try {
        const communities = await fetchCommunities();
        console.log(communities);
      } catch (error) {
        console.error("Error fetching communities:", error);
      }
    };

    fetchCommunitiesData();
  }, []);

  const [chatOpen, setChatOpen] = useState(false);
  const [feed, setFeed] = useState(initialFeed);
  const [liked, setLiked] = useState<Record<number, boolean>>({});
  const [pulseId, setPulseId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [showFab, setShowFab] = useState(false);
  const feedRef = useRef<HTMLDivElement>(null);

  // Simulate live new post arriving
  useEffect(() => {
    const t = setTimeout(() => {
      const newPost = {
        id: Date.now(),
        author: "Vikram S.",
        avatar: "VS",
        time: "now",
        content: "Just joined the community 👋 Excited to connect with everyone!",
        likes: 0, comments: 0,
        color: "from-amber-500 to-orange-500",
      };
      setFeed((f) => [newPost, ...f]);
      setPulseId(newPost.id);
      setTimeout(() => setPulseId(null), 2000);
    }, 6000);
    return () => clearTimeout(t);
  }, []);

  const toggleLike = (id: number) => {
    setLiked((l) => ({ ...l, [id]: !l[id] }));
    setFeed((f) => f.map((p) => p.id === id ? { ...p, likes: p.likes + (liked[id] ? -1 : 1) } : p));
  };

  const suggestions = ["Smart City Forum", "Mumbai Foodies", "Yoga Mornings"].filter(s =>
    search && s.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative -m-4 md:-m-6 lg:-m-8 min-h-[calc(100vh-3.5rem)] lg:min-h-screen bg-gradient-to-br from-background via-background to-primary/5 p-4 md:p-6 lg:p-8 overflow-hidden">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 -left-32 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative max-w-7xl mx-auto space-y-6">
        {/* ===== Profile Header ===== */}
        <motion.section
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-white/20 bg-card/60 backdrop-blur-xl p-5 md:p-6 shadow-xl"
        >
          <div className="flex flex-col lg:flex-row gap-5 lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <motion.div whileHover={{ scale: 1.05 }} className="relative">
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary to-accent blur-md opacity-70 animate-pulse" />
                <div className="relative h-16 w-16 md:h-20 md:w-20 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-primary-foreground text-xl font-bold ring-4 ring-background">
                  {userName.charAt(0) || "A"}
                </div>
                <span className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-green-500 ring-2 ring-background">
                  <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-75" />
                </span>
              </motion.div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-xl md:text-2xl font-bold">Hi, {userName} 👋</h1>
                  <Crown className="h-5 w-5 text-amber-500" />
                </div>
                <p className="text-sm text-muted-foreground">Community Champion • Online</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                    <Trophy className="h-3 w-3" /> Lvl 12
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400">
                    <Flame className="h-3 w-3" /> 7 day streak
                  </span>
                </div>
              </div>
            </div>

            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search communities, users, messages…"
                className="pl-9 rounded-full bg-background/60 backdrop-blur border-white/20"
              />
              <AnimatePresence>
                {suggestions.length > 0 && (
                  <motion.ul
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute top-full mt-2 w-full rounded-xl border bg-popover shadow-lg overflow-hidden z-20"
                  >
                    {suggestions.map((s) => (
                      <li key={s} className="px-4 py-2 text-sm hover:bg-muted cursor-pointer flex items-center gap-2">
                        <Search className="h-3 w-3 text-muted-foreground" /> {s}
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {[
                { Icon: Bell, badge: 3, label: "Notifications" },
                { Icon: MessageSquare, badge: 5, label: "Messages", onClick: () => setChatOpen(true) },
                { Icon: Settings, label: "Settings" },
              ].map(({ Icon, badge, label, onClick }) => (
                <motion.button
                  key={label}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClick}
                  className="relative h-10 w-10 rounded-full bg-card/80 border border-white/20 backdrop-blur flex items-center justify-center hover:shadow-lg hover:shadow-primary/20 transition"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4" />
                  {badge && (
                    <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {badge}
                    </span>
                  )}
                </motion.button>
              ))}
              <motion.button
                whileHover={{ scale: 1.05, rotate: 90 }}
                whileTap={{ scale: 0.95 }}
                className="h-10 px-4 rounded-full bg-gradient-to-tr from-primary to-accent text-primary-foreground font-medium flex items-center gap-1 shadow-lg shadow-primary/30"
              >
                <Plus className="h-4 w-4" /> Create
              </motion.button>
            </div>
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/10">
            {[
              { label: "Communities", value: 8, icon: Users, color: "text-blue-500" },
              { label: "Active chats", value: 12, icon: MessageSquare, color: "text-emerald-500" },
              { label: "Contributions", value: 184, icon: Sparkles, color: "text-amber-500" },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="text-center"
              >
                <div className={cn("inline-flex items-center justify-center h-8 w-8 rounded-lg bg-muted/60", s.color)}>
                  <s.icon className="h-4 w-4" />
                </div>
                <p className="font-display text-lg md:text-xl font-bold mt-1">{s.value}</p>
                <p className="text-[11px] md:text-xs text-muted-foreground">{s.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Reputation progress */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-muted-foreground flex items-center gap-1"><Award className="h-3 w-3" /> Reputation</span>
              <span className="font-semibold">1,840 / 2,500 XP</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "73%" }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-primary via-accent to-pink-500 rounded-full"
              />
            </div>
          </div>
        </motion.section>

        {/* ===== Trending carousel ===== */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Trending now
            </h2>
            <button className="text-xs text-primary hover:underline flex items-center gap-1">See all <ChevronRight className="h-3 w-3" /></button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin">
            {trending.map((t, i) => (
              <motion.div
                key={t.id}
                whileHover={{ y: -4, scale: 1.03 }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="shrink-0 w-44 rounded-2xl border border-white/20 bg-card/70 backdrop-blur p-4 cursor-pointer hover:shadow-xl hover:shadow-primary/10 transition"
              >
                <div className="text-3xl mb-2">{t.emoji}</div>
                <p className="font-semibold text-sm truncate">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.members} members</p>
                <Button size="sm" variant="outline" className="w-full mt-3 rounded-full h-7 text-xs">Join</Button>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ===== Main grid ===== */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Communities Overview */}
          <div className="lg:col-span-2 space-y-6">
            <section>
              <h2 className="font-display font-semibold mb-3 flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Your Communities
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {communities.map((c, i) => (
                  <motion.div
                    key={c.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    className="group relative rounded-2xl border border-white/20 bg-card/70 backdrop-blur-xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-primary/20 transition-all"
                  >
                    <div className={cn("h-20 bg-gradient-to-br", c.color, "relative")}>
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.4),transparent_50%)]" />
                      <span className="absolute top-2 right-2 text-[10px] px-2 py-0.5 rounded-full bg-black/30 backdrop-blur text-white flex items-center gap-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" /> {c.active} active
                      </span>
                    </div>
                    <div className="p-4 -mt-8 relative">
                      <div className="h-14 w-14 rounded-2xl bg-card border-4 border-card flex items-center justify-center text-2xl shadow-lg">
                        {c.emoji}
                      </div>
                      <div className="mt-3">
                        <p className="font-semibold">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.desc}</p>
                        <p className="text-xs mt-1 text-muted-foreground">👥 {c.members} members</p>
                      </div>
                      <div className="mt-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" className="flex-1 h-7 text-xs rounded-full">Chat</Button>
                        <Button size="sm" variant="outline" className="flex-1 h-7 text-xs rounded-full">Posts</Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Activity Feed */}
            <section>
              <h2 className="font-display font-semibold mb-3 flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" /> Activity Feed
              </h2>
              <div ref={feedRef} className="space-y-4">
                <AnimatePresence initial={false}>
                  {feed.map((p) => (
                    <motion.article
                      key={p.id}
                      layout
                      initial={{ opacity: 0, y: -20, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -50 }}
                      className={cn(
                        "rounded-2xl border bg-card/70 backdrop-blur-xl p-5 shadow-md transition",
                        pulseId === p.id && "ring-2 ring-primary/50 shadow-primary/30"
                      )}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className={cn("h-10 w-10 rounded-full bg-gradient-to-tr text-white flex items-center justify-center text-sm font-bold", p.color)}>
                          {p.avatar}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-semibold">{p.author}</p>
                          <p className="text-xs text-muted-foreground">{p.time}</p>
                        </div>
                        {pulseId === p.id && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold">NEW</span>
                        )}
                      </div>
                      <p className="text-sm mb-4 leading-relaxed">{p.content}</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => toggleLike(p.id)}
                          className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-muted transition",
                            liked[p.id] && "text-rose-500"
                          )}
                        >
                          <motion.span animate={liked[p.id] ? { scale: [1, 1.4, 1] } : {}}>
                            <Heart className={cn("h-4 w-4", liked[p.id] && "fill-current")} />
                          </motion.span>
                          {p.likes}
                        </motion.button>
                        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-muted transition">
                          <MessageCircle className="h-4 w-4" /> {p.comments}
                        </button>
                        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-muted transition">
                          <Share2 className="h-4 w-4" /> Share
                        </button>
                        <div className="ml-auto flex -space-x-1">
                          {["👍", "❤️", "🎉"].map((e) => (
                            <motion.button
                              key={e}
                              whileHover={{ scale: 1.3, y: -3 }}
                              className="h-7 w-7 rounded-full bg-muted text-sm flex items-center justify-center"
                            >
                              {e}
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Suggested */}
            <section className="rounded-2xl border border-white/20 bg-card/70 backdrop-blur-xl p-5 shadow-lg">
              <h2 className="font-display font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" /> You may like
              </h2>
              <ul className="space-y-3">
                {trending.slice(0, 4).map((t) => (
                  <li key={t.id} className="flex items-center gap-3 group">
                    <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center text-lg">{t.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.members} members</p>
                    </div>
                    <Button size="sm" variant="ghost" className="h-7 px-3 rounded-full text-xs opacity-70 group-hover:opacity-100">+ Join</Button>
                  </li>
                ))}
              </ul>
            </section>

            {/* Badges */}
            <section className="rounded-2xl border border-white/20 bg-gradient-to-br from-primary/10 via-accent/10 to-pink-500/10 backdrop-blur-xl p-5 shadow-lg">
              <h2 className="font-display font-semibold mb-3 flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-500" /> Your Badges
              </h2>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { e: "🏆", l: "Top" },
                  { e: "🔥", l: "Streak" },
                  { e: "💬", l: "Voice" },
                  { e: "🌟", l: "Star" },
                ].map((b) => (
                  <motion.div whileHover={{ scale: 1.1, rotate: 5 }} key={b.l} className="text-center">
                    <div className="h-12 w-12 mx-auto rounded-2xl bg-card flex items-center justify-center text-2xl shadow-md">
                      {b.e}
                    </div>
                    <p className="text-[10px] mt-1 text-muted-foreground">{b.l}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Online users */}
            <section className="rounded-2xl border border-white/20 bg-card/70 backdrop-blur-xl p-5 shadow-lg">
              <h2 className="font-display font-semibold mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" /> Online now
              </h2>
              <div className="flex flex-wrap gap-2">
                {["PS", "RK", "AD", "VS", "MK", "+12"].map((u) => (
                  <motion.div
                    key={u}
                    whileHover={{ scale: 1.15, y: -3 }}
                    className="relative h-9 w-9 rounded-full bg-gradient-to-tr from-primary to-accent text-primary-foreground text-xs font-bold flex items-center justify-center"
                  >
                    {u}
                    {!u.startsWith("+") && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-card" />}
                  </motion.div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* ===== Floating Quick Actions ===== */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
        <AnimatePresence>
          {showFab && (
            <>
              {[
                { icon: Plus, label: "Create Post", color: "from-primary to-accent" },
                { icon: Users, label: "Join Community", color: "from-emerald-500 to-teal-500" },
                { icon: MessageSquare, label: "Start Chat", color: "from-pink-500 to-rose-500", onClick: () => setChatOpen(true) },
              ].map((a, i) => (
                <motion.button
                  key={a.label}
                  initial={{ opacity: 0, scale: 0.5, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5, y: 20 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={a.onClick}
                  whileHover={{ scale: 1.05, x: -4 }}
                  className={cn("flex items-center gap-2 pl-4 pr-5 py-2.5 rounded-full text-white shadow-xl bg-gradient-to-r", a.color)}
                >
                  <a.icon className="h-4 w-4" />
                  <span className="text-sm font-medium">{a.label}</span>
                </motion.button>
              ))}
            </>
          )}
        </AnimatePresence>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setShowFab((s) => !s)}
          animate={{ rotate: showFab ? 45 : 0 }}
          className="h-14 w-14 rounded-full bg-gradient-to-tr from-primary to-accent text-primary-foreground shadow-2xl shadow-primary/40 flex items-center justify-center"
        >
          <Plus className="h-6 w-6" />
        </motion.button>
      </div>

      {/* ===== Chat Widget ===== */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            className="fixed bottom-6 left-6 z-50 w-[340px] max-w-[calc(100vw-3rem)] rounded-2xl border border-white/20 bg-card/95 backdrop-blur-xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary to-accent text-primary-foreground">
              <div>
                <p className="font-semibold text-sm">Messages</p>
                <p className="text-[11px] opacity-80">{conversations.filter(c => c.online).length} online</p>
              </div>
              <button onClick={() => setChatOpen(false)} className="h-7 w-7 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-border">
              {conversations.map((c) => (
                <motion.button
                  key={c.id}
                  whileHover={{ x: 4, backgroundColor: "hsl(var(--muted))" }}
                  className="w-full flex items-center gap-3 p-3 text-left transition"
                >
                  <div className="relative">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-accent text-primary-foreground text-xs font-bold flex items-center justify-center">
                      {c.name.split(" ").map(n => n[0]).join("").slice(0,2)}
                    </div>
                    {c.online && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-card" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">{c.name}</p>
                      <span className="text-[10px] text-muted-foreground">{c.time}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-muted-foreground truncate">{c.id === 1 ? "typing…" : c.msg}</p>
                      {c.unread > 0 && (
                        <span className="h-4 min-w-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                          {c.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
            <div className="p-3 border-t flex items-center gap-1.5 bg-card">
              <button className="h-8 w-8 rounded-full hover:bg-muted flex items-center justify-center"><Smile className="h-4 w-4" /></button>
              <button className="h-8 w-8 rounded-full hover:bg-muted flex items-center justify-center"><ImageIcon className="h-4 w-4" /></button>
              <Input placeholder="Quick reply…" className="flex-1 h-9 rounded-full bg-muted border-0" />
              <button className="h-8 w-8 rounded-full hover:bg-muted flex items-center justify-center"><Mic className="h-4 w-4" /></button>
              <motion.button whileTap={{ scale: 0.9 }} className="h-9 w-9 rounded-full bg-gradient-to-tr from-primary to-accent text-primary-foreground flex items-center justify-center shadow-md">
                <Send className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
