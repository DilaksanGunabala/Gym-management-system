import { useState, useEffect } from "react";
import { CalendarCheck, CreditCard, UserPlus, LogOut } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { dashboardService } from "@/services/dashboardService";
import type { RecentActivity } from "@/types";
type ActivityType = RecentActivity["type"];


const iconMap: Record<ActivityType, any> = {
  check_in: CalendarCheck,
  check_out: LogOut,
  payment: CreditCard,
  new_member: UserPlus,
  membership_renewal: CalendarCheck,
};

const colorMap: Record<ActivityType, string> = {
  check_in: "bg-primary/15 text-primary",
  check_out: "bg-muted/50 text-muted-foreground",
  payment: "bg-success/15 text-success",
  new_member: "bg-gym-purple/15 text-gym-purple",
  membership_renewal: "bg-primary/10 text-primary",
};

const titleMap: Record<ActivityType, string> = {
  check_in: "Check-in",
  check_out: "Check-out",
  payment: "Payment Received",
  new_member: "New Member",
  membership_renewal: "Membership Renewed",
};

export function RecentActivity() {
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      setIsLoading(true);
      const data = await dashboardService.getRecentActivity();
      setActivities(data);
    } catch (error) {
      console.error("Failed to fetch activities:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const time = new Date(dateString);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h3 className="mb-6 font-display text-lg font-semibold text-foreground">
        Recent Activity
      </h3>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className={cn(
                "flex items-start gap-4",
                index < 4 && "border-b border-border pb-4"
              )}
            >
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-3 w-16" />
            </div>
          ))
        ) : activities.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No recent activity
          </p>
        ) : (
          activities.map((activity, index) => {
            const Icon = iconMap[activity.type] || CalendarCheck;
            return (
              <div
                key={String(activity.id)}
                className={cn(
                  "flex items-start gap-4 animate-fade-in",
                  index < activities.length - 1 && "border-b border-border pb-4"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                    colorMap[activity.type] || "bg-muted/50 text-muted-foreground"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    {titleMap[activity.type] || activity.type}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {activity.user_name} {activity.description}
                  </p>

                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatTimeAgo(activity.timestamp)}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
