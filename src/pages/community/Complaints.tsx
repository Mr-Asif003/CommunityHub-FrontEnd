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
import { Plus, Search, Filter } from "lucide-react";
import { useEffect, useState } from "react";

import ComplaintForm from "./ComplaintForm";
import { useParams } from "react-router-dom";
import baseApi  from "@/api/baseApi";

const complaints = [
  {
    id: 1,
    title: "Water leakage in Block C parking",
    status: "open" as const,
    category: "Plumbing",
    date: "Mar 28",
    author: "Rahul S.",
  },
];

type ComplaintFormData = {
  title: string;
  againstUserId: string;
  description: string;
  priority: string;
  reporterLastDate: string;
  evidenceImages: string[];
};

export default function ComplaintsPage() {



  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const {id} = useParams();
  const communityId = id || "";
  console.log("==============="+ communityId);
  const [communityMembersData, setCommunityMembersData] = useState([]);

  const mapToUserIdToName=()=>{
    
  }
  
  useEffect(()=>{
    //fetch community members using communityId
     const fetchCommunityMembers = async () => {
       try{
          const response=await baseApi.get(`/communities/${communityId}/members`);
          setCommunityMembersData(response.data.data);
          mapToUserIdToName(response.data.data);
          
       }
       catch(error){
          console.error("Error fetching community members in complaints:", error);  
        } 
     }
      fetchCommunityMembers();
  })

  const [form, setForm] = useState<ComplaintFormData>({
    title: "",
    againstUserId: "",
    description: "",
    priority: "",
    reporterLastDate: "",
    evidenceImages: [],
  });

  const closeModal = () => {
    setOpen(false);

    setForm({
      title: "",
      againstUserId: "",
      description: "",
      priority: "",
      reporterLastDate: "",
      evidenceImages: [],
    });
  };

  const handleCreateComplaint = async () => {
    try {
      setLoading(true);

      console.log("Submitting complaint:", form);

      // API CALL HERE

      closeModal();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <AnimatedSection>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold">
              Complaints
            </h1>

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
            />
          </div>

          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </AnimatedSection>

      {/* Complaint List */}
      <div className="space-y-3">
        {complaints.map((c, i) => (
          <AnimatedSection key={c.id} delay={i * 0.05}>
            <div className="rounded-xl border bg-card p-4 hover-lift cursor-pointer">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-sm">
                    {c.title}
                  </h3>

                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span>{c.category}</span>
                    <span>•</span>
                    <span>{c.author}</span>
                    <span>•</span>
                    <span>{c.date}</span>
                  </div>
                </div>

                <StatusBadge status={c.status} />
              </div>
            </div>
          </AnimatedSection>
        ))}
      </div>

      {/* Create Complaint Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
          
          <DialogHeader className="pb-4 border-b">
            <DialogTitle>Create Complaint</DialogTitle>

            <DialogDescription>
              Submit a complaint to the community management.
            </DialogDescription>
          </DialogHeader>

          <ComplaintForm form={form} setForm={setForm} communityMembersData={communityMembersData} />

          <DialogFooter className="pt-4 border-t flex gap-2">
            <Button
              variant="outline"
              onClick={closeModal}
              className="w-full"
            >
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
    </div>
  );
}