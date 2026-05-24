import { useEffect, useState, useContext } from "react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  Users,
  MapPin,
  ChevronRight,
  Crown,
  UserPlus,
  Building2,
  ArrowLeft,
  MoreVertical,
  Pencil,
  Trash2,
  AlertTriangle,
  LogOut,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  fetchCommunities,
  createCommunity,
  updateCommunity,
  deleteCommunity,
  joinCommunity,
  leaveCommunity,
  fetchDiscoverCommunities,
} from "@/api/community";
import { AuthContext } from "@/context/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Address {
  state?: string;
  district?: string;
  city?: string;
  wardNumber?: string;
  colonyName?: string;
}

interface Community {
  id: string;
  name: string;
  description?: string;
  type: string;
  ownerId: string;
  memberCount: number;
  imageUrl?: string;
  createdAt?: string;
  updatedAt?: string;
  address?: Address;
}

type ModalView = "menu" | "create" | "join" | "edit" | "confirmDelete" | "confirmLeave";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

const AVATAR_COLORS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-violet-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-orange-500",
  "bg-teal-500",
  "bg-pink-500",
  "bg-indigo-500",
];

function getColor(name: string | null | undefined): string {
  if (!name) return AVATAR_COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// ─── Empty form state ─────────────────────────────────────────────────────────

const emptyForm = {
  name: "",
  type: "",
  description: "",
  imageUrl: "",
  state: "",
  district: "",
  city: "",
  ward: "",
  colony: "",
  password: "",
};

// ─── PasswordInput helper ─────────────────────────────────────────────────────

function PasswordInput({
  value,
  onChange,
  placeholder = "Password",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        type={show ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pr-10"
      />
      <button
        type="button"
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        onClick={() => setShow((s) => !s)}
        tabIndex={-1}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

// ─── CommunityForm ────────────────────────────────────────────────────────────

interface CommunityFormProps {
  form: typeof emptyForm;
  setForm: React.Dispatch<React.SetStateAction<typeof emptyForm>>;
  isEdit?: boolean;
}

function CommunityForm({ form, setForm, isEdit = false }: CommunityFormProps) {
  return (
    <div className="flex-1 overflow-y-auto py-4 space-y-5">
      {/* Name */}
      <div className="space-y-2">
        <Label>Community Name *</Label>
        <Input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="e.g. Sunshine Colony"
        />
      </div>

      {/* Type */}
      <div className="space-y-2">
        <Label>Type</Label>
        <select
          value={form.type}
          onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Select Type</option>
          <option value="PERSONAL">PERSONAL</option>
          <option value="COLONY">COLONY</option>
          <option value="WARD">WARD</option>
          <option value="EDUCATION">EDUCATION</option>
          <option value="MUNICIPALITY">MUNICIPALITY</option>
        </select>
      </div>

      {/* Address */}
      <div className="space-y-3">
        <Label className="font-semibold">Address</Label>
        <div className="grid grid-cols-2 gap-3">
          <Input
            value={form.state}
            onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
            placeholder="State"
          />
          <Input
            value={form.district}
            onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
            placeholder="District"
          />
          <Input
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            placeholder="City"
          />
          <Input
            value={form.ward}
            onChange={(e) => setForm((f) => ({ ...f, ward: e.target.value }))}
            placeholder="Ward No."
          />
        </div>
        <Input
          value={form.colony}
          onChange={(e) => setForm((f) => ({ ...f, colony: e.target.value }))}
          placeholder="Colony Name"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Describe your community..."
          className="resize-none"
          rows={3}
        />
      </div>

      {/* Password — only shown when creating */}
      {!isEdit && (
        <div className="space-y-2">
          <Label className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" />
            Join Password *
          </Label>
          <PasswordInput
            value={form.password}
            onChange={(v) => setForm((f) => ({ ...f, password: v }))}
            placeholder="Members will need this to join"
          />
          <p className="text-xs text-muted-foreground">
            Members must enter this password to join your community.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MyCommunities() {
  const { user } = useContext(AuthContext);

  const [search, setSearch] = useState("");
  const [joinSearch, setJoinSearch] = useState("");
  const [myCommunities, setMyCommunities] = useState<Community[]>([]);
  const [discoverCommunities, setDiscoverCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(false);

  // Per-community join passwords in discover modal
  const [joinPasswords, setJoinPasswords] = useState<Record<string, string>>({});

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState<ModalView>("menu");
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);

  // Shared form state (create + edit)
  const [form, setForm] = useState(emptyForm);

  // ── Data fetching ─────────────────────────────────────────────────────────

  const loadCommunities = async () => {
    try {
      const data = await fetchCommunities();
      setMyCommunities(data);
    } catch (err) {
      console.error("Error fetching communities:", err);
    }
  };

  const loadDiscoverCommunities = async () => {
    try {
      const res = await fetchDiscoverCommunities();
      console.log("[discover] raw response:", res);

      // Backend returns ApiResponse { success, message, data: Community[] }
      // axios unwraps HTTP body, so res IS the ApiResponse object
      let list: Community[] = [];
      if (Array.isArray(res)) {
        list = res;
      } else if (Array.isArray(res?.data)) {
        list = res.data;
      } else {
        console.warn("[discover] unexpected data shape:", res);
      }

      console.log("[discover] parsed list:", list);
      setDiscoverCommunities(list);
    } catch (err) {
      console.error("Error loading discover communities:", err);
    }
  };

  useEffect(() => {
    loadCommunities();
    loadDiscoverCommunities();
  }, []);

  // ── Modal helpers ─────────────────────────────────────────────────────────

  const openModal = (view: ModalView, community?: Community) => {
    setModalView(view);
    if (community) {
      setSelectedCommunity(community);
      if (view === "edit") {
        setForm({
          name: community.name,
          type: community.type,
          description: community.description ?? "",
          imageUrl: community.imageUrl ?? "",
          state: community.address?.state ?? "",
          district: community.address?.district ?? "",
          city: community.address?.city ?? "",
          ward: community.address?.wardNumber ?? "",
          colony: community.address?.colonyName ?? "",
          password: "",
        });
      }
    } else {
      setSelectedCommunity(null);
      setForm(emptyForm);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setTimeout(() => {
      setModalView("menu");
      setSelectedCommunity(null);
      setForm(emptyForm);
    }, 200);
  };

  const buildPayload = () => ({
    name: form.name,
    type: form.type || "PERSONAL",
    description: form.description,
    imageUrl: form.imageUrl || "",
    password: form.password,
    address: {
      state: form.state,
      district: form.district,
      city: form.city,
      wardNumber: form.ward,
      colonyName: form.colony,
    },
  });

  // ── CRUD handlers ─────────────────────────────────────────────────────────

  const handleCreate = async () => {
    if (!form.name.trim() || !form.password.trim()) return;
    setLoading(true);
    try {
      await createCommunity(buildPayload());
      await loadCommunities();
      closeModal();
    } catch (e) {
      console.error("Error creating community:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async () => {
    if (!selectedCommunity || !form.name.trim()) return;
    setLoading(true);
    try {
      await updateCommunity(selectedCommunity.id, buildPayload());
      await loadCommunities();
      closeModal();
    } catch (e) {
      console.error("Error updating community:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCommunity) return;
    setLoading(true);
    try {
      await deleteCommunity(selectedCommunity.id);
      setMyCommunities((prev) => prev.filter((c) => c.id !== selectedCommunity.id));
      closeModal();
    } catch (e) {
      console.error("Error deleting community:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!selectedCommunity) return;
    setLoading(true);
    try {
      await leaveCommunity(selectedCommunity.id);
      setMyCommunities((prev) => prev.filter((c) => c.id !== selectedCommunity.id));
      closeModal();
    } catch (e) {
      console.error("Error leaving community:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinCommunity = async (communityId: string) => {
    const password = joinPasswords[communityId] ?? "";
    if (!password.trim()) return;
    setLoading(true);
    try {
      await joinCommunity({ communityId, password });
      // Clear password field for that community
      setJoinPasswords((prev) => {
        const next = { ...prev };
        delete next[communityId];
        return next;
      });
      await loadCommunities();
      await loadDiscoverCommunities();
    } catch (err) {
      console.error("Error joining community:", err);
    } finally {
      setLoading(false);
    }
  };

  // ── Filtered lists ────────────────────────────────────────────────────────

  const filtered = myCommunities.filter((c) =>
    (c.name ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const joinedIds = new Set(myCommunities.map((c) => String(c.id)));

  // Backend /discover already excludes joined communities server-side.
  // We still do a client-side safety check, but skip the joinedIds subtraction
  // to avoid hiding results when IDs differ due to type mismatch (string vs number).
  const filteredDiscover = discoverCommunities
    .filter((c) => c != null && c.id != null && c.name != null)
    .filter((c) => !joinedIds.has(String(c.id)))
    .filter((c) => (c.name ?? "").toLowerCase().includes(joinSearch.toLowerCase()));

  // ── Render ────────────────────────────────────────────────────────────────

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
            {filtered.map((community, i) => {
              const isOwner = user?.id === community.ownerId;
              const initials = getInitials(community.name);
              const color = getColor(community.name);

              return (
                <motion.div
                  key={community.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.03 }}
                  className="relative group"
                >
                  <Link
                    to={`/community/${community.id}`}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-muted/60 transition-colors cursor-pointer"
                  >
                    {/* Avatar */}
                    <div className="relative shrink-0">
                      <Avatar className="h-12 w-12">
                        {community.imageUrl ? (
                          <AvatarImage src={community.imageUrl} alt={community.name} />
                        ) : null}
                        <AvatarFallback className={`${color} text-white font-semibold text-sm`}>
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      {isOwner && (
                        <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-amber-400 flex items-center justify-center border-2 border-background">
                          <Crown className="h-2.5 w-2.5 text-amber-900" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm truncate">{community.name}</h3>
                        {isOwner && (
                          <Badge
                            variant="outline"
                            className="text-[10px] px-1.5 py-0 h-4 text-amber-600 border-amber-400 shrink-0"
                          >
                            Admin
                          </Badge>
                        )}
                      </div>
                      {community.description && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {community.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {community.address?.city && (
                          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                            <MapPin className="h-2.5 w-2.5" />
                            {community.address.city}
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                          <Users className="h-2.5 w-2.5" />
                          {community.memberCount}
                        </span>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                          {community.type}
                        </Badge>
                      </div>
                    </div>

                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </Link>

                  {/* Actions dropdown — owner gets edit/delete, member gets leave */}
                  <div
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    onClick={(e) => e.preventDefault()}
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 opacity-0 group-hover:opacity-100 hover:opacity-100 transition-opacity"
                          onClick={(e) => e.preventDefault()}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {isOwner ? (
                          <>
                            <DropdownMenuItem
                              onClick={(e) => {
                                e.preventDefault();
                                openModal("edit", community);
                              }}
                            >
                              <Pencil className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={(e) => {
                                e.preventDefault();
                                openModal("confirmDelete", community);
                              }}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={(e) => {
                              e.preventDefault();
                              openModal("confirmLeave", community);
                            }}
                          >
                            <LogOut className="h-4 w-4 mr-2" />
                            Leave
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-medium">No communities found</p>
              <p className="text-xs mt-1">
                {search ? "Try a different search term" : "Tap + to create or join one"}
              </p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* ── Modal ─────────────────────────────────────────────────────────── */}
      <Dialog open={modalOpen} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">

          {/* MENU */}
          {modalView === "menu" && (
            <div>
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
                      Start a new community for your neighbourhood
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground ml-auto" />
                </button>

                <button
                  onClick={() => {
                    setJoinSearch("");
                    setModalView("join");
                  }}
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
            </div>
          )}

          {/* CREATE */}
          {modalView === "create" && (
            <div className="flex flex-col min-h-0 flex-1">
              <DialogHeader className="space-y-2 pb-4 border-b shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setModalView("menu")}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <DialogTitle>Create Community</DialogTitle>
                </div>
                <DialogDescription>
                  Fill in the details to create your community.
                </DialogDescription>
              </DialogHeader>
              <CommunityForm form={form} setForm={setForm} isEdit={false} />
              <DialogFooter className="pt-4 border-t shrink-0 flex gap-2">
                <Button variant="outline" onClick={closeModal} className="w-full">
                  Cancel
                </Button>
                <Button
                  className="w-full"
                  onClick={handleCreate}
                  disabled={loading || !form.name.trim() || !form.password.trim()}
                >
                  {loading ? "Creating…" : "Create Community"}
                </Button>
              </DialogFooter>
            </div>
          )}

          {/* EDIT */}
          {modalView === "edit" && (
            <div className="flex flex-col min-h-0 flex-1">
              <DialogHeader className="space-y-2 pb-4 border-b shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={closeModal}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <DialogTitle>Edit Community</DialogTitle>
                </div>
                <DialogDescription>
                  Update the details for your community.
                </DialogDescription>
              </DialogHeader>
              <CommunityForm form={form} setForm={setForm} isEdit={true} />
              <DialogFooter className="pt-4 border-t shrink-0 flex gap-2">
                <Button variant="outline" onClick={closeModal} className="w-full">
                  Cancel
                </Button>
                <Button
                  className="w-full"
                  onClick={handleEdit}
                  disabled={loading || !form.name.trim()}
                >
                  {loading ? "Saving…" : "Save Changes"}
                </Button>
              </DialogFooter>
            </div>
          )}

          {/* CONFIRM DELETE */}
          {modalView === "confirmDelete" && (
            <div>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                  </div>
                  <DialogTitle>Delete Community?</DialogTitle>
                </div>
                <DialogDescription>
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-foreground">
                    {selectedCommunity?.name}
                  </span>
                  ? This action cannot be undone and all members will lose access.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-6 flex gap-2">
                <Button variant="outline" onClick={closeModal} className="w-full">
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={handleDelete}
                  disabled={loading}
                >
                  {loading ? "Deleting…" : "Delete"}
                </Button>
              </DialogFooter>
            </div>
          )}

          {/* CONFIRM LEAVE */}
          {modalView === "confirmLeave" && (
            <div>
              <DialogHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-10 w-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center shrink-0">
                    <LogOut className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                  </div>
                  <DialogTitle>Leave Community?</DialogTitle>
                </div>
                <DialogDescription>
                  Are you sure you want to leave{" "}
                  <span className="font-semibold text-foreground">
                    {selectedCommunity?.name}
                  </span>
                  ? You can rejoin later if you have the password.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="mt-6 flex gap-2">
                <Button variant="outline" onClick={closeModal} className="w-full">
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="w-full"
                  onClick={handleLeave}
                  disabled={loading}
                >
                  {loading ? "Leaving…" : "Leave Community"}
                </Button>
              </DialogFooter>
            </div>
          )}

          {/* JOIN */}
          {modalView === "join" && (
            <div className="flex flex-col min-h-0 flex-1">
              <DialogHeader className="shrink-0">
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
                  Search for a community and enter its password to join.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-4 flex flex-col min-h-0 flex-1">
                {/* Search */}
                <div className="relative shrink-0">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search communities..."
                    className="pl-10"
                    value={joinSearch}
                    onChange={(e) => setJoinSearch(e.target.value)}
                  />
                </div>

                {/* Results */}
                <ScrollArea className="flex-1 max-h-[50vh]">
                  <div className="space-y-2 pr-1">
                    <AnimatePresence>
                      {filteredDiscover.map((c) => {
                        const initials = getInitials(c.name);
                        const color = getColor(c.name);
                        const pwd = joinPasswords[c.id] ?? "";

                        return (
                          <motion.div
                            key={c.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="rounded-xl border p-3 space-y-3 hover:bg-muted/40 transition-colors"
                          >
                            {/* Community info row */}
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10 shrink-0">
                                <AvatarFallback
                                  className={`${color} text-white font-semibold text-xs`}
                                >
                                  {initials}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <p className="font-semibold text-sm truncate">{c.name}</p>
                                <div className="flex items-center gap-2 flex-wrap mt-0.5">
                                  {c.address?.city && (
                                    <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                      <MapPin className="h-2.5 w-2.5" />
                                      {c.address.city}
                                    </span>
                                  )}
                                  <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                    <Users className="h-2.5 w-2.5" />
                                    {c.memberCount} members
                                  </span>
                                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                                    {c.type}
                                  </Badge>
                                </div>
                              </div>
                            </div>

                            {/* Password + Join */}
                            <div className="flex gap-2">
                              <div className="flex-1">
                                <PasswordInput
                                  value={pwd}
                                  onChange={(v) =>
                                    setJoinPasswords((prev) => ({ ...prev, [c.id]: v }))
                                  }
                                  placeholder="Enter password to join"
                                />
                              </div>
                              <Button
                                size="sm"
                                variant="default"
                                className="shrink-0"
                                disabled={loading || !pwd.trim()}
                                onClick={() => handleJoinCommunity(c.id)}
                              >
                                Join
                              </Button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>

                    {filteredDiscover.length === 0 && (
                      <div className="text-center py-10 text-muted-foreground">
                        <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
                        <p className="text-sm">
                          {joinSearch
                            ? "No communities match your search"
                            : "No new communities to discover"}
                        </p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}

        </DialogContent>
      </Dialog>
    </div>
  );
}