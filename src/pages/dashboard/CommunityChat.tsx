import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useSpring, useMotionValue } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  Send, Plus, Image, Camera, FileText, AlertTriangle,
  CalendarDays, BarChart3, Users, Smile, Mic, ArrowLeft,
  MoreVertical, Phone, Video, Search, X, Megaphone,
  CheckCheck, Wifi, WifiOff, ChevronDown,
} from "lucide-react";

import baseApi from "../../api/baseApi";
import {
  connectWebSocket,
  disconnectWebSocket,
  sendWebSocketMessage,
} from "../../websocket/websocket.js";

import { useAuth } from "@/context/UseAuth.js";
import { useParams, useNavigate } from "react-router-dom";

// ── Types ────────────────────────────────────────────────────────────────────

type MessageType =
  | "text" | "image" | "complaint" | "event"
  | "poll" | "meeting" | "announcement";

interface ChatMessage {
  id: string;
  sender: string;
  avatar?: string;
  initials: string;
  content: string;
  type: MessageType;
  time: string;
  isMe: boolean;
  metadata?: Record<string, string | string[]>;
  status?: "sending" | "sent" | "delivered";
}

// ── Attachment config ─────────────────────────────────────────────────────────

const attachmentOptions = [
  { icon: FileText,      label: "Request",      gradient: "from-sky-500 to-blue-600",     type: "request"      as const },
  { icon: AlertTriangle, label: "Complaint",    gradient: "from-rose-500 to-red-600",     type: "complaint"    as const },
  { icon: CalendarDays,  label: "Event",        gradient: "from-emerald-500 to-teal-600", type: "event"        as const },
  { icon: BarChart3,     label: "Poll",         gradient: "from-violet-500 to-purple-600",type: "poll"         as const },
  { icon: Users,         label: "Meeting",      gradient: "from-amber-500 to-orange-600", type: "meeting"      as const },
  { icon: Image,         label: "Photo",        gradient: "from-pink-500 to-rose-600",    type: "photo"        as const },
  { icon: Camera,        label: "Camera",       gradient: "from-cyan-500 to-teal-600",    type: "camera"       as const },
  { icon: Megaphone,     label: "Announce",     gradient: "from-yellow-500 to-amber-600", type: "announcement" as const },
];

// ── Avatar color map ──────────────────────────────────────────────────────────

const SENDER_COLORS = [
  "from-violet-500 to-purple-600",
  "from-sky-500 to-blue-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-amber-500 to-orange-500",
  "from-cyan-500 to-sky-600",
];

function senderColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return SENDER_COLORS[Math.abs(h) % SENDER_COLORS.length];
}

// ── Format helper ─────────────────────────────────────────────────────────────

const formatMessage = (msg: any, currentUserEmail: string): ChatMessage => ({
  id: msg.id ?? msg.messageId ?? String(Date.now()),
  sender: msg.senderName ?? msg.sender ?? "Unknown",
  initials: (msg.senderName ?? msg.sender ?? "??").substring(0, 2).toUpperCase(),
  content: msg.content ?? "",
  type: "text",
  time: new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  isMe: msg.senderEmail === currentUserEmail,
  status: "delivered",
});

// ── Date grouping helper ──────────────────────────────────────────────────────

function groupByDate(messages: ChatMessage[]) {
  const groups: { label: string; messages: ChatMessage[] }[] = [];
  let lastLabel = "";
  for (const msg of messages) {
    const label = "Today"; // simplified — extend with actual date logic if needed
    if (label !== lastLabel) { groups.push({ label, messages: [] }); lastLabel = label; }
    groups[groups.length - 1].messages.push(msg);
  }
  return groups;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function CommunityChat() {
  const [messages,        setMessages]        = useState<ChatMessage[]>([]);
  const [inputText,       setInputText]       = useState("");
  const [showAttachments, setShowAttachments] = useState(false);
  const [showCreateForm,  setShowCreateForm]  = useState<string | null>(null);
  const [formData,        setFormData]        = useState<Record<string, string>>({});
  const [community,       setCommunity]       = useState<any>(null);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error,           setError]           = useState("");
  const [connected,       setConnected]       = useState(true);
  const [showScrollBtn,   setShowScrollBtn]   = useState(false);
  const [isTyping,        setIsTyping]        = useState(false); // demo state

  const scrollRef  = useRef<HTMLDivElement>(null);
  const inputRef   = useRef<HTMLInputElement>(null);
  const navigate   = useNavigate();

  const { id }   = useParams<{ id: string }>();
  const { user } = useAuth();
  const currentUserEmail: string = user?.email ?? "";

  // ── Scroll helpers ──────────────────────────────────────────────────────────

  const scrollToBottom = useCallback((smooth = false) => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
    }
  }, []);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 200);
  };

  // ── Load community ──────────────────────────────────────────────────────────

  const loadCommunity = useCallback(async () => {
    if (!id) return;
    try {
      const res = await baseApi.get(`/communities/${id}`);
      setCommunity(res.data?.data ?? res.data);
    } catch (err) {
      console.error("Failed to load community:", err);
    }
  }, [id]);

  // ── Load messages ───────────────────────────────────────────────────────────

  const loadMessages = useCallback(async () => {
    if (!id || !currentUserEmail) return;
    try {
      setLoadingMessages(true);
      const res = await baseApi.get(`/chat/${id}/messages`);
      const raw: any[] = Array.isArray(res.data) ? res.data : (res.data?.data ?? []);
      setMessages(raw.map((m) => formatMessage(m, currentUserEmail)));
      setTimeout(() => scrollToBottom(), 100);
    } catch (err: any) {
      setError("Failed to load messages");
    } finally {
      setLoadingMessages(false);
    }
  }, [id, currentUserEmail, scrollToBottom]);

  // ── WebSocket ───────────────────────────────────────────────────────────────

  const connectChat = useCallback(() => {
    if (!id || !currentUserEmail) return;
    connectWebSocket(id, (incomingMsg) => {
      const formatted = formatMessage(incomingMsg, currentUserEmail);
      setMessages((prev) => {
        if (prev.some((m) => m.id === formatted.id)) return prev;
        return [...prev, formatted];
      });
      setTimeout(() => scrollToBottom(true), 100);
    });
    setConnected(true);
  }, [id, currentUserEmail, scrollToBottom]);

  useEffect(() => {
    if (!id || !currentUserEmail) return;
    loadCommunity();
    loadMessages();
    connectChat();
    return () => { disconnectWebSocket(); };
  }, [id, currentUserEmail]); // eslint-disable-line

  useEffect(() => { scrollToBottom(); }, [messages]);

  // ── Send message ────────────────────────────────────────────────────────────

  const sendMessage = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    setInputText("");
    inputRef.current?.focus();
    const sent = sendWebSocketMessage(id!, trimmed);
    if (!sent) {
      setInputText(trimmed);
      setError("Not connected. Please try again.");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") sendMessage();
  };

  // ── Attachment helpers ──────────────────────────────────────────────────────

  const handleAttachmentClick = (type: string) => {
    setShowAttachments(false);
    if (type === "photo" || type === "camera") return;
    setShowCreateForm(type);
    setFormData({});
  };

  const submitForm = () => {
    if (!showCreateForm) return;
    const typeMap: Record<string, MessageType> = {
      request: "text", complaint: "complaint", event: "event",
      poll: "poll", meeting: "meeting", announcement: "announcement",
    };
    setMessages((prev) => [...prev, {
      id: Date.now().toString(),
      sender: "You",
      initials: currentUserEmail.substring(0, 2).toUpperCase(),
      content: formData.description || "",
      type: typeMap[showCreateForm] || "text",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isMe: true,
      metadata: { ...formData },
      status: "sent",
    }]);
    setShowCreateForm(null);
    setFormData({});
    setTimeout(() => scrollToBottom(true), 100);
  };

  // ── Derived ─────────────────────────────────────────────────────────────────

  const communityName = community?.name ?? "Community";
  const memberCount   = community?.memberCount ?? 0;
  const grouped       = groupByDate(messages);

  const forms: Record<string, { title: string; accent: string; fields: { key: string; label: string; placeholder: string; multiline?: boolean }[] }> = {
    announcement: {
      title: "New Announcement",
      accent: "from-yellow-500 to-amber-600",
      fields: [
        { key: "title",       label: "Title",   placeholder: "What's the headline?" },
        { key: "description", label: "Message", placeholder: "Details…", multiline: true },
      ],
    },
    event: {
      title: "Create Event",
      accent: "from-emerald-500 to-teal-600",
      fields: [
        { key: "title",       label: "Event Name", placeholder: "e.g. Annual Street Meet" },
        { key: "date",        label: "Date & Time", placeholder: "e.g. Sun 15 June, 6 PM" },
        { key: "description", label: "Details",     placeholder: "Tell people what to expect…", multiline: true },
      ],
    },
    complaint: {
      title: "File Complaint",
      accent: "from-rose-500 to-red-600",
      fields: [
        { key: "title",       label: "Subject",     placeholder: "Brief subject" },
        { key: "description", label: "Description", placeholder: "Describe the issue…", multiline: true },
      ],
    },
    poll: {
      title: "Create Poll",
      accent: "from-violet-500 to-purple-600",
      fields: [
        { key: "title",   label: "Question",  placeholder: "Ask the community something…" },
        { key: "option1", label: "Option A",  placeholder: "First option" },
        { key: "option2", label: "Option B",  placeholder: "Second option" },
      ],
    },
    meeting: {
      title: "Schedule Meeting",
      accent: "from-amber-500 to-orange-600",
      fields: [
        { key: "title",       label: "Agenda",      placeholder: "What's being discussed?" },
        { key: "date",        label: "When",         placeholder: "Date & time" },
        { key: "description", label: "Notes",        placeholder: "Any prep notes…", multiline: true },
      ],
    },
  };

  const activeForm = showCreateForm ? forms[showCreateForm] : null;

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <div className="relative flex items-center gap-3 px-4 py-3 border-b bg-card/80 backdrop-blur-xl z-10">
        {/* subtle gradient strip at top */}
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <Button
          variant="ghost"
          size="icon"
          className="rounded-xl hover:bg-muted/80 shrink-0"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="relative shrink-0">
          <Avatar className="h-10 w-10 ring-2 ring-primary/20">
            <AvatarFallback className={`bg-gradient-to-br ${senderColor(communityName)} text-white font-bold text-sm`}>
              {communityName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {/* online dot */}
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 border-2 border-card" />
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-sm truncate leading-tight">{communityName}</h2>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground">{memberCount} members</span>
            {isTyping && (
              <motion.span
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                className="text-[10px] text-primary"
              >
                · someone is typing…
              </motion.span>
            )}
          </div>
        </div>

        <div className="flex gap-0.5 shrink-0">
          {[
            { Icon: Video,       label: "video"  },
            { Icon: Phone,       label: "call"   },
            { Icon: Search,      label: "search" },
            { Icon: MoreVertical,label: "more"   },
          ].map(({ Icon, label }) => (
            <Button
              key={label}
              variant="ghost"
              size="icon"
              aria-label={label}
              className="h-9 w-9 rounded-xl hover:bg-muted/80"
            >
              <Icon className="h-4 w-4 text-muted-foreground" />
            </Button>
          ))}
        </div>
      </div>

      {/* ── CONNECTION BANNER ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {(!connected || error) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between bg-destructive/10 text-destructive text-xs px-4 py-1.5 border-b border-destructive/20">
              <div className="flex items-center gap-1.5">
                <WifiOff className="h-3 w-3" />
                <span>{error || "Reconnecting…"}</span>
              </div>
              <button onClick={() => setError("")} className="opacity-60 hover:opacity-100">
                <X className="h-3 w-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── MESSAGES ───────────────────────────────────────────────────────── */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scroll-smooth"
        style={{ scrollbarWidth: "thin" }}
      >

        {loadingMessages && (
          <div className="flex justify-center py-8">
            <div className="flex gap-1.5 items-center text-muted-foreground text-xs">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-primary/60 block"
                  animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                />
              ))}
            </div>
          </div>
        )}

        {!loadingMessages && messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-16 gap-3"
          >
            <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${senderColor(communityName)} flex items-center justify-center text-white font-bold text-xl shadow-lg`}>
              {communityName.substring(0, 2).toUpperCase()}
            </div>
            <p className="font-semibold text-sm">{communityName}</p>
            <p className="text-xs text-muted-foreground">Be the first to say something 👋</p>
          </motion.div>
        )}

        {grouped.map((group, gi) => (
          <div key={gi}>
            {/* Date divider */}
            <div className="flex items-center gap-3 py-3">
              <div className="flex-1 h-px bg-border/50" />
              <span className="text-[10px] text-muted-foreground font-medium px-2 py-0.5 rounded-full bg-muted/50">
                {group.label}
              </span>
              <div className="flex-1 h-px bg-border/50" />
            </div>

            {group.messages.map((msg, idx) => {
              const prevMsg  = group.messages[idx - 1];
              const isChained = prevMsg && prevMsg.sender === msg.sender && prevMsg.isMe === msg.isMe;
              const showAvatar = !msg.isMe && !isChained;
              const color = senderColor(msg.sender);

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className={`flex items-end gap-2 ${msg.isMe ? "justify-end" : "justify-start"} ${isChained ? "mt-0.5" : "mt-3"}`}
                >

                  {/* Left avatar (others) */}
                  {!msg.isMe && (
                    <div className="w-8 shrink-0 self-end">
                      {showAvatar ? (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className={`bg-gradient-to-br ${color} text-white text-xs font-bold`}>
                            {msg.initials}
                          </AvatarFallback>
                        </Avatar>
                      ) : null}
                    </div>
                  )}

                  <div className={`flex flex-col gap-0.5 max-w-[72%] ${msg.isMe ? "items-end" : "items-start"}`}>
                    {/* Sender name for first in chain */}
                    {!msg.isMe && showAvatar && (
                      <span className={`text-[11px] font-semibold ml-1`} style={{ color: `hsl(${Math.abs(msg.sender.charCodeAt(0) * 40) % 360}, 65%, 55%)` }}>
                        {msg.sender}
                      </span>
                    )}

                    {/* Bubble */}
                    <div
                      className={`group relative px-3.5 py-2 ${
                        msg.isMe
                          ? "bg-primary text-primary-foreground rounded-2xl rounded-br-sm"
                          : "bg-card border border-border/60 text-foreground rounded-2xl rounded-bl-sm"
                      } shadow-sm`}
                    >
                      {/* Special message types */}
                      {msg.type === "announcement" && (
                        <div className="flex items-center gap-1.5 mb-1.5 pb-1.5 border-b border-yellow-500/30">
                          <div className="h-5 w-5 rounded-full bg-yellow-500/20 flex items-center justify-center">
                            <Megaphone className="h-3 w-3 text-yellow-600" />
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wide text-yellow-600">
                            Announcement
                          </span>
                        </div>
                      )}

                      {msg.type === "event" && (
                        <div className="flex items-center gap-1.5 mb-1.5 pb-1.5 border-b border-emerald-500/30">
                          <div className="h-5 w-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                            <CalendarDays className="h-3 w-3 text-emerald-600" />
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-600">
                            Event
                          </span>
                        </div>
                      )}

                      {msg.metadata?.title && (
                        <p className="text-xs font-semibold mb-1">{msg.metadata.title as string}</p>
                      )}

                      <p className="text-sm leading-relaxed">{msg.content}</p>

                      {/* Time + status */}
                      <div className={`flex items-center gap-1 mt-1 ${msg.isMe ? "justify-end" : "justify-start"}`}>
                        <span className="text-[10px] opacity-50">{msg.time}</span>
                        {msg.isMe && (
                          <CheckCheck className={`h-3 w-3 ${msg.status === "delivered" ? "text-sky-400" : "opacity-40"}`} />
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      {/* ── SCROLL TO BOTTOM ───────────────────────────────────────────────── */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 10 }}
            onClick={() => scrollToBottom(true)}
            className="absolute bottom-24 right-4 z-20 h-9 w-9 rounded-full bg-card border border-border shadow-lg flex items-center justify-center hover:bg-muted transition-colors"
          >
            <ChevronDown className="h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── ATTACHMENT GRID ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showAttachments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-card/95 backdrop-blur-xl border-t"
          >
            <div className="grid grid-cols-4 gap-y-4 gap-x-2 px-4 py-5">
              {attachmentOptions.map((opt, i) => (
                <motion.button
                  key={opt.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => handleAttachmentClick(opt.type)}
                  className="flex flex-col items-center gap-2 group"
                >
                  <div className={`h-13 w-13 h-12 w-12 rounded-2xl bg-gradient-to-br ${opt.gradient} flex items-center justify-center shadow-md group-hover:scale-105 group-active:scale-95 transition-transform`}>
                    <opt.icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-[10px] text-muted-foreground font-medium">{opt.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CREATE FORM SHEET ──────────────────────────────────────────────── */}
      <AnimatePresence>
        {showCreateForm && activeForm && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateForm(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm z-30"
            />

            {/* Sheet */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
              className="absolute bottom-0 left-0 right-0 bg-card rounded-t-3xl z-40 shadow-2xl overflow-hidden"
            >
              {/* Accent bar */}
              <div className={`h-1 w-full bg-gradient-to-r ${activeForm.accent}`} />

              {/* Handle */}
              <div className="flex justify-center pt-2 pb-1">
                <div className="h-1 w-10 rounded-full bg-border" />
              </div>

              <div className="px-5 pb-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-base">{activeForm.title}</h3>
                  <button
                    onClick={() => setShowCreateForm(null)}
                    className="h-8 w-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  {activeForm.fields.map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                        {field.label}
                      </label>
                      {field.multiline ? (
                        <textarea
                          className="w-full rounded-xl border border-input bg-muted/40 px-3 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-muted-foreground"
                          rows={3}
                          placeholder={field.placeholder}
                          value={formData[field.key] ?? ""}
                          onChange={(e) => setFormData((p) => ({ ...p, [field.key]: e.target.value }))}
                        />
                      ) : (
                        <Input
                          className="rounded-xl bg-muted/40 border-input focus-visible:ring-primary/30"
                          placeholder={field.placeholder}
                          value={formData[field.key] ?? ""}
                          onChange={(e) => setFormData((p) => ({ ...p, [field.key]: e.target.value }))}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={submitForm}
                  className={`mt-5 w-full py-3 rounded-2xl bg-gradient-to-r ${activeForm.accent} text-white font-semibold text-sm shadow-md hover:opacity-90 transition-opacity`}
                >
                  Send to Community
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── INPUT BAR ──────────────────────────────────────────────────────── */}
      <div className="flex items-end gap-2 px-3 py-2.5 bg-card/90 backdrop-blur-xl border-t">

        {/* Attach toggle */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => { setShowAttachments((v) => !v); setShowCreateForm(null); }}
          className={`h-10 w-10 rounded-2xl flex items-center justify-center transition-colors shrink-0 ${
            showAttachments ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          <motion.div animate={{ rotate: showAttachments ? 45 : 0 }} transition={{ type: "spring", stiffness: 400, damping: 20 }}>
            <Plus className="h-5 w-5" />
          </motion.div>
        </motion.button>

        {/* Input */}
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message the community…"
            className="w-full h-10 bg-muted/60 rounded-2xl px-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 placeholder:text-muted-foreground transition-all"
          />
          <button className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
            <Smile className="h-4 w-4" />
          </button>
        </div>

        {/* Send / Mic */}
        <AnimatePresence mode="wait">
          {inputText.trim() ? (
            <motion.button
              key="send"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 20 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              whileTap={{ scale: 0.88 }}
              onClick={sendMessage}
              className="h-10 w-10 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md shrink-0"
            >
              <Send className="h-4 w-4" />
            </motion.button>
          ) : (
            <motion.button
              key="mic"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className="h-10 w-10 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground hover:bg-muted/80 transition-colors shrink-0"
            >
              <Mic className="h-4 w-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}