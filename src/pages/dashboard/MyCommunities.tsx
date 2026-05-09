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
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { fetchCommunities, createCommunity, updateCommunity, deleteCommunity } from "@/api/community";
import { AuthContext } from "@/context/AuthContext"; // ← adjust path as needed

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

type ModalView = "menu" | "create" | "join" | "edit" | "confirmDelete";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns up to 2 uppercase initials from a community name */
function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Deterministic colour from name */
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
function getColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// ─── Static discover data ─────────────────────────────────────────────────────

const discoverCommunities = [
  { id: "10", name: "Unity Nagar", type: "Colony", memberCount: 410, address: { city: "Delhi" } },
  { id: "11", name: "Riverside Heights", type: "Apartment", memberCount: 150, address: { city: "Kolkata" } },
  { id: "12", name: "Meadow Park", type: "Colony", memberCount: 290, address: { city: "Jaipur" } },
  { id: "13", name: "Silver Oak Society", type: "Apartment", memberCount: 200, address: { city: "Ahmedabad" } },
];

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
};

// ─── CommunityForm (outside parent to prevent remount on every keystroke) ─────

interface CommunityFormProps {
  form: typeof emptyForm;
  setForm: React.Dispatch<React.SetStateAction<typeof emptyForm>>;
}

function CommunityForm({ form, setForm }: CommunityFormProps) {
  return (
    <div className="flex-1 overflow-y-auto py-4 space-y-5">
      <div className="space-y-2">
        <Label>Community Name *</Label>
        <Input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          placeholder="e.g. Sunshine Colony"
        />
      </div>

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
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function MyCommunities() {
  const { user } = useContext(AuthContext); // { id, ... }

  const [search, setSearch] = useState("");
  const [joinSearch, setJoinSearch] = useState("");
  const [myCommunities, setMyCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(false);

  // modal
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState<ModalView>("menu");
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);

  // form fields (shared for create & edit)
  const [form, setForm] = useState(emptyForm);

  // ── Data fetching ────────────────────────────────────────────────────────────

  const loadCommunities = async () => {
    try {
      const data: Community[] = await fetchCommunities();
      setMyCommunities(data);
    } catch (err) {
      console.error("Error fetching communities:", err);
    }
  };

  useEffect(() => {
    loadCommunities();
  }, []);

  // ── Modal helpers ─────────────────────────────────────────────────────────────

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
    address: {
      state: form.state,
      district: form.district,
      city: form.city,
      wardNumber: form.ward,
      colonyName: form.colony,
    },
  });

  // ── CRUD handlers ─────────────────────────────────────────────────────────────

  const handleCreate = async () => {
    if (!form.name.trim()) return;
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

  // ── Filtered lists ────────────────────────────────────────────────────────────

  const filtered = myCommunities.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredDiscover = discoverCommunities.filter((c) =>
    c.name.toLowerCase().includes(joinSearch.toLowerCase())
  );

  // ── Shared form JSX ───────────────────────────────────────────────────────────

 

  // ── Render ────────────────────────────────────────────────────────────────────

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
              const isAdmin = user?.id === community.ownerId;
              const initials = getInitials(community.name);
              const color = getColor(community.name);

              return (
                <motion.div
                  key={community.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: i * 0.03 }}
                  className="relative"
                >
                  <Link
                    to={`/community/${community.id}/chat`}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-muted/60 transition-colors cursor-pointer group"
                  >
                    {/* Avatar: image or letter */}
                    <div className="relative shrink-0">
                      <Avatar className="h-12 w-12">
                        {community.imageUrl ? (
                          <AvatarImage src={community.imageUrl} alt={community.name} />
                        ) : null}
                        <AvatarFallback className={`${color} text-white font-semibold text-sm`}>
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      {isAdmin && (
                        <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-amber-400 flex items-center justify-center border-2 border-background">
                          <Crown className="h-2.5 w-2.5 text-amber-900" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm truncate">{community.name}</h3>
                        {isAdmin && (
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 text-amber-600 border-amber-400">
                            Admin
                          </Badge>
                        )}
                      </div>
                      {community.description && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {community.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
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

                  {/* Admin actions — only visible if current user is owner */}
                  {isAdmin && (
                    <div
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                      onClick={(e) => e.preventDefault()} // stop Link navigation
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
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No communities found</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* ── Modal ───────────────────────────────────────────────────────────── */}
      <Dialog open={modalOpen} onOpenChange={(open) => !open && closeModal()}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">

          {/* MENU */}
          {modalView === "menu" && (
            <div>
              <DialogHeader>
                <DialogTitle>What would you like to do?</DialogTitle>
                <DialogDescription>Create a new community or join an existing one.</DialogDescription>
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
                    <p className="text-xs text-muted-foreground">Start a new community for your neighbourhood</p>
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
                    <p className="text-xs text-muted-foreground">Search and join an existing community</p>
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
                <DialogDescription>Fill in the details to create your community.</DialogDescription>
              </DialogHeader>
              <CommunityForm form={form} setForm={setForm} />
              <DialogFooter className="pt-4 border-t shrink-0 flex gap-2">
                <Button variant="outline" onClick={closeModal} className="w-full">Cancel</Button>
                <Button className="w-full" onClick={handleCreate} disabled={loading || !form.name.trim()}>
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
                <DialogDescription>Update the details for your community.</DialogDescription>
              </DialogHeader>
              <CommunityForm form={form} setForm={setForm} />
              <DialogFooter className="pt-4 border-t shrink-0 flex gap-2">
                <Button variant="outline" onClick={closeModal} className="w-full">Cancel</Button>
                <Button className="w-full" onClick={handleEdit} disabled={loading || !form.name.trim()}>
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
                  <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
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

          {/* JOIN */}
          {modalView === "join" && (
            <div>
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
                <DialogDescription>Search for a community or enter an invite code.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search or enter invite code..."
                    className="pl-10"
                    value={joinSearch}
                    onChange={(e) => setJoinSearch(e.target.value)}
                  />
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {filteredDiscover.map((c) => {
                    const initials = getInitials(c.name);
                    const color = getColor(c.name);
                    return (
                      <div
                        key={c.id}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/60 transition-colors"
                      >
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className={`${color} text-white font-semibold text-xs`}>
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">{c.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {c.address?.city} • {c.memberCount} members • {c.type}
                          </p>
                        </div>
                        <Button size="sm" variant="outline" className="shrink-0">
                          Join
                        </Button>
                      </div>
                    );
                  })}
                  {filteredDiscover.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-8">
                      No communities found
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

        </DialogContent>
      </Dialog>
    </div>
  );
}
