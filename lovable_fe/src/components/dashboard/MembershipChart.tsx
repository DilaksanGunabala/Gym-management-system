import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { membershipService } from "@/services/membershipService";
import { paymentService } from "@/services/paymentService";

interface ChartData {
  month: string;
  members: number;
  revenue: number;
}

export function MembershipChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchChartData();
  }, []);

  const fetchChartData = async () => {
    try {
      setIsLoading(true);
      const [memberships, payments] = await Promise.all([
        membershipService.getMemberships({ limit: 1000 }).catch(() => []),
        paymentService.getPayments({ limit: 1000 }).catch(() => []),
      ]);

      // Group data by month for the last 7 months
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const now = new Date();
      const chartData: ChartData[] = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

        // Count memberships created in this month
        const monthMembers = memberships.filter((m) => {
          const created = new Date(m.created_at);
          return created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth();
        }).length;

        // Sum payments in this month
        const monthRevenue = payments
          .filter((p) => {
            const payDate = new Date(p.payment_date);
            return payDate.getFullYear() === date.getFullYear() && payDate.getMonth() === date.getMonth();
          })
          .reduce((sum, p) => sum + p.amount, 0);

        chartData.push({
          month: monthNames[date.getMonth()],
          members: monthMembers,
          revenue: monthRevenue,
        });
      }

      setData(chartData);
    } catch (error) {
      console.error("Failed to fetch chart data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-6 w-36" />
          <div className="flex gap-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <Skeleton className="h-[300px] w-full" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-foreground">
          Growth Overview
        </h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-primary" />
            <span className="text-sm text-muted-foreground">Members</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-gym-purple" />
            <span className="text-sm text-muted-foreground">Revenue</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="memberGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(174, 72%, 56%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(174, 72%, 56%)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(270, 60%, 60%)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="hsl(270, 60%, 60%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="hsl(220, 18%, 18%)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
          />
          <YAxis
            yAxisId="left"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 12 }}
            tickFormatter={(value) => `$${value / 1000}k`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(220, 18%, 10%)",
              border: "1px solid hsl(220, 18%, 18%)",
              borderRadius: "8px",
              color: "hsl(210, 40%, 98%)",
            }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="members"
            stroke="hsl(174, 72%, 56%)"
            strokeWidth={2}
            fill="url(#memberGradient)"
          />
          <Area
            yAxisId="right"
            type="monotone"
            dataKey="revenue"
            stroke="hsl(270, 60%, 60%)"
            strokeWidth={2}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
