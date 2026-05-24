import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@radix-ui/react-label";
import { Dropdown } from "react-day-picker";
import complaintApi from "@/api/complaint";
type ComplaintFormData = {
  title: string;
  againstUserId: string;
  description: string;
  priority: string;
  reporterLastDate: string;
  evidenceImages: string[];
};

type CommunityFormProps = {
  form: ComplaintFormData;
  setForm: React.Dispatch<React.SetStateAction<ComplaintFormData>>;
  communityMembersData: { userId: string; name: string }[];
  communityId:string;
};

export default function ComplaintForm({
  form,
  setForm,
  communityMembersData,
  communityId
}: CommunityFormProps) {

 
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-5">

      {/* Complaint Title */}
      <div className="space-y-2">
        <Label>Complaint Title *</Label>
        <Input
          value={form.title}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              title: e.target.value,
            }))
          }
          placeholder="e.g. Water supply issue"
        />
      </div>

      {/* Against User */}
      <div className="space-y-2">
  <Label>Against User</Label>
  
  <select
    value={form.againstUserId}
    onChange={(e) =>
      setForm((f) => ({
        ...f,
        againstUserId: e.target.value,
      }))
    }
    className="w-full border rounded p-2"
  >
    <option value="">Select User</option>

    {communityMembersData.map((member) => (
      <option key={member.userId} value={member.userId}>
        {member.name}
      </option>
    ))}
  </select>
</div>

      {/* Priority */}
      <div className="space-y-2">
        <Label>Priority</Label>

        <select
          value={form.priority}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              priority: e.target.value,
            }))
          }
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Select Priority</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="URGENT">URGENT</option>
        </select>
      </div>

      {/* Reporter Last Date */}
      <div className="space-y-2">
        <Label>Reporter Last Date</Label>

        <Input
          type="date"
          value={form.reporterLastDate}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              reporterLastDate: e.target.value,
            }))
          }
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label>Description</Label>

        <Textarea
          value={form.description}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              description: e.target.value,
            }))
          }
          placeholder="Describe the complaint..."
          className="resize-none"
          rows={4}
        />
      </div>

      {/* Evidence Images */}
      <div className="space-y-2">
        <Label>Evidence Images</Label>

        <Input
          type="text"
          placeholder="Paste image URL and press Enter"
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.currentTarget.value.trim()) {
              e.preventDefault();

              const imageUrl = e.currentTarget.value.trim();

              setForm((f) => ({
                ...f,
                evidenceImages: [...(f.evidenceImages || []), imageUrl],
              }));

              e.currentTarget.value = "";
            }
          }}
        />

        <div className="space-y-2">
          {form.evidenceImages?.map((img, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
            >
              <span className="truncate">{img}</span>

              <button
                type="button"
                className="text-red-500 text-xs"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    evidenceImages: f.evidenceImages.filter(
                      (_, i) => i !== index
                    ),
                  }))
                }
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}