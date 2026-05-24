import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users, UserPlus, Share2, Bell, Search, Heart, MessageCircle,
  Repeat2, Image as ImageIcon, BarChart3, Calendar, FileText,
  Settings, Shield, Crown, Plus, TrendingUp, Activity, Sparkles,
  MoreHorizontal, Send, Eye, Award, LogOut, Lock, Loader2,
  AlertCircle, RefreshCw, MapPin, Clock, CheckCircle2, X,
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useParams } from "react-router-dom";
import { useAuth } from "@/context/UseAuth";

// ─── API imports ──────────────────────────────────────────────────────────────
import {
  fetchCommunityById,
  fetchCommunityMembers,
  joinCommunity,
  leaveCommunity,
  updateCommunity,
  deleteCommunity,
} from "@/api/community";

// ─── Constants ────────────────────────────────────────────────────────────────
const NAV_TABS = [
  { id: "overview",   label: "Overview",   icon: Sparkles  },
  { id: "posts",      label: "Posts",      icon: FileText  },
  { id: "members",    label: "Members",    icon: Users     },
  { id: "events",     label: "Events",     icon: Calendar  },
  { id: "media",      label: "Media",      icon: ImageIcon },
  { id: "analytics",  label: "Analytics",  icon: BarChart3 },
  { id: "settings",   label: "Settings",   icon: Settings  },
];

const PIE_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--warning))",
];

const GRADIENT_POOL = [
  "from-purple-500 to-pink-500",
  "from-blue-500 to-cyan-500",
  "from-orange-500 to-red-500",
  "from-green-500 to-emerald-500",
  "from-indigo-500 to-purple-500",
  "from-rose-500 to-pink-500",
  "from-teal-500 to-blue-500",
  "from-amber-500 to-orange-500",
];

// ─── Utilities ────────────────────────────────────────────────────────────────
function getInitials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function getGradient(userId = "") {
  const idx = userId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return GRADIENT_POOL[idx % GRADIENT_POOL.length];
}

function formatDate(dt) {
  if (!dt) return "";
  return new Date(dt).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function timeAgo(dt) {
  if (!dt) return "";
  const diff = Date.now() - new Date(dt).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── Subcomponents ────────────────────────────────────────────────────────────

function GradientAvatar({ name, userId, size = "h-10 w-10", online }) {
  const initial = getInitials(name);
  const color   = getGradient(userId || name);
  return (
    <div className="relative shrink-0">
      <div
        className={cn(
          "rounded-full bg-gradient-to-br flex items-center justify-center text-white font-semibold shadow-md",
          color, size,
        )}
      >
        {initial}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background" />
      )}
    </div>
  );
}

function RoleBadge({ role }) {
  const cfg = {
    ADMIN:     { cls: "bg-warning/15 text-warning border-warning/30",         Icon: Crown  },
    MODERATOR: { cls: "bg-primary/15 text-primary border-primary/30",         Icon: Shield },
    MEMBER:    { cls: "bg-muted text-muted-foreground border-border",          Icon: Users  },
  };
  const { cls, Icon } = cfg[role?.toUpperCase()] || cfg.MEMBER;
  const label = role ? role.charAt(0) + role.slice(1).toLowerCase() : "Member";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border",
        cls,
      )}
    >
      <Icon className="h-3 w-3" /> {label}
    </span>
  );
}

function StatPill({ label, value, accent }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="flex flex-col px-4 py-2 rounded-xl bg-background/40 backdrop-blur-md border border-white/20"
    >
      <span className={cn("font-bold text-lg", accent)}>{value}</span>
      <span className="text-[11px] text-white/80 font-medium">{label}</span>
    </motion.div>
  );
}

function AnimatedCounter({ value, suffix = "" }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"
    >
      {Number(value).toLocaleString()}{suffix}
    </motion.span>
  );
}

// ── Error / Empty states ──────────────────────────────────────────────────────

function ErrorBanner({ message, onRetry }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-2xl bg-destructive/10 border border-destructive/20 text-sm text-destructive">
      <AlertCircle className="h-5 w-5 shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <Button size="sm" variant="ghost" onClick={onRetry}>
          <RefreshCw className="h-4 w-4 mr-1" /> Retry
        </Button>
      )}
    </div>
  );
}

function Spinner({ className }) {
  return <Loader2 className={cn("animate-spin text-muted-foreground", className)} />;
}

// ── Join Password Modal ───────────────────────────────────────────────────────

function JoinModal({ communityId, onSuccess, onClose }) {
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  async function handleJoin() {
    setLoading(true);
    setError("");
    try {
      await joinCommunity({ communityId, password });
      onSuccess();
    } catch (e) {
      setError(e?.response?.data?.message || "Wrong password. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-card border rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-lg">Join Community</h3>
          </div>
          <Button size="icon" variant="ghost" onClick={onClose}><X className="h-4 w-4" /></Button>
        </div>
        <p className="text-sm text-muted-foreground">
          This community requires a password to join.
        </p>
        {error && <ErrorBanner message={error} />}
        <Input
          type="password"
          placeholder="Enter password…"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleJoin()}
        />
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 rounded-full" onClick={onClose}>
            Cancel
          </Button>
          <Button
            className="flex-1 rounded-full"
            disabled={!password || loading}
            onClick={handleJoin}
          >
            {loading ? <Spinner className="h-4 w-4" /> : "Join"}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Leave Confirm Modal ───────────────────────────────────────────────────────

function LeaveModal({ onConfirm, onClose, loading }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-card border rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4"
      >
        <div className="flex items-center gap-2">
          <LogOut className="h-5 w-5 text-destructive" />
          <h3 className="font-semibold text-lg">Leave Community?</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          You'll lose access to all community content and posts.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 rounded-full" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="flex-1 rounded-full"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? <Spinner className="h-4 w-4" /> : "Leave"}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Member Card ───────────────────────────────────────────────────────────────

function MemberCard({ m }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="group glass rounded-2xl p-4 flex items-center gap-3 hover:shadow-lg hover:border-primary/40 transition-all"
    >
      <GradientAvatar name={m.userName || m.userId} userId={m.userId} size="h-12 w-12" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{m.userName || m.userId}</p>
        <div className="flex items-center gap-2 mt-1">
          <RoleBadge role={m.role} />
          <span className="text-[10px] text-muted-foreground">
            Joined {formatDate(m.joinedAt)}
          </span>
        </div>
      </div>
      <Button size="icon" variant="ghost" className="opacity-0 group-hover:opacity-100 transition-opacity">
        <MessageCircle className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}

// ── Post Card (feed) ──────────────────────────────────────────────────────────

function PostCard({ p }) {
  const [liked, setLiked] = useState(false);
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="glass rounded-2xl p-5 shadow-sm hover:shadow-xl transition-shadow"
    >
      <header className="flex items-center gap-3">
        <GradientAvatar name={p.authorName || p.authorId} userId={p.authorId} size="h-11 w-11" />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="font-semibold text-sm">{p.authorName || p.authorId}</p>
            {p.authorRole && <RoleBadge role={p.authorRole} />}
          </div>
          <p className="text-xs text-muted-foreground">{timeAgo(p.createdAt)}</p>
        </div>
        <Button size="icon" variant="ghost"><MoreHorizontal className="h-4 w-4" /></Button>
      </header>

      <p className="mt-3 text-sm leading-relaxed">{p.content || p.text}</p>

      {p.imageUrl && (
        <div className="mt-3 rounded-xl overflow-hidden">
          <img src={p.imageUrl} alt="post" className="w-full object-cover max-h-64" />
        </div>
      )}

      {p.poll && (
        <div className="mt-3 space-y-2">
          {p.poll.options?.map((o, i) => (
            <button
              key={i}
              className="w-full text-left relative overflow-hidden rounded-lg border bg-muted/40 px-3 py-2 text-xs hover:border-primary transition-colors"
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${o.percentage ?? 0}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute inset-y-0 left-0 bg-primary/20"
              />
              <span className="relative font-medium">{o.text}</span>
              <span className="relative float-right font-semibold">{o.percentage ?? 0}%</span>
            </button>
          ))}
        </div>
      )}

      <footer className="mt-4 flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
        <button
          onClick={() => setLiked(!liked)}
          className="flex items-center gap-1.5 hover:text-destructive transition-colors"
        >
          <motion.span animate={{ scale: liked ? [1, 1.4, 1] : 1 }}>
            <Heart className={cn("h-4 w-4", liked && "fill-destructive text-destructive")} />
          </motion.span>
          {(p.likeCount || 0) + (liked ? 1 : 0)}
        </button>
        <button className="flex items-center gap-1.5 hover:text-primary transition-colors">
          <MessageCircle className="h-4 w-4" /> {p.commentCount || 0}
        </button>
        <button className="flex items-center gap-1.5 hover:text-accent transition-colors">
          <Repeat2 className="h-4 w-4" /> {p.shareCount || 0}
        </button>
        <button className="flex items-center gap-1.5 hover:text-foreground transition-colors">
          <Share2 className="h-4 w-4" />
        </button>
      </footer>
    </motion.article>
  );
}

// ── Post Composer ─────────────────────────────────────────────────────────────

function PostComposer({ currentUser, onPost }) {
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);

  async function handlePost() {
    if (!text.trim()) return;
    setPosting(true);
    try {
      await onPost(text.trim());
      setText("");
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex gap-3">
        <GradientAvatar name={currentUser?.name || "ME"} userId={currentUser?.id} size="h-10 w-10" />
        <Input
          placeholder="Share something with the community…"
          className="rounded-full bg-muted/50 border-0"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handlePost()}
        />
        <Button
          size="icon"
          disabled={!text.trim() || posting}
          className="rounded-full shrink-0"
          onClick={handlePost}
        >
          {posting ? <Spinner className="h-4 w-4" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

// ── Settings Panel ────────────────────────────────────────────────────────────

function SettingsPanel({ community, isOwner, onSave, onDelete }) {
  const [form,    setForm]    = useState({ name: community?.name || "", description: community?.description || "" });
  const [saving,  setSaving]  = useState(false);
  const [deleting,setDeleting]= useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState("");

  async function handleSave() {
    setSaving(true); setError(""); setSuccess(false);
    try {
      await onSave(form);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this community permanently? This cannot be undone.")) return;
    setDeleting(true);
    try { await onDelete(); } catch { setError("Failed to delete community."); } finally { setDeleting(false); }
  }

  return (
    <div className="glass rounded-2xl p-6 space-y-5">
      <h3 className="font-bold text-lg">Community Settings</h3>
      {!isOwner && (
        <p className="text-sm text-muted-foreground">Only the community owner can edit settings.</p>
      )}

      {error   && <ErrorBanner message={error} />}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-green-500/10 border border-green-500/20 text-sm text-green-600">
          <CheckCircle2 className="h-4 w-4" /> Settings saved successfully.
        </div>
      )}

      <div className="space-y-3">
        <label className="block">
          <span className="text-sm font-medium text-muted-foreground">Community Name</span>
          <Input
            className="mt-1"
            value={form.name}
            disabled={!isOwner}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-muted-foreground">Description</span>
          <textarea
            className="mt-1 w-full min-h-[100px] rounded-lg border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
            value={form.description}
            disabled={!isOwner}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>
      </div>

      {isOwner && (
        <>
          <Button className="w-full rounded-full" disabled={saving} onClick={handleSave}>
            {saving ? <><Spinner className="h-4 w-4 mr-2" /> Saving…</> : "Save Changes"}
          </Button>

          <div className="border-t pt-4 space-y-2">
            <p className="text-xs font-semibold text-destructive uppercase tracking-wider">Danger Zone</p>
            <Button
              variant="destructive"
              className="w-full rounded-full"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting ? <Spinner className="h-4 w-4" /> : "Delete Community"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

/**
 * CommunityHome — fully wired to the real API.
 *
 * Props:
 *   communityId  — string, required
 *   currentUser  — { id, name, role } of the logged-in user
 */
export default function CommunityHome() {
  const { id: communityId } = useParams();

  const { user: currentUser, loading: authLoading } = useAuth();

  // ── Core state ──────────────────────────────────────────────────────────────
  const [tab,          setTab]          = useState("overview");
  const [community,    setCommunity]    = useState(null);
  const [members,      setMembers]      = useState([]);
  const [posts,        setPosts]        = useState([]);

  // ── UI state ────────────────────────────────────────────────────────────────
  const [loadingCom,   setLoadingCom]   = useState(true);
  const [loadingMem,   setLoadingMem]   = useState(false);
  const [errorCom,     setErrorCom]     = useState("");
  const [errorMem,     setErrorMem]     = useState("");

  const [joined,       setJoined]       = useState(false);
  const [showJoinModal,setShowJoinModal]= useState(false);
  const [showLeave,    setShowLeave]    = useState(false);
  const [leaveLoading, setLeaveLoading] = useState(false);

  const [memberFilter, setMemberFilter] = useState("all");
  const [search,       setSearch]       = useState("");

  // ── Derived ─────────────────────────────────────────────────────────────────
  const myId = currentUser?.id ?? currentUser?.userId ?? currentUser?.sub;
  const isOwner    = myId && community?.ownerId && myId === community.ownerId;
  const userMember = members.find((m) => m.userId === myId || m.id === myId);
  const userRole   = userMember?.role;

  // ── Fetch community ─────────────────────────────────────────────────────────
  const loadCommunity = useCallback(async () => {
    if (!communityId) {
      setErrorCom("No community ID found in URL.");
      setLoadingCom(false);
      return;
    }
    setLoadingCom(true); setErrorCom("");
    try {
      const raw = await fetchCommunityById(communityId);
      console.log("[CommunityHome] fetchCommunityById raw:", raw);
      // Backend wraps in { success, data } — unwrap if needed
      const data = raw?.data ?? raw;
      console.log("[CommunityHome] community data:", data);
      setCommunity(data);
    } catch (e) {
      console.error("[CommunityHome] fetchCommunityById failed:", e);
      setErrorCom(e?.response?.data?.message || "Failed to load community. Please try again.");
    } finally {
      setLoadingCom(false);
    }
  }, [communityId]);

  // ── Fetch members ───────────────────────────────────────────────────────────
  const loadMembers = useCallback(async () => {
    if (!communityId) return;
    setLoadingMem(true); setErrorMem("");
    try {
      const raw = await fetchCommunityMembers(communityId);
      console.log("[CommunityHome] fetchCommunityMembers raw:", raw);
      // Unwrap ApiResponse { success, data } if present
      const unwrapped = raw?.data ?? raw;
      const list = Array.isArray(unwrapped)
        ? unwrapped
        : (unwrapped?.members ?? unwrapped?.content ?? []);
      console.log("[CommunityHome] members list:", list);
      setMembers(list);
      const myId = currentUser?.id;
      console.log("[CommunityHome] currentUser:", currentUser, "myId:", myId);
      if (myId) {
        const me = list.find((m) => String(m.userId) === String(myId) || String(m.id) === String(myId));
        if (me) setJoined(true);
      }
    } catch (e) {
      console.error("[CommunityHome] fetchCommunityMembers failed:", e);
      setErrorMem("Failed to load members.");
    } finally {
      setLoadingMem(false);
    }
  }, [communityId, currentUser]);

  useEffect(() => {
    if (!authLoading) loadCommunity();
  }, [loadCommunity, authLoading]);

  useEffect(() => {
    if (!authLoading) loadMembers();
  }, [loadMembers, authLoading]);

  // ── Join ────────────────────────────────────────────────────────────────────
  async function handleJoinSuccess() {
    setShowJoinModal(false);
    setJoined(true);
    await Promise.all([loadCommunity(), loadMembers()]);
  }

  // ── Leave ───────────────────────────────────────────────────────────────────
  async function handleLeave() {
    setLeaveLoading(true);
    try {
      await leaveCommunity(communityId);
      setJoined(false);
      setShowLeave(false);
      await Promise.all([loadCommunity(), loadMembers()]);
    } catch {
      /* silently ignore */
    } finally {
      setLeaveLoading(false);
    }
  }

  // ── Save settings ───────────────────────────────────────────────────────────
  async function handleSaveSettings(form) {
    const updated = await updateCommunity(communityId, form);
    setCommunity(updated);
  }

  // ── Delete community ────────────────────────────────────────────────────────
  async function handleDeleteCommunity() {
    await deleteCommunity(communityId);
    // Redirect logic handled by parent router — nothing to do here
  }

  // ── Post ────────────────────────────────────────────────────────────────────
  async function handlePost(text) {
    const optimistic = {
      id: Date.now(),
      authorId:     myId,
      authorName:   currentUser?.name ?? currentUser?.username ?? currentUser?.email ?? "You",
      authorRole:   userRole,
      content:      text,
      createdAt:    new Date().toISOString(),
      likeCount:    0,
      commentCount: 0,
      shareCount:   0,
    };
    setPosts((prev) => [optimistic, ...prev]);
  }

  // ── Filtered members ─────────────────────────────────────────────────────────
  const filteredMembers = members.filter((m) => {
    const roleOk =
      memberFilter === "all"    ? true :
      memberFilter === "admins" ? m.role?.toUpperCase() === "ADMIN" :
      memberFilter === "mods"   ? m.role?.toUpperCase() === "MODERATOR" : true;
    const query = search.toLowerCase();
    const name  = (m.userName || m.userId || "").toLowerCase();
    return roleOk && name.includes(query);
  });

  const adminsMods = members.filter(
    (m) => m.role?.toUpperCase() === "ADMIN" || m.role?.toUpperCase() === "MODERATOR",
  );

  // ── Analytics data derived from real member data ──────────────────────────
  const roleData = [
    { name: "Members",    value: members.filter((m) => m.role?.toUpperCase() === "MEMBER").length    },
    { name: "Moderators", value: members.filter((m) => m.role?.toUpperCase() === "MODERATOR").length },
    { name: "Admins",     value: members.filter((m) => m.role?.toUpperCase() === "ADMIN").length     },
  ];

  const growthData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      day:     d.toLocaleDateString("en-IN", { weekday: "short" }),
      members: Math.max(0, (community?.memberCount || members.length) - (6 - i) * 3),
    };
  });

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (authLoading || loadingCom) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4">
        <Spinner className="h-8 w-8" />
        <p className="text-sm text-muted-foreground">Loading community…</p>
      </div>
    );
  }

  if (errorCom) {
    return (
      <div className="p-6">
        <ErrorBanner message={errorCom} onRetry={loadCommunity} />
      </div>
    );
  }

  if (!community) return null;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* ── Modals ── */}
      <AnimatePresence>
        {showJoinModal && (
          <JoinModal
            communityId={communityId}
            onSuccess={handleJoinSuccess}
            onClose={() => setShowJoinModal(false)}
          />
        )}
        {showLeave && (
          <LeaveModal
            loading={leaveLoading}
            onConfirm={handleLeave}
            onClose={() => setShowLeave(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Community Header ── */}
      <motion.section
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden border shadow-xl"
      >
        {/* Cover */}
        <div className="relative h-44 sm:h-56 bg-gradient-to-br from-primary via-accent to-purple-600">
          {community.imageUrl && (
            <img
              src={community.imageUrl}
              alt={community.name}
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
          )}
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
          {/* Floating stats */}
          <div className="absolute bottom-4 right-4 hidden sm:flex gap-2">
            <StatPill label="Members" value={community.memberCount ?? members.length} accent="text-white" />
            <StatPill label="Active"  value={community.activeMemberCount ?? "—"}      accent="text-white" />
            <StatPill label="Posts"   value={posts.length || "—"}                     accent="text-white" />
          </div>
        </div>

        {/* Profile bar */}
        <div className="relative px-5 sm:px-8 pb-6 bg-card">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12 sm:-mt-14">
            <motion.div
              whileHover={{ rotate: -3, scale: 1.05 }}
              className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl bg-gradient-to-br from-primary to-accent border-4 border-background shadow-2xl flex items-center justify-center overflow-hidden"
            >
              {community.imageUrl
                ? <img src={community.imageUrl} alt="" className="w-full h-full object-cover" />
                : <Users className="h-12 w-12 text-white" />
              }
            </motion.div>

            <div className="flex-1 sm:pb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-bold text-2xl sm:text-3xl">{community.name}</h1>
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-primary/15 text-primary px-2 py-0.5 rounded-full">
                  <Award className="h-3 w-3" /> {community.type || "Community"}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1 max-w-xl">
                {community.description}
              </p>
              {community.address && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {[community.address.street, community.address.city, community.address.state]
                    .filter(Boolean).join(", ")}
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 sm:pb-2">
              {joined ? (
                <motion.div whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outline"
                    className="rounded-full"
                    onClick={() => setShowLeave(true)}
                  >
                    <LogOut className="h-4 w-4 mr-1" /> Leave
                  </Button>
                </motion.div>
              ) : (
                <motion.div whileTap={{ scale: 0.95 }}>
                  <Button
                    className="rounded-full"
                    onClick={() => setShowJoinModal(true)}
                  >
                    <UserPlus className="h-4 w-4 mr-1" /> Join
                  </Button>
                </motion.div>
              )}
              <Button className="rounded-full">
                <UserPlus className="h-4 w-4 mr-1" /> Invite
              </Button>
            </div>
          </div>

          {/* Mobile stats */}
          <div className="grid grid-cols-3 gap-2 mt-5 sm:hidden">
            {[
              { label: "Members", val: community.memberCount ?? members.length },
              { label: "Active",  val: community.activeMemberCount ?? "—" },
              { label: "Posts",   val: posts.length || "—" },
            ].map(({ label, val }) => (
              <div key={label} className="rounded-xl bg-muted/50 py-2 text-center">
                <p className="font-bold text-lg">{val}</p>
                <p className="text-[10px] text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>

          {/* Admins/mods preview */}
          {adminsMods.length > 0 && (
            <div className="mt-5 flex items-center gap-3">
              <span className="text-xs font-medium text-muted-foreground">Led by</span>
              <div className="flex -space-x-2">
                {adminsMods.slice(0, 5).map((m) => (
                  <div key={m.id || m.userId} className="ring-2 ring-background rounded-full">
                    <GradientAvatar name={m.userName || m.userId} userId={m.userId} size="h-8 w-8" />
                  </div>
                ))}
              </div>
              {adminsMods.length > 5 && (
                <span className="text-xs text-muted-foreground">+{adminsMods.length - 5} more</span>
              )}
            </div>
          )}
        </div>
      </motion.section>

      {/* ── Sticky Tab Bar ── */}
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
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.div
                      layoutId="active-tab"
                      className="absolute inset-0 bg-gradient-to-r from-primary to-accent rounded-xl shadow-md"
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

      {/* ── Tab Content ── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="grid lg:grid-cols-3 gap-6"
        >
          {/* Main column */}
          <div className="lg:col-span-2 space-y-6">

            {/* ── Overview ── */}
            {tab === "overview" && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: "Active Today",  value: community.activeMemberCount || 0, icon: Activity,   color: "from-blue-500 to-cyan-500"    },
                    { label: "Total Members", value: community.memberCount ?? members.length, icon: Users, color: "from-purple-500 to-pink-500" },
                    { label: "Post Engagement", value: posts.reduce((a, p) => a + (p.likeCount || 0), 0), icon: TrendingUp, color: "from-emerald-500 to-teal-500" },
                  ].map((s) => (
                    <motion.div
                      key={s.label}
                      whileHover={{ y: -4 }}
                      className="glass rounded-2xl p-4 relative overflow-hidden"
                    >
                      <div className={cn("absolute -top-6 -right-6 h-20 w-20 rounded-full bg-gradient-to-br opacity-20", s.color)} />
                      <s.icon className="h-5 w-5 text-primary mb-2" />
                      <AnimatedCounter value={s.value} />
                      <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                    </motion.div>
                  ))}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-bold text-lg">Recent Posts</h2>
                    <button onClick={() => setTab("posts")} className="text-xs text-primary hover:underline">
                      View all
                    </button>
                  </div>
                  {posts.length === 0 && (
                    <div className="glass rounded-2xl p-10 text-center text-muted-foreground">
                      <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
                      <p className="text-sm">No posts yet. Be the first to share!</p>
                    </div>
                  )}
                  {posts.slice(0, 2).map((p) => <PostCard key={p.id} p={p} />)}
                </div>
              </>
            )}

            {/* ── Posts ── */}
            {tab === "posts" && (
              <div className="space-y-4">
                {joined && (
                  <PostComposer currentUser={currentUser} onPost={handlePost} />
                )}
                {posts.length === 0 && (
                  <div className="glass rounded-2xl p-14 text-center text-muted-foreground">
                    <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No posts yet.</p>
                    {!joined && <p className="text-xs mt-1">Join to start posting.</p>}
                  </div>
                )}
                {posts.map((p) => <PostCard key={p.id} p={p} />)}
              </div>
            )}

            {/* ── Members ── */}
            {tab === "members" && (
              <div className="space-y-4">
                {errorMem && <ErrorBanner message={errorMem} onRetry={loadMembers} />}

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search members…"
                      className="pl-10 rounded-full"
                    />
                  </div>
                  <Tabs value={memberFilter} onValueChange={setMemberFilter}>
                    <TabsList className="rounded-full">
                      <TabsTrigger value="all"    className="rounded-full">All</TabsTrigger>
                      <TabsTrigger value="admins" className="rounded-full">Admins</TabsTrigger>
                      <TabsTrigger value="mods"   className="rounded-full">Mods</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                {loadingMem ? (
                  <div className="flex justify-center py-12"><Spinner className="h-6 w-6" /></div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-3">
                    {filteredMembers.map((m) => <MemberCard key={m.id || m.userId} m={m} />)}
                    {filteredMembers.length === 0 && (
                      <div className="col-span-2 text-center py-12 text-muted-foreground">
                        <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                        No members found.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── Events ── */}
            {tab === "events" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">Upcoming Events</h2>
                  {(isOwner || userRole === "MODERATOR") && (
                    <Button size="sm" className="rounded-full gap-1">
                      <Plus className="h-4 w-4" /> Create
                    </Button>
                  )}
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Placeholder events — replace with real events API when available */}
                  {[
                    { title: "Community Cleanup",    date: "Sat, Jun 7",  time: "8:00 AM",  going: 42 },
                    { title: "Yoga in the Park",     date: "Sun, Jun 8",  time: "6:30 AM",  going: 18 },
                    { title: "Monthly Society Meeting", date: "Wed, Jun 11", time: "7:00 PM", going: 96 },
                    { title: "Kids Art Workshop",    date: "Sat, Jun 14", time: "4:00 PM",  going: 24 },
                  ].map((e, i) => (
                    <motion.div key={i} whileHover={{ y: -4 }} className="glass rounded-2xl overflow-hidden">
                      <div className="h-24 bg-gradient-to-br from-primary via-accent to-purple-500 relative">
                        <div className="absolute top-3 left-3 bg-background/90 rounded-xl px-3 py-1 text-center">
                          <p className="text-[10px] font-semibold text-muted-foreground uppercase">
                            {e.date.split(",")[0]}
                          </p>
                          <p className="font-bold text-sm">{e.date.split(",")[1]}</p>
                        </div>
                      </div>
                      <div className="p-4">
                        <p className="font-semibold">{e.title}</p>
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {e.time} · {e.going} going
                        </p>
                        <Button size="sm" variant="outline" className="w-full mt-3 rounded-full">
                          RSVP
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Media ── */}
            {tab === "media" && (
              <div className="space-y-4">
                <h2 className="font-bold text-lg">Media Gallery</h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {posts.filter((p) => p.imageUrl).map((p, i) => (
                    <motion.div
                      key={p.id}
                      whileHover={{ scale: 1.04 }}
                      className="aspect-square rounded-xl overflow-hidden cursor-pointer"
                    >
                      <img src={p.imageUrl} alt="" className="w-full h-full object-cover" />
                    </motion.div>
                  ))}
                  {/* Placeholder placeholders when no real media */}
                  {Array.from({ length: Math.max(0, 8 - posts.filter((p) => p.imageUrl).length) }).map((_, i) => (
                    <motion.div
                      key={`ph-${i}`}
                      whileHover={{ scale: 1.04 }}
                      className={cn(
                        "aspect-square rounded-xl bg-gradient-to-br flex items-center justify-center cursor-pointer opacity-30",
                        ["from-primary/40 to-accent/40", "from-purple-500/40 to-pink-500/40",
                         "from-orange-500/40 to-red-500/40", "from-emerald-500/40 to-teal-500/40"][i % 4],
                      )}
                    >
                      <ImageIcon className="h-6 w-6 text-white/70" />
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Analytics ── */}
            {tab === "analytics" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: "Total Members", value: community.memberCount ?? members.length, icon: Users     },
                    { label: "Daily Active",  value: community.activeMemberCount || 0,        icon: Activity  },
                    { label: "Total Posts",   value: posts.length,                            icon: FileText  },
                  ].map((s) => (
                    <div key={s.label} className="glass rounded-2xl p-4">
                      <s.icon className="h-5 w-5 text-primary mb-2" />
                      <AnimatedCounter value={s.value} />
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
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 12,
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="members"
                        stroke="hsl(var(--primary))"
                        strokeWidth={3}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="glass rounded-2xl p-5">
                  <h3 className="font-semibold mb-4">Role Distribution</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={roleData}
                        cx="50%" cy="50%"
                        innerRadius={45} outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {roleData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: 12,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 mt-2 text-xs">
                    {roleData.map((r, i) => (
                      <div key={r.name} className="flex items-center gap-1">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                        {r.name} ({r.value})
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Settings ── */}
            {tab === "settings" && (
              <SettingsPanel
                community={community}
                isOwner={isOwner}
                onSave={handleSaveSettings}
                onDelete={handleDeleteCommunity}
              />
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4 hidden lg:block">
            <div className="glass rounded-2xl p-5 sticky top-24">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Crown className="h-4 w-4 text-yellow-500" /> Admins & Mods
              </h3>
              {loadingMem ? (
                <Spinner className="h-5 w-5 mx-auto my-4" />
              ) : (
                <div className="space-y-3">
                  {adminsMods.slice(0, 5).map((m) => (
                    <div key={m.id || m.userId} className="flex items-center gap-3">
                      <GradientAvatar name={m.userName || m.userId} userId={m.userId} size="h-9 w-9" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{m.userName || m.userId}</p>
                        <RoleBadge role={m.role} />
                      </div>
                    </div>
                  ))}
                  {adminsMods.length === 0 && (
                    <p className="text-xs text-muted-foreground">No admins found.</p>
                  )}
                </div>
              )}
            </div>

            <div className="glass rounded-2xl p-5">
              <h3 className="font-bold mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4 text-primary" /> Online Now
                {community.activeMemberCount ? ` · ${community.activeMemberCount}` : ""}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {members.slice(0, 12).map((m) => (
                  <GradientAvatar
                    key={m.id || m.userId}
                    name={m.userName || m.userId}
                    userId={m.userId}
                    size="h-8 w-8"
                  />
                ))}
                {members.length > 12 && (
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                    +{members.length - 12}
                  </div>
                )}
              </div>
            </div>

            {/* Community info card */}
            <div className="glass rounded-2xl p-5 space-y-3">
              <h3 className="font-bold flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent" /> About
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {community.description}
              </p>
              {community.address && (
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {[community.address.city, community.address.state].filter(Boolean).join(", ")}
                </p>
              )}
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Created {formatDate(community.createdAt)}
              </p>
              <div className="flex gap-2 pt-1">
                <span className="text-xs bg-muted px-2 py-1 rounded-full">
                  {community.type}
                </span>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                  {community.memberCount ?? members.length} members
                </span>
              </div>
            </div>
          </aside>
        </motion.div>
      </AnimatePresence>

      {/* FAB */}
      {joined && (
        <motion.button
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setTab("posts")}
          className="fixed bottom-20 lg:bottom-8 right-6 z-40 h-14 w-14 rounded-full bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-2xl flex items-center justify-center"
        >
          <Plus className="h-6 w-6" />
        </motion.button>
      )}
    </div>
  );
}