import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreVertical,
  Award,
} from "lucide-react";
import { userService } from "@/services/userService";
import { branchService } from "@/services/branchService";
import { AddTrainerDialog } from "@/components/trainers/AddTrainerDialog";
import type { User, Branch } from "@/types";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  active: "badge-success",
  inactive: "badge-danger",
  suspended: "badge-warning",
};

export default function Trainers() {
  const [trainers, setTrainers] = useState<User[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [usersData, branchesData] = await Promise.all([
        userService.getUsers({ role_id: 3, limit: 100 }), // role_id 3 = trainer
        branchService.getBranches({}),
      ]);
      setTrainers(usersData);
      setBranches(branchesData);
    } catch (error) {
      console.error("Failed to fetch trainers:", error);
      toast.error("Failed to load trainers");
    } finally {
      setIsLoading(false);
    }
  };

  const getBranchName = (branchId?: number) => {
    if (!branchId) return "Unassigned";
    const branch = branches.find((b) => b.id === branchId);
    return branch?.name || `Branch ${branchId}`;
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`.toUpperCase();
  };

  const filteredTrainers = trainers.filter((trainer) => {
    const fullName = `${trainer.first_name} ${trainer.last_name}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase()) ||
           trainer.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <DashboardLayout
      title="Trainers"
      subtitle="Manage trainers and their assignments"
    >
      {/* Actions Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search trainers..."
              className="bg-secondary/50 pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <AddTrainerDialog onTrainerAdded={fetchData} />
      </div>

      {/* Trainers Table */}
      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Trainer</TableHead>
              <TableHead className="text-muted-foreground">Phone</TableHead>
              <TableHead className="text-muted-foreground">Branch</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <TableRow key={i} className="border-border">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-40" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : filteredTrainers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No trainers found
                </TableCell>
              </TableRow>
            ) : (
              filteredTrainers.map((trainer) => (
                <TableRow
                  key={trainer.id}
                  className="table-row-hover border-border"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gym-gradient-purple text-sm font-bold text-white">
                        {getInitials(trainer.first_name, trainer.last_name)}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {trainer.first_name} {trainer.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {trainer.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-foreground">{trainer.phone}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-primary" />
                      <span className="text-foreground">{getBranchName(trainer.branch_id)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={statusColors[trainer.status] || "badge-info"}>
                      {trainer.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon-sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Profile</DropdownMenuItem>
                        <DropdownMenuItem>Edit Trainer</DropdownMenuItem>
                        <DropdownMenuItem>Manage Assignments</DropdownMenuItem>
                        <DropdownMenuItem>View Schedule</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </DashboardLayout>
  );
}
