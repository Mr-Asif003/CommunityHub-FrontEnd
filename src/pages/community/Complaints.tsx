import { AnimatedSection } from "@/components/AnimatedSection";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, Filter, Trash2, Pencil, Eye, MessageSquare, X } from "lucide-react";
import { useEffect, useState } from "react";

import ComplaintForm from "./ComplaintForm";
import { useParams } from "react-router-dom";
import baseApi from "@/api/baseApi";
import complaintApi from "@/api/complaint";
import { useAuth } from "@/context/UseAuth";

type ComplaintFormData = {
  title: string;
  againstUserId: string;
  description: string;
  priority: string;
  reporterLastDate: string;
  evidenceImages: string[];
};

type ActionStepDTO = {
  description: string;
  images: string[];
};

type ReplyRequest = {
  status: string;
  expectedResolutionDate: string; // ISO date string → LocalDate on backend
  actions: ActionStepDTO[];
};

type ReplyDTO = {
  respondedBy?: string;
  status?: string;
  expectedResolutionDate?: string;
  actions?: ActionStepDTO[];
  respondedAt?: string;
};

type Complaint = {
  id?: string;
  _id?: string;
  title: string;
  description: string;
  category?: string;
  status: string;
  priority?: string;
  againstUserName?: string;
  againstUserId?: string;
  reporterUserName?: string;
  reporterId?: string;
  reportedBy?: string;
  createdAt: string;
 replies?: ReplyDTO[];
};

const emptyForm: ComplaintFormData = {
  title: "",
  againstUserId: "",
  description: "",
  priority: "",
  reporterLastDate: "",
  evidenceImages: [],
};

export default function ComplaintsPage() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // View modal
  const [viewComplaint, setViewComplaint] = useState<Complaint | null>(null);

  // Reply modal
  const emptyReply: ReplyRequest = {
    status: "",
    expectedResolutionDate: "",
    actions: [{ description: "", images: [] }],
  };
  const [replyTarget, setReplyTarget] = useState<Complaint | null>(null);
  const [replyForm, setReplyForm] = useState<ReplyRequest>(emptyReply);
  const [replyLoading, setReplyLoading] = useState(false);

  // Edit modal
  const [editTarget, setEditTarget] = useState<Complaint | null>(null);
  const [editForm, setEditForm] = useState<Partial<ComplaintFormData>>({});
  const [editLoading, setEditLoading] = useState(false);

  // Delete confirm modal
  const [deleteTarget, setDeleteTarget] = useState<Complaint | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Search filter
  const [searchQuery, setSearchQuery] = useState("");

  const { id } = useParams();
  const communityId = id || "";

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const { user } = useAuth();

  // ── Fetch complaints ──────────────────────────────────────────────────────
  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await complaintApi.getComplaints(communityId);
      const sorted = response.data.sort(
        (a: Complaint, b: Complaint) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setComplaints(sorted);
      console.log("Fetched complaints:", sorted);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (communityId) fetchComplaints();
  }, [communityId]);

  // ── Community members ─────────────────────────────────────────────────────
  const [communityMembersData, setCommunityMembersData] = useState<
    { userId: string; name: string }[]
  >([]);

  const mapToUserIdToName = async (members: { userId: string }[]) => {
    try {
      const usersData = await Promise.all(
        members.map(async (member) => {
          const response = await baseApi.get(`/users/${member.userId}`);
          return { userId: member.userId, name: response.data.data.fullName };
        })
      );
      setCommunityMembersData(usersData);
    } catch (error: any) {
      console.error("Error fetching user data:", error.message);
    }
  };

  useEffect(() => {
    const fetchCommunityMembers = async () => {
      try {
        const response = await baseApi.get(`/communities/${communityId}/members`);
        await mapToUserIdToName(response.data.data);
      } catch (error) {
        console.error("Error fetching community members:", error);
      }
    };
    fetchCommunityMembers();
  }, [communityId]);

  // ── Create complaint ──────────────────────────────────────────────────────
  const [form, setForm] = useState<ComplaintFormData>(emptyForm);

  const closeCreateModal = () => {
    setOpen(false);
    setForm(emptyForm);
  };

  const handleCreateComplaint = async () => {
    if (!form.title.trim()) {
      alert("Please enter a complaint title.");
      return;
    }
    const selectedMember = communityMembersData.find(
      (m) => m.userId === form.againstUserId
    );
    const complaintData = {
      ...form,
      againstUserName: selectedMember?.name || "",
      againstUserId: selectedMember?.userId || "",
      reporterName: user?.fullName || "",
      reporterId: user?.id || "",
    };
    try {
      await complaintApi.createComplaint(communityId, complaintData);
      alert("Complaint created successfully!");
      closeCreateModal();
      fetchComplaints();
    } catch (error: any) {
      console.error("Error creating complaint:", error);
      alert("Failed to create complaint. " + error.message);
    }
  };

  // ── Reply to complaint ────────────────────────────────────────────────────
  const openReply = (complaint: Complaint) => {
    setReplyTarget(complaint);
    setReplyForm(emptyReply);
  };

  const updateAction = (index: number, field: keyof ActionStepDTO, value: string) => {
    setReplyForm((prev) => {
      const actions = [...prev.actions];
      actions[index] = { ...actions[index], [field]: value };
      return { ...prev, actions };
    });
  };

  const addAction = () =>
    setReplyForm((prev) => ({
      ...prev,
      actions: [...prev.actions, { description: "", images: [] }],
    }));

  const removeAction = (index: number) =>
    setReplyForm((prev) => ({
      ...prev,
      actions: prev.actions.filter((_, i) => i !== index),
    }));

  const isReplyValid =
    !!replyForm.status &&
    !!replyForm.expectedResolutionDate &&
    replyForm.actions.every((a) => a.description.trim() !== "");

  const handleReply = async () => {
    if (!replyTarget || !isReplyValid) return;
    const complaintId = replyTarget._id || replyTarget.id || "";
    setReplyLoading(true);
    try {
      const s=await complaintApi.replyToComplaint(communityId, complaintId, replyForm);
      if(!s.success) 
       { alert ("Error: " + s.message);
        return;
        }
      alert("Reply submitted successfully!");
      console.log("===================", s);
      
      setReplyTarget(null);
      setReplyForm(emptyReply);
      fetchComplaints();
    } catch (error: any) {
      console.error("Error replying:", error);
      alert("Failed to submit reply. " + error.message);
    } finally {
      setReplyLoading(false);
    }
  };

  // ── Edit complaint ────────────────────────────────────────────────────────
  const openEdit = (complaint: Complaint) => {
    setEditTarget(complaint);
    setEditForm({
      title: complaint.title,
      description: complaint.description,
      priority: complaint.priority || "",
    });
  };

  const handleEdit = async () => {
    if (!editTarget) return;
    if (!editForm.title?.trim()) {
      alert("Title is required.");
      return;
    }
    const complaintId = editTarget._id || editTarget.id || "";
    setEditLoading(true);
    try {
      await complaintApi.updateComplaint(communityId, complaintId, editForm);
      alert("Complaint updated successfully!");
      setEditTarget(null);
      fetchComplaints();
    } catch (error: any) {
      console.error("Error updating complaint:", error);
      alert("Failed to update complaint. " + error.message);
    } finally {
      setEditLoading(false);
    }
  };

  // ── Delete complaint ──────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    const complaintId = deleteTarget._id || deleteTarget.id || "";
    setDeleteLoading(true);
    try {
      await complaintApi.deleteComplaint(communityId, complaintId);
      alert("Complaint deleted.");
      setDeleteTarget(null);
      fetchComplaints();
    } catch (error: any) {
      console.error("Error deleting:", error);
      alert("Failed to delete complaint. " + error.message);
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  // Backend ownership field is `reportedBy` (the userId stored on Complaint entity)
  const isOwner = (complaint: Complaint) =>
    complaint.reportedBy === user?.id || complaint.reporterId === user?.id;

  // Only the person the complaint is AGAINST can reply (per backend auth check)
  const canReply = (complaint: Complaint) =>
    complaint.againstUserId === user?.id;

  // Edit/delete blocked once a reply exists (backend enforces too)
const canEdit = (complaint: Complaint) =>
  isOwner(complaint) &&
  (!complaint.replies || complaint.replies.length === 0);

  const canDelete = (complaint: Complaint) => isOwner(complaint);

  const filteredComplaints = complaints.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.againstUserName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Header */}
      <AnimatedSection>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">Complaints</h1>
            <p className="text-sm text-muted-foreground">
              Track and manage community issues
            </p>
          </div>
          <Button
            className="gradient-primary text-primary-foreground"
            onClick={() => setOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            New Complaint
          </Button>
        </div>
      </AnimatedSection>

      {/* Search */}
      <AnimatedSection delay={0.1}>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search complaints..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </AnimatedSection>

      {/* Complaint List */}
      <div className="space-y-3">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="text-muted-foreground text-sm animate-pulse">
              Loading complaints...
            </div>
          </div>
        ) : filteredComplaints.length > 0 ? (
          <div className="space-y-4">
            {filteredComplaints.map((complaint, index) => (
              <AnimatedSection
                key={complaint.id || complaint._id}
                delay={index * 0.08}
              >
                <div className="group rounded-2xl border bg-card p-5 transition-all duration-300 hover:shadow-lg shadow-red-600 border-t-rose-700 hover:-translate-y-1">

                  {/* Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base truncate group-hover:text-primary transition-colors">
                        {complaint.title}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                        {complaint.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-4 text-xs text-muted-foreground">
                        <span className="px-2 py-1 rounded-full bg-muted">
                          {complaint.category || "General"}
                        </span>
                        <span>•</span>
                        <span>
                          Against:{" "}
                          <span className="font-medium text-foreground">
                            {complaint.againstUserName || "Unknown"}
                          </span>
                        </span>
                        <span>•</span>
                        <span>
                          By:{" "}
                          <span className="font-medium text-foreground">
                            {complaint.reporterUserName || "Anonymous"}
                          </span>
                        </span>
                        <span>•</span>
                        <span>
                          {new Date(complaint.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Status + Priority */}
                    <div className="flex flex-col items-end gap-2">
                      <StatusBadge status={complaint.status} />
                      {complaint.priority && (
                        <span
                          className={`text-[10px] px-2 py-1 rounded-full font-medium ${
                            complaint.priority === "HIGH"
                              ? "bg-red-100 text-red-600"
                              : complaint.priority === "MEDIUM"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {complaint.priority}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between mt-5 pt-4 border-t">
                    <div className="text-xs text-muted-foreground">
                      {complaint.replies && complaint.replies.length > 0 ? (
  <span className="text-green-600 font-medium">
    ✅ Replied
  </span>
) : (
  <span>🤨 Awaiting reply</span>
)}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* View */}
                      <button
                        onClick={() => setViewComplaint(complaint)}
                        className="flex items-center gap-1 text-xs px-3 py-1 rounded-md border hover:bg-muted transition"
                        title="View complaint details"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </button>

                      {/* Reply — only the person the complaint is against; only once */}
                     {/* Reply — only the person the complaint is against; only once */}
{canReply(complaint) &&
 (!complaint.replies || complaint.replies.length <= 20) && (
  <button
    onClick={() => openReply(complaint)}
    className="flex items-center gap-1 text-xs px-3 py-1 rounded-md border hover:bg-muted transition"
    title="Reply to complaint"
  >
    <MessageSquare className="h-3 w-3" />
    Reply
  </button>
)}

                      {/* Edit — only owner, only before reply */}
                      {canEdit(complaint) && (
                        <button
                          onClick={() => openEdit(complaint)}
                          className="flex items-center gap-1 text-xs px-3 py-1 rounded-md border hover:bg-muted transition"
                          title="Edit your complaint"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>
                      )}

                      {/* Delete — only owner */}
                      {canDelete(complaint) && (
                        <button
                          onClick={() => setDeleteTarget(complaint)}
                          className="flex items-center gap-1 text-xs px-3 py-1 rounded-md border border-red-200 text-red-500 hover:bg-red-50 transition"
                          title="Delete your complaint"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-5xl mb-4">📭</div>
            <h3 className="text-lg font-semibold">
              {searchQuery ? "No matching complaints" : "No Complaints Yet"}
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              {searchQuery
                ? "Try a different search term."
                : "Complaints submitted in this community will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* ── Create Complaint Modal ── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
          <DialogHeader className="pb-4 border-b">
            <DialogTitle>Create Complaint</DialogTitle>
            <DialogDescription>
              Submit a complaint to the community management.
            </DialogDescription>
          </DialogHeader>

          <ComplaintForm
            form={form}
            setForm={setForm}
            communityMembersData={communityMembersData}
            communityId={communityId}
          />

          <DialogFooter className="pt-4 border-t flex gap-2">
            <Button variant="outline" onClick={closeCreateModal} className="w-full">
              Cancel
            </Button>
            <Button
              className="w-full"
              onClick={handleCreateComplaint}
              disabled={loading || !form.title.trim()}
            >
              {loading ? "Submitting..." : "Submit Complaint"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── View Complaint Modal ── */}
      <Dialog open={!!viewComplaint} onOpenChange={() => setViewComplaint(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col overflow-y-auto">
          <DialogHeader className="pb-4 border-b">
            <DialogTitle>Complaint Details</DialogTitle>
          </DialogHeader>

          {viewComplaint?.replies && viewComplaint.replies.length > 0 ? (
  <div>
    <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wide">
      Official Replies
    </p>

    <div className="space-y-4">
      {viewComplaint.replies.map((reply, index) => (
        <div
          key={index}
          className="rounded-lg border p-4 text-sm bg-muted/30 space-y-3"
        >

          {/* Status + Time */}
          <div className="flex items-center justify-between text-xs">
            {reply.status && (
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                {reply.status}
              </span>
            )}

            {reply.respondedAt && (
              <span className="text-muted-foreground ml-auto">
                {new Date(reply.respondedAt).toLocaleString()}
              </span>
            )}
          </div>

          {/* Expected Resolution */}
          {reply.expectedResolutionDate && (
            <p className="text-xs text-muted-foreground">
              Expected resolution:{" "}
              <span className="font-medium text-foreground">
                {new Date(
                  reply.expectedResolutionDate
                ).toLocaleDateString()}
              </span>
            </p>
          )}

          {/* Actions */}
          {reply.actions && reply.actions.length > 0 && (
            <div className="space-y-1 pt-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Action Steps
              </p>

              <ol className="list-decimal list-inside space-y-1">
                {reply.actions.map((action, j) => (
                  <li
                    key={j}
                    className="text-sm text-foreground/80"
                  >
                    {action.description}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      ))}
    </div>
  </div>
) : (
  <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
    No reply yet — awaiting response.
  </div>
)}
          

          <DialogFooter className="pt-4 border-t">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setViewComplaint(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Reply Modal ── */}
      <Dialog open={!!replyTarget} onOpenChange={() => setReplyTarget(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] flex flex-col overflow-y-auto">
          <DialogHeader className="pb-4 border-b">
            <DialogTitle>Reply to Complaint</DialogTitle>
            <DialogDescription className="truncate">
              {replyTarget?.title}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-3">

            {/* Status */}
            <div className="space-y-1">
              <label className="text-sm font-medium">
                Update Status <span className="text-destructive">*</span>
              </label>
              <select
                value={replyForm.status}
                onChange={(e) =>
                  setReplyForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">Select status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>

            {/* Expected Resolution Date */}
            <div className="space-y-1">
              <label className="text-sm font-medium">
                Expected Resolution Date <span className="text-destructive">*</span>
              </label>
              <Input
                type="date"
                value={replyForm.expectedResolutionDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) =>
                  setReplyForm((prev) => ({
                    ...prev,
                    expectedResolutionDate: e.target.value,
                  }))
                }
              />
            </div>

            {/* Action Steps */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Action Steps <span className="text-destructive">*</span>
                </label>
                <button
                  type="button"
                  onClick={addAction}
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  Add Step
                </button>
              </div>

              <div className="space-y-3">
                {replyForm.actions.map((action, index) => (
                  <div key={index} className="relative rounded-lg border p-3 bg-muted/30 space-y-2">

                    {/* Step header */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-muted-foreground">
                        Step {index + 1}
                      </span>
                      {replyForm.actions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeAction(index)}
                          className="text-muted-foreground hover:text-destructive transition"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Description */}
                    <Textarea
                      placeholder="Describe this action step..."
                      rows={2}
                      value={action.description}
                      onChange={(e) =>
                        updateAction(index, "description", e.target.value)
                      }
                      className="resize-none text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t flex gap-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setReplyTarget(null)}
            >
              Cancel
            </Button>
            <Button
              className="w-full"
              onClick={handleReply}
              disabled={replyLoading || !isReplyValid}
            >
              {replyLoading ? "Sending..." : "Send Reply"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Edit Complaint Modal ── */}
      <Dialog open={!!editTarget} onOpenChange={() => setEditTarget(null)}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col overflow-y-auto">
          <DialogHeader className="pb-4 border-b">
            <DialogTitle>Edit Complaint</DialogTitle>
            <DialogDescription>Update the details of your complaint.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-3">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-sm font-medium">Title</label>
              <Input
                value={editForm.title || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Complaint title"
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={editForm.description || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Describe the complaint..."
                rows={4}
                className="resize-none"
              />
            </div>

            {/* Priority */}
            <div className="space-y-1">
              <label className="text-sm font-medium">Priority</label>
              <select
                value={editForm.priority || ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, priority: e.target.value }))
                }
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
              >
                <option value="">Select priority</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t flex gap-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setEditTarget(null)}
            >
              Cancel
            </Button>
            <Button
              className="w-full"
              onClick={handleEdit}
              disabled={editLoading || !editForm.title?.trim()}
            >
              {editLoading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Delete Confirm Modal ── */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader className="pb-4 border-b">
            <DialogTitle>Delete Complaint</DialogTitle>
            <DialogDescription>
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="py-3">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                "{deleteTarget?.title}"
              </span>
              ? All replies will also be removed.
            </p>
          </div>

          <DialogFooter className="pt-4 border-t flex gap-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="w-full"
              onClick={handleDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? "Deleting..." : "Yes, Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}