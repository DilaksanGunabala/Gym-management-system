/**
 * Dashboard Service
 * Aggregates data from multiple endpoints for dashboard display
 */
import { userService } from "./userService";
import { branchService } from "./branchService";
import { paymentService } from "./paymentService";
import { attendanceService } from "./attendanceService";
import type { RecentActivity } from "@/types";


export interface DashboardStats {
  totalMembers: number;
  activeBranches: number;
  monthlyRevenue: number;
  todayCheckins: number;
}

export const dashboardService = {
  /**
   * Get dashboard statistics by aggregating data from multiple endpoints
   */
  getStats: async (): Promise<DashboardStats> => {
    try {
      // Fetch data from multiple endpoints in parallel
      const [users, branches, payments, attendance] = await Promise.all([
        userService.getUsers({ limit: 1000 }).catch(() => []),
        branchService.getBranches({ is_active: true }).catch(() => []),
        paymentService.getPayments({ limit: 1000 }).catch(() => []),
        attendanceService
          .getAttendance({
            start_date: new Date().toISOString().split("T")[0],
            end_date: new Date().toISOString().split("T")[0],
            limit: 1000,
          })
          .catch(() => []),
      ]);

      // Ensure we have arrays
      const usersArray = Array.isArray(users) ? users : [];
      const branchesArray = Array.isArray(branches) ? branches : [];
      const paymentsArray = Array.isArray(payments) ? payments : [];
      const attendanceArray = Array.isArray(attendance) ? attendance : [];

      // Calculate monthly revenue (current month)
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthlyPayments = paymentsArray.filter(
        (p) => new Date(p.payment_date) >= startOfMonth
      );
      const monthlyRevenue = monthlyPayments.reduce((sum, p) => sum + Number(p.amount), 0);

      return {
        totalMembers: usersArray.length,
        activeBranches: branchesArray.filter((b) => b.is_active).length,
        monthlyRevenue,
        todayCheckins: attendanceArray.length,
      };
    } catch (error) {
      console.error("Failed to fetch dashboard stats:", error);
      return {
        totalMembers: 0,
        activeBranches: 0,
        monthlyRevenue: 0,
        todayCheckins: 0,
      };
    }
  },

  /**
   * Get recent activity (check-ins, payments, etc.)
   */
  getRecentActivity: async (): Promise<RecentActivity[]> => {
    try {
      const today = new Date().toISOString().split("T")[0];
      const [attendance, payments] = await Promise.all([
        attendanceService
          .getAttendance({
            start_date: today,
            end_date: today,
            limit: 10,
          })
          .catch(() => []),
        paymentService.getPayments({ limit: 10 }).catch(() => []),
      ]);

      // Ensure we have arrays (API might return unexpected data)
      const attendanceArray = Array.isArray(attendance) ? attendance : [];
      const paymentsArray = Array.isArray(payments) ? payments : [];

      // Combine and sort by timestamp
      const activities: RecentActivity[] = [
        ...attendanceArray.map(
          (a): RecentActivity => ({
            id: a.id,
            type: a.check_out_time ? "check_out" : "check_in",
            user_name: a.user
              ? `${a.user.first_name} ${a.user.last_name}`
              : "Unknown User",
            timestamp: a.check_out_time || a.check_in_time,
            description: a.check_out_time ? "checked out" : "checked in",
          })
        ),
        ...paymentsArray.map(
          (p): RecentActivity => ({
            id: p.id,
            type: "payment",
            user_name: p.user
              ? `${p.user.first_name} ${p.user.last_name}`
              : "Unknown User",
            timestamp: p.payment_date,
            description: `paid ₹${p.amount}`,
          })
        ),
      ];


      // Sort by timestamp descending
      activities.sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );

      return activities.slice(0, 10);
    } catch (error) {
      console.error("Failed to fetch recent activity:", error);
      return [];
    }
  },
};
