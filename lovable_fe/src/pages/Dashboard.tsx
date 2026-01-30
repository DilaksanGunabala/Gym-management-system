import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/dashboard/StatCard";
import { RecentActivity } from "@/components/dashboard/RecentActivity";
import { MembershipChart } from "@/components/dashboard/MembershipChart";
import { ExpiringMemberships } from "@/components/dashboard/ExpiringMemberships";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Building2, CreditCard, CalendarCheck } from "lucide-react";
import { dashboardService, DashboardStats } from "@/services/dashboardService";
import { toast } from "sonner";

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (error: any) {
      console.error("Failed to fetch dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Welcome back! Here's what's happening today."
    >
      {/* Stats Grid */}
      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          <>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="stat-card">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-10 w-10 rounded-lg" />
                </div>
              </div>
            ))}
          </>
        ) : (
          <>
            <StatCard
              title="Total Members"
              value={(stats?.totalMembers ?? 0).toLocaleString()}
              icon={<Users className="h-6 w-6" />}
              description="Registered users"
            />
            <StatCard
              title="Active Branches"
              value={(stats?.activeBranches ?? 0).toString()}
              icon={<Building2 className="h-6 w-6" />}
              description="All operational"
            />
            <StatCard
              title="Revenue (MTD)"
              value={`₹${(stats?.monthlyRevenue ?? 0).toLocaleString()}`}
              icon={<CreditCard className="h-6 w-6" />}
              description="This month"
            />
            <StatCard
              title="Today's Check-ins"
              value={(stats?.todayCheckins ?? 0).toString()}
              icon={<CalendarCheck className="h-6 w-6" />}
              description="Today"
            />
          </>
        )}
      </div>

      {/* Charts and Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MembershipChart />
        </div>
        <div>
          <ExpiringMemberships />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6">
        <RecentActivity />
      </div>
    </DashboardLayout>
  );
}
