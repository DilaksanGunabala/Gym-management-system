import { useState, useEffect } from "react";
import { AlertCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { membershipService } from "@/services/membershipService";
import type { Membership } from "@/types";

export function ExpiringMemberships() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchExpiringMemberships();
  }, []);

  const fetchExpiringMemberships = async () => {
    try {
      setIsLoading(true);
      // Get active memberships and filter for expiring ones
      const data = await membershipService.getMemberships({
        status: "active",
        limit: 100,
      });

      // Calculate days until expiry and filter for ones expiring within 30 days
      const now = new Date();
      const expiringSoon = data
        .map((m) => ({
          ...m,
          daysUntilExpiry: Math.ceil(
            (new Date(m.end_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
          ),
        }))
        .filter((m) => m.daysUntilExpiry > 0 && m.daysUntilExpiry <= 30)
        .sort((a, b) => a.daysUntilExpiry - b.daysUntilExpiry)
        .slice(0, 5);

      setMemberships(expiringSoon);
    } catch (error) {
      console.error("Failed to fetch expiring memberships:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (user: any) => {
    if (!user) return "??";
    return `${user.first_name?.charAt(0) || ""}${user.last_name?.charAt(0) || ""}`.toUpperCase();
  };

  const getUserName = (membership: any) => {
    if (membership.user) {
      return `${membership.user.first_name} ${membership.user.last_name}`;
    }
    return `User ${membership.user_id}`;
  };

  const getPlanName = (membership: any) => {
    if (membership.plan) {
      return membership.plan.name;
    }
    return `Plan ${membership.plan_id}`;
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle className="h-5 w-5 text-warning" />
          <h3 className="font-display text-lg font-semibold text-foreground">
            Expiring Soon
          </h3>
        </div>
        <Button variant="ghost" size="sm" className="text-primary">
          View All
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 rounded-lg border border-border bg-secondary/30 p-3"
            >
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))
        ) : memberships.length === 0 ? (
          <p className="text-center text-muted-foreground py-6">
            No memberships expiring soon
          </p>
        ) : (
          memberships.map((membership: any, index) => (
            <div
              key={membership.id}
              className="flex items-center gap-4 rounded-lg border border-border bg-secondary/30 p-3 transition-colors hover:bg-secondary/50 animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gym-gradient text-sm font-bold text-primary-foreground">
                {getInitials(membership.user)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">
                  {getUserName(membership)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getPlanName(membership)}
                </p>
              </div>
              <Badge
                variant="outline"
                className={
                  membership.daysUntilExpiry <= 3
                    ? "badge-danger"
                    : membership.daysUntilExpiry <= 7
                    ? "badge-warning"
                    : "badge-info"
                }
              >
                {membership.daysUntilExpiry} days
              </Badge>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
