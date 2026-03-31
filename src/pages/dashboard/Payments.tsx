import { AnimatedSection } from "@/components/AnimatedSection";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { CreditCard, Download } from "lucide-react";

const bills = [
  { id: 1, title: "Monthly Maintenance - April 2026", amount: "₹3,500", due: "Apr 5, 2026", status: "unpaid" as const },
  { id: 2, title: "Water Charges - March 2026", amount: "₹850", due: "Mar 30, 2026", status: "unpaid" as const },
  { id: 3, title: "Monthly Maintenance - March 2026", amount: "₹3,500", due: "Mar 5, 2026", status: "paid" as const },
  { id: 4, title: "Parking Charges - Q1 2026", amount: "₹2,000", due: "Jan 15, 2026", status: "paid" as const },
];

const history = [
  { id: 1, desc: "Monthly Maintenance - March 2026", amount: "₹3,500", date: "Mar 3, 2026", method: "UPI" },
  { id: 2, desc: "Parking Charges - Q1 2026", amount: "₹2,000", date: "Jan 12, 2026", method: "Card" },
  { id: 3, desc: "Monthly Maintenance - February 2026", amount: "₹3,500", date: "Feb 2, 2026", method: "UPI" },
];

export default function PaymentsPage() {
  return (
    <div className="space-y-8">
      <AnimatedSection>
        <h1 className="font-display text-2xl font-bold">Payments</h1>
        <p className="text-sm text-muted-foreground">Manage bills and payment history</p>
      </AnimatedSection>

      <AnimatedSection delay={0.1}>
        <h2 className="font-display font-semibold mb-4">Pending Bills</h2>
        <div className="space-y-3">
          {bills.filter(b => b.status === "unpaid").map((b) => (
            <div key={b.id} className="rounded-xl border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium">{b.title}</p>
                <p className="text-xs text-muted-foreground">Due: {b.due}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display font-bold text-lg">{b.amount}</span>
                <Button size="sm" className="gradient-primary text-primary-foreground">
                  <CreditCard className="h-3 w-3 mr-1" /> Pay Now
                </Button>
              </div>
            </div>
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection delay={0.2}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display font-semibold">Payment History</h2>
          <Button variant="outline" size="sm"><Download className="h-3 w-3 mr-1" /> Export</Button>
        </div>
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium text-muted-foreground">Description</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Date</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Method</th>
                  <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id} className="border-b last:border-0">
                    <td className="p-3">{h.desc}</td>
                    <td className="p-3 font-medium">{h.amount}</td>
                    <td className="p-3 text-muted-foreground">{h.date}</td>
                    <td className="p-3 text-muted-foreground">{h.method}</td>
                    <td className="p-3"><StatusBadge status="paid" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </AnimatedSection>
    </div>
  );
}
