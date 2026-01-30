import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileBarChart, Download, Calendar, TrendingUp, Users, DollarSign } from "lucide-react";

interface ReportCard {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  lastGenerated?: string;
}

const reports: ReportCard[] = [
  {
    id: "daily-attendance",
    title: "Daily Attendance Report",
    description: "Track daily check-ins, check-outs, and peak hours across all branches.",
    icon: Calendar,
    color: "text-primary",
    lastGenerated: "Today, 6:00 AM",
  },
  {
    id: "monthly-revenue",
    title: "Monthly Revenue Report",
    description: "Detailed revenue breakdown by plan type, branch, and payment method.",
    icon: DollarSign,
    color: "text-success",
    lastGenerated: "Jan 1, 2025",
  },
  {
    id: "expiring-memberships",
    title: "Expiring Memberships",
    description: "List of members with memberships expiring in the next 30 days.",
    icon: Users,
    color: "text-warning",
    lastGenerated: "Jan 14, 2025",
  },
  {
    id: "member-growth",
    title: "Member Growth Analysis",
    description: "Track member acquisition, churn rate, and retention metrics.",
    icon: TrendingUp,
    color: "text-gym-purple",
    lastGenerated: "Jan 10, 2025",
  },
  {
    id: "trainer-performance",
    title: "Trainer Performance",
    description: "Analyze trainer ratings, session counts, and member feedback.",
    icon: FileBarChart,
    color: "text-gym-orange",
    lastGenerated: "Jan 12, 2025",
  },
];

export default function Reports() {
  return (
    <DashboardLayout
      title="Reports"
      subtitle="Generate and download business reports"
    >
      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-4">
        <Select defaultValue="all">
          <SelectTrigger className="w-40 bg-secondary/50">
            <SelectValue placeholder="Branch" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Branches</SelectItem>
            <SelectItem value="downtown">Downtown</SelectItem>
            <SelectItem value="uptown">Uptown</SelectItem>
            <SelectItem value="eastside">Eastside</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="jan-2025">
          <SelectTrigger className="w-40 bg-secondary/50">
            <SelectValue placeholder="Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="jan-2025">January 2025</SelectItem>
            <SelectItem value="dec-2024">December 2024</SelectItem>
            <SelectItem value="q4-2024">Q4 2024</SelectItem>
            <SelectItem value="2024">Year 2024</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Report Cards */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((report, index) => (
          <div
            key={report.id}
            className="stat-card flex flex-col animate-fade-in"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className="mb-4 flex items-start gap-4">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl bg-secondary ${report.color}`}
              >
                <report.icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground">
                  {report.title}
                </h3>
                {report.lastGenerated && (
                  <p className="text-xs text-muted-foreground">
                    Last generated: {report.lastGenerated}
                  </p>
                )}
              </div>
            </div>

            <p className="mb-6 flex-1 text-sm text-muted-foreground">
              {report.description}
            </p>

            <div className="flex gap-3">
              <Button variant="gym" className="flex-1">
                <FileBarChart className="mr-2 h-4 w-4" />
                Generate
              </Button>
              <Button variant="outline" size="icon">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
