import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Check, Crown, Star, Zap } from "lucide-react";
import { membershipPlanService } from "@/services/membershipService";
import { toast } from "sonner";
import type { MembershipPlan } from "@/types";

const categoryIcons: Record<string, any> = {
  basic: Zap,
  premium: Star,
  vip: Crown,
};

const categoryColors: Record<string, string> = {
  basic: "text-primary",
  premium: "text-gym-purple",
  vip: "text-warning",
};

export default function Memberships() {
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setIsLoading(true);
      const data = await membershipPlanService.getPlans({ is_active: true });
      setPlans(data);
    } catch (error: any) {
      console.error("Failed to fetch plans:", error);
      toast.error(error?.data?.detail || "Failed to load membership plans");
    } finally {
      setIsLoading(false);
    }
  };

  const getDurationLabel = (days: number) => {
    if (days <= 31) return "monthly";
    if (days <= 93) return "quarterly";
    return "yearly";
  };

  const getCategoryFromName = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("vip")) return "vip";
    if (lowerName.includes("premium")) return "premium";
    return "basic";
  };

  const parseFeatures = (features: string | string[] | null | undefined): string[] => {
    if (!features) return [];
    if (Array.isArray(features)) return features;
    // Try to parse as JSON array, otherwise split by newlines or commas
    try {
      const parsed = JSON.parse(features);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Not JSON, split by newlines or commas
      return features.split(/[\n,]/).map(f => f.trim()).filter(f => f.length > 0);
    }
    return [];
  };

  return (
    <DashboardLayout
      title="Memberships"
      subtitle="Manage membership plans and pricing"
    >
      {/* Header Actions */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-muted-foreground">
          {plans.length} active membership plans
        </p>
        <Button variant="gym">
          <Plus className="mr-2 h-4 w-4" />
          Create Plan
        </Button>
      </div>

      {/* Plans Grid */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col rounded-xl border border-border bg-card p-6"
            >
              <div className="mb-4 flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
              <div className="mb-6">
                <Skeleton className="h-10 w-20" />
                <Skeleton className="mt-1 h-4 w-32" />
              </div>
              <div className="mb-6 flex-1 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-36" />
                  </div>
                ))}
              </div>
              <Skeleton className="h-10 w-full" />
            </div>
          ))
        ) : plans.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">No membership plans found</p>
          </div>
        ) : (
          plans.map((plan, index) => {
            const category = getCategoryFromName(plan.name);
            const CategoryIcon = categoryIcons[category] || Zap;
            const isPopular = category === "premium";

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-xl border bg-card p-6 transition-all duration-300 hover:border-primary/50 animate-fade-in ${
                  isPopular ? "border-primary glow-teal-sm" : "border-border"
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gym-gradient text-primary-foreground">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <div className="mb-4 flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg bg-secondary ${categoryColors[category] || "text-primary"}`}
                  >
                    <CategoryIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <Badge variant="outline" className="mb-1 capitalize">
                      {category}
                    </Badge>
                    <h3 className="font-display font-semibold text-foreground">
                      {plan.name}
                    </h3>
                  </div>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold text-foreground">
                      ${plan.price}
                    </span>
                    <span className="text-muted-foreground">
                      /{getDurationLabel(plan.duration_days)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {plan.duration_days} days
                  </p>
                </div>

                <ul className="mb-6 flex-1 space-y-3">
                  {parseFeatures(plan.features).length > 0 ? (
                    parseFeatures(plan.features).map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <Check className="h-4 w-4 text-success" />
                        {feature}
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-muted-foreground">
                      {plan.description || "No features listed"}
                    </li>
                  )}
                </ul>

                <Button
                  variant={isPopular ? "gym" : "outline"}
                  className="w-full"
                >
                  View Details
                </Button>
              </div>
            );
          })
        )}
      </div>
    </DashboardLayout>
  );
}
