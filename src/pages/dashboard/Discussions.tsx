import { AnimatedSection } from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";
import { Plus, Heart, MessageCircle, Share2 } from "lucide-react";

const posts = [
  { id: 1, author: "Priya Sharma", avatar: "PS", time: "2 hours ago", content: "Has anyone noticed the new park renovations? Looking great! 🌳", likes: 24, comments: 8 },
  { id: 2, author: "Rajesh Kumar", avatar: "RK", time: "5 hours ago", content: "Reminder: Monthly maintenance payment is due by April 5th. You can pay through CommunityHub!", likes: 12, comments: 3 },
  { id: 3, author: "Anita Desai", avatar: "AD", time: "1 day ago", content: "Wonderful community clean-up drive yesterday! Thanks to everyone who participated. Here are some photos from the event.", likes: 45, comments: 15 },
];

export default function DiscussionsPage() {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <AnimatedSection>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Discussions</h1>
            <p className="text-sm text-muted-foreground">Community feed and conversations</p>
          </div>
          <Button className="gradient-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" /> New Post
          </Button>
        </div>
      </AnimatedSection>

      {posts.map((p, i) => (
        <AnimatedSection key={p.id} delay={i * 0.1}>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                {p.avatar}
              </div>
              <div>
                <p className="text-sm font-semibold">{p.author}</p>
                <p className="text-xs text-muted-foreground">{p.time}</p>
              </div>
            </div>
            <p className="text-sm mb-4">{p.content}</p>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <button className="flex items-center gap-1 hover:text-destructive transition-colors">
                <Heart className="h-4 w-4" /> {p.likes}
              </button>
              <button className="flex items-center gap-1 hover:text-primary transition-colors">
                <MessageCircle className="h-4 w-4" /> {p.comments}
              </button>
              <button className="flex items-center gap-1 hover:text-primary transition-colors">
                <Share2 className="h-4 w-4" /> Share
              </button>
            </div>
          </div>
        </AnimatedSection>
      ))}
    </div>
  );
}
