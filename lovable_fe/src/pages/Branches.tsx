import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Users, TrendingUp, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { branchService } from "@/services/branchService";
import { AddBranchDialog } from "@/components/branches/AddBranchDialog";
import { AddBranchManagerDialog } from "@/components/branches/AddBranchManagerDialog";
import { toast } from "sonner";
import type { Branch } from "@/types";

export default function Branches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setIsLoading(true);
      const data = await branchService.getBranches({ limit: 100 });
      setBranches(data);
    } catch (error: any) {
      console.error("Failed to fetch branches:", error);
      toast.error(error?.data?.detail || "Failed to load branches");
    } finally {
      setIsLoading(false);
    }
  };

  const formatAddress = (branch: Branch) => {
    return `${branch.address}, ${branch.city}`;
  };

  return (
    <DashboardLayout
      title="Branches"
      subtitle="Manage your gym locations and branch operations"
    >
      {/* Header Actions */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-muted-foreground">
          {branches.length} branches across all locations
        </p>
        <div className="flex gap-3">
          <AddBranchManagerDialog onManagerAdded={fetchBranches} />
          <AddBranchDialog onBranchAdded={fetchBranches} />
        </div>
      </div>

      {/* Branch Cards Grid */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          // Loading skeleton
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="stat-card">
              <div className="mb-4 flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-4 w-52" />
                </div>
                <Skeleton className="h-8 w-8" />
              </div>
              <div className="mb-4 flex items-center gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-4 w-32" />
              </div>
              <div className="grid grid-cols-3 gap-4 border-t border-border pt-4">
                <div className="text-center space-y-1">
                  <Skeleton className="h-6 w-12 mx-auto" />
                  <Skeleton className="h-3 w-16 mx-auto" />
                </div>
                <div className="text-center space-y-1">
                  <Skeleton className="h-6 w-12 mx-auto" />
                  <Skeleton className="h-3 w-16 mx-auto" />
                </div>
                <div className="text-center space-y-1">
                  <Skeleton className="h-6 w-12 mx-auto" />
                  <Skeleton className="h-3 w-16 mx-auto" />
                </div>
              </div>
            </div>
          ))
        ) : branches.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-muted-foreground">No branches found</p>
          </div>
        ) : (
          branches.map((branch, index) => (
            <div
              key={branch.id}
              className="stat-card animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {branch.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    {formatAddress(branch)}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon-sm">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View Details</DropdownMenuItem>
                    <DropdownMenuItem>Edit Branch</DropdownMenuItem>
                    <DropdownMenuItem>View Reports</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">
                      Deactivate
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="mb-4 flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={branch.is_active ? "badge-success" : "badge-danger"}
                >
                  {branch.is_active ? "Active" : "Inactive"}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {branch.manager_id
                    ? `Manager ID: ${branch.manager_id}`
                    : "No manager assigned"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-border pt-4">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-primary">
                    <Users className="h-4 w-4" />
                    <span className="font-display text-xl font-bold">
                      --
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Members</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-gym-purple">
                    <Users className="h-4 w-4" />
                    <span className="font-display text-xl font-bold">
                      --
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Trainers</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-1 text-success">
                    <TrendingUp className="h-4 w-4" />
                    <span className="font-display text-xl font-bold">
                      --
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Revenue</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
