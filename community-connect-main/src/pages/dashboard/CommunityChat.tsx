import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Send,
  Plus,
  Image,
  Camera,
  FileText,
  AlertTriangle,
  CalendarDays,
  BarChart3,
  Users,
  Smile,
  Mic,
  ArrowLeft,
  MoreVertical,
  Phone,
  Video,
  Search,
  X,
  MapPin,
  Megaphone,
} from "lucide-react";

type MessageType = "text" | "image" | "complaint" | "event" | "poll" | "meeting" | "announcement";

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
}

const initialMessages: ChatMessage[] = [
  {
    id: "1",
    sender: "Rahul Sharma",
    initials: "RS",
    content: "Good morning everyone! Has anyone noticed the water pressure issue today?",
    type: "text",
    time: "9:15 AM",
    isMe: false,
  },
  {
    id: "2",
    sender: "You",
    initials: "YO",
    content: "Yes, same issue at Block B. Should we raise a complaint?",
    type: "text",
    time: "9:18 AM",
    isMe: true,
  },
  {
    id: "3",
    sender: "Priya Patel",
    initials: "PP",
    content: "I've raised a complaint regarding the water supply issue. Please upvote if you're affected.",
    type: "complaint",
    time: "9:22 AM",
    isMe: false,
    metadata: {
      title: "Low Water Pressure - Block A & B",
      status: "Open",
      priority: "High",
    },
  },
  {
    id: "4",
    sender: "Admin",
    initials: "AD",
    content: "",
    type: "event",
    time: "10:00 AM",
    isMe: false,
    metadata: {
      title: "Community Clean-Up Drive",
      date: "Sunday, April 20",
      location: "Main Garden Area",
      time: "7:00 AM - 10:00 AM",
    },
  },
  {
    id: "5",
    sender: "Amit Kumar",
    initials: "AK",
    content: "",
    type: "poll",
    time: "10:30 AM",
    isMe: false,
    metadata: {
      question: "Should we install CCTV cameras at parking?",
      options: JSON.stringify(["Yes, definitely", "No, not needed", "Need more info"]),
      votes: "42",
    },
  },
  {
    id: "6",
    sender: "Sneha Reddy",
    initials: "SR",
    content: "Great initiative! I'll bring my gardening tools 🌿",
    type: "text",
    time: "10:45 AM",
    isMe: false,
  },
  {
    id: "7",
    sender: "You",
    initials: "YO",
    content: "Count me in for the clean-up drive! 💪",
    type: "text",
    time: "11:00 AM",
    isMe: true,
  },
  {
    id: "8",
    sender: "Admin",
    initials: "AD",
    content: "",
    type: "meeting",
    time: "11:15 AM",
    isMe: false,
    metadata: {
      title: "Monthly Society Meeting",
      date: "April 25, 2026",
      time: "6:00 PM",
      agenda: "Budget review, Security upgrades, Festival planning",
    },
  },
];

const attachmentOptions = [
  { icon: FileText, label: "Request", color: "bg-blue-500", type: "request" as const },
  { icon: AlertTriangle, label: "Complaint", color: "bg-red-500", type: "complaint" as const },
  { icon: CalendarDays, label: "Event", color: "bg-green-500", type: "event" as const },
  { icon: BarChart3, label: "Poll", color: "bg-purple-500", type: "poll" as const },
  { icon: Users, label: "Meeting", color: "bg-orange-500", type: "meeting" as const },
  { icon: Image, label: "Photo", color: "bg-pink-500", type: "photo" as const },
  { icon: Camera, label: "Camera", color: "bg-teal-500", type: "camera" as const },
  { icon: Megaphone, label: "Announce", color: "bg-yellow-500", type: "announcement" as const },
];

export default function CommunityChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [inputText, setInputText] = useState("");
  const [showAttachments, setShowAttachments] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = () => {
    if (!inputText.trim()) return;
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "You",
      initials: "YO",
      content: inputText,
      type: "text",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isMe: true,
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    inputRef.current?.focus();
  };

  const handleAttachmentClick = (type: string) => {
    setShowAttachments(false);
    if (type === "photo" || type === "camera") {
      const newMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: "You",
        initials: "YO",
        content: "📷 Photo shared",
        type: "image",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isMe: true,
      };
      setMessages((prev) => [...prev, newMsg]);
    } else {
      setShowCreateForm(type);
      setFormData({});
    }
  };

  const submitForm = () => {
    if (!showCreateForm) return;
    const typeMap: Record<string, MessageType> = {
      request: "text",
      complaint: "complaint",
      event: "event",
      poll: "poll",
      meeting: "meeting",
      announcement: "announcement",
    };
    const msgType = typeMap[showCreateForm] || "text";

    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: "You",
      initials: "YO",
      content: formData.description || "",
      type: msgType,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isMe: true,
      metadata: { ...formData },
    };
    setMessages((prev) => [...prev, newMsg]);
    setShowCreateForm(null);
    setFormData({});
  };

  const renderSpecialMessage = (msg: ChatMessage) => {
    const meta = msg.metadata || {};

    if (msg.type === "complaint") {
      return (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 mt-1">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <span className="font-semibold text-sm">Complaint</span>
          </div>
          <p className="font-medium text-sm">{meta.title || msg.content}</p>
          {meta.status && (
            <div className="flex gap-2 mt-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">{meta.status}</span>
              {meta.priority && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning">{meta.priority}</span>
              )}
            </div>
          )}
          {msg.content && <p className="text-xs text-muted-foreground mt-1">{msg.content}</p>}
        </div>
      );
    }

    if (msg.type === "event") {
      return (
        <div className="rounded-lg border border-green-500/30 bg-green-500/5 p-3 mt-1">
          <div className="flex items-center gap-2 mb-1">
            <CalendarDays className="h-4 w-4 text-green-600 dark:text-green-400" />
            <span className="font-semibold text-sm">Event</span>
          </div>
          <p className="font-medium text-sm">{meta.title}</p>
          <div className="space-y-1 mt-2 text-xs text-muted-foreground">
            <p>📅 {meta.date}</p>
            <p>🕐 {meta.time}</p>
            {meta.location && <p>📍 {meta.location}</p>}
          </div>
          <Button size="sm" variant="outline" className="mt-2 h-7 text-xs border-green-500/30 text-green-600 dark:text-green-400">
            RSVP
          </Button>
        </div>
      );
    }

    if (msg.type === "poll") {
      let options: string[] = [];
      if (meta.options) {
        try {
          options = JSON.parse(meta.options as string);
        } catch {
          options = (meta.options as string).split(",").map((s) => s.trim()).filter(Boolean);
        }
      }
      return (
        <div className="rounded-lg border border-purple-500/30 bg-purple-500/5 p-3 mt-1">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            <span className="font-semibold text-sm">Poll</span>
          </div>
          <p className="font-medium text-sm">{meta.question}</p>
          <div className="space-y-1.5 mt-2">
            {(options as string[]).map((opt: string, i: number) => (
              <button
                key={i}
                className="w-full text-left text-xs px-3 py-2 rounded-md border border-purple-500/20 hover:bg-purple-500/10 transition-colors"
              >
                {opt}
              </button>
            ))}
          </div>
          {meta.votes && <p className="text-xs text-muted-foreground mt-2">{meta.votes} votes</p>}
        </div>
      );
    }

    if (msg.type === "meeting") {
      return (
        <div className="rounded-lg border border-orange-500/30 bg-orange-500/5 p-3 mt-1">
          <div className="flex items-center gap-2 mb-1">
            <Users className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <span className="font-semibold text-sm">Meeting</span>
          </div>
          <p className="font-medium text-sm">{meta.title}</p>
          <div className="space-y-1 mt-2 text-xs text-muted-foreground">
            <p>📅 {meta.date}</p>
            <p>🕐 {meta.time}</p>
            {meta.agenda && <p>📋 {meta.agenda}</p>}
          </div>
          <Button size="sm" variant="outline" className="mt-2 h-7 text-xs border-orange-500/30 text-orange-600 dark:text-orange-400">
            Join Meeting
          </Button>
        </div>
      );
    }

    if (msg.type === "announcement") {
      return (
        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-3 mt-1">
          <div className="flex items-center gap-2 mb-1">
            <Megaphone className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
            <span className="font-semibold text-sm">Announcement</span>
          </div>
          <p className="font-medium text-sm">{meta.title}</p>
          {msg.content && <p className="text-xs text-muted-foreground mt-1">{msg.content}</p>}
        </div>
      );
    }

    return null;
  };

  const renderCreateForm = () => {
    if (!showCreateForm) return null;

    const forms: Record<string, { title: string; fields: { key: string; label: string; placeholder: string }[] }> = {
      request: {
        title: "Create Request",
        fields: [
          { key: "title", label: "Title", placeholder: "What do you need?" },
          { key: "description", label: "Description", placeholder: "Describe your request..." },
        ],
      },
      complaint: {
        title: "Report Complaint",
        fields: [
          { key: "title", label: "Issue", placeholder: "Brief title of the issue" },
          { key: "priority", label: "Priority", placeholder: "Low / Medium / High" },
          { key: "description", label: "Details", placeholder: "Describe the problem..." },
        ],
      },
      event: {
        title: "Create Event",
        fields: [
          { key: "title", label: "Event Name", placeholder: "Name of the event" },
          { key: "date", label: "Date", placeholder: "e.g. April 20, 2026" },
          { key: "time", label: "Time", placeholder: "e.g. 7:00 AM" },
          { key: "location", label: "Location", placeholder: "Where is the event?" },
        ],
      },
      poll: {
        title: "Create Poll",
        fields: [
          { key: "question", label: "Question", placeholder: "What do you want to ask?" },
          { key: "options", label: "Options (comma separated)", placeholder: "Yes, No, Maybe" },
        ],
      },
      meeting: {
        title: "Schedule Meeting",
        fields: [
          { key: "title", label: "Meeting Title", placeholder: "What's the meeting about?" },
          { key: "date", label: "Date", placeholder: "e.g. April 25, 2026" },
          { key: "time", label: "Time", placeholder: "e.g. 6:00 PM" },
          { key: "agenda", label: "Agenda", placeholder: "Topics to discuss..." },
        ],
      },
      announcement: {
        title: "Make Announcement",
        fields: [
          { key: "title", label: "Title", placeholder: "Announcement title" },
          { key: "description", label: "Message", placeholder: "Write your announcement..." },
        ],
      },
    };

    const form = forms[showCreateForm];
    if (!form) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="absolute bottom-0 left-0 right-0 bg-card border-t rounded-t-2xl p-4 shadow-xl z-20"
      >
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">{form.title}</h3>
          <button onClick={() => setShowCreateForm(null)} className="p-1 rounded-full hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-2.5 max-h-[40vh] overflow-y-auto">
          {form.fields.map((field) => (
            <div key={field.key}>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{field.label}</label>
              <Input
                placeholder={field.placeholder}
                value={formData[field.key] || ""}
                onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                className="h-9 text-sm"
              />
            </div>
          ))}
        </div>
        <Button onClick={submitForm} className="w-full mt-3 h-9" size="sm">
          <Send className="h-3.5 w-3.5 mr-2" />
          Send to Community
        </Button>
      </motion.div>
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] -m-4 sm:-m-6 lg:-m-8 bg-background">
      {/* Chat Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-card border-b">
        <Button variant="ghost" size="icon" className="h-8 w-8 lg:hidden">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Avatar className="h-10 w-10">
          <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">SC</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-sm truncate">Sunshine Colony</h2>
          <p className="text-xs text-muted-foreground">245 members • 18 online</p>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Video className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Phone className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Search className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Chat Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-4 space-y-3" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}>
        {/* Date separator */}
        <div className="flex justify-center">
          <span className="text-xs bg-muted/80 text-muted-foreground px-3 py-1 rounded-full">Today</span>
        </div>

        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.isMe ? "justify-end" : "justify-start"}`}
          >
            <div className={`flex gap-2 max-w-[85%] sm:max-w-[70%] ${msg.isMe ? "flex-row-reverse" : ""}`}>
              {!msg.isMe && (
                <Avatar className="h-7 w-7 mt-1 shrink-0">
                  <AvatarFallback className="text-[10px] bg-primary/10 text-primary">{msg.initials}</AvatarFallback>
                </Avatar>
              )}
              <div
                className={`rounded-2xl px-3 py-2 ${
                  msg.isMe
                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                    : "bg-card border rounded-tl-sm"
                }`}
              >
                {!msg.isMe && <p className="text-xs font-semibold text-primary mb-0.5">{msg.sender}</p>}
                {msg.type === "text" && <p className="text-sm leading-relaxed">{msg.content}</p>}
                {msg.type === "image" && (
                  <div className="rounded-lg bg-muted/20 p-4 flex items-center justify-center">
                    <Image className="h-8 w-8 opacity-50" />
                  </div>
                )}
                {msg.type !== "text" && msg.type !== "image" && renderSpecialMessage(msg)}
                <p className={`text-[10px] mt-1 text-right ${msg.isMe ? "text-primary-foreground/60" : "text-muted-foreground"}`}>
                  {msg.time}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Attachment Options */}
      <AnimatePresence>
        {showAttachments && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="px-4 py-3 bg-card border-t"
          >
            <div className="grid grid-cols-4 gap-3 max-w-sm mx-auto">
              {attachmentOptions.map((opt) => (
                <motion.button
                  key={opt.label}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleAttachmentClick(opt.type)}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className={`h-12 w-12 rounded-full ${opt.color} flex items-center justify-center shadow-md`}>
                    <opt.icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-[10px] text-muted-foreground font-medium">{opt.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Form Overlay */}
      <AnimatePresence>{renderCreateForm()}</AnimatePresence>

      {/* Input Bar */}
      <div className="flex items-center gap-2 px-3 py-2.5 bg-card border-t">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 shrink-0"
          onClick={() => {
            setShowAttachments(!showAttachments);
            setShowCreateForm(null);
          }}
        >
          <Plus className={`h-5 w-5 transition-transform ${showAttachments ? "rotate-45" : ""}`} />
        </Button>
        <div className="flex-1 relative">
          <Input
            ref={inputRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
            className="pr-10 rounded-full h-10 bg-muted/50 border-0"
          />
          <button className="absolute right-3 top-1/2 -translate-y-1/2">
            <Smile className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
        {inputText.trim() ? (
          <Button onClick={sendMessage} size="icon" className="h-10 w-10 rounded-full shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full shrink-0">
            <Mic className="h-5 w-5" />
          </Button>
        )}
      </div>
    </div>
  );
}
