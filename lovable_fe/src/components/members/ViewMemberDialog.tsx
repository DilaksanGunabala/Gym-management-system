import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Phone,
  Calendar,
  Building2,
  Shield,
  Clock,
} from "lucide-react";
import type { User } from "@/types";

const ROLE_NAMES: Record<number, string> = {
  1: "Super Admin",
  2: "Branch Manager",
  3: "Trainer",
  4: "Member",
};

const statusColors: Record<string, string> = {
  active: "badge-success",
  inactive: "badge-warning",
  suspended: "badge-danger",
};

interface ViewMemberDialogProps {
  member: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewMemberDialog({ member, open, onOpenChange }: ViewMemberDialogProps) {
  if (!member) return null;

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Member Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Profile Header */}
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gym-gradient text-xl font-bold text-primary-foreground">
              {getInitials(member.first_name, member.last_name)}
            </div>
            <div>
              <h3 className="text-xl font-semibold">
                {member.first_name} {member.last_name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={statusColors[member.status]}>
                  {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                </Badge>
                <Badge variant="secondary">
                  {ROLE_NAMES[member.role_id] || `Role ${member.role_id}`}
                </Badge>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Contact Information
            </h4>
            <div className="grid gap-3">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{member.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{member.phone}</span>
              </div>
            </div>
          </div>

          {/* Account Details */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Account Details
            </h4>
            <div className="grid gap-3">
              <div className="flex items-center gap-3 text-sm">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span>Role: {ROLE_NAMES[member.role_id] || `Role ${member.role_id}`}</span>
              </div>
              {member.branch_id && (
                <div className="flex items-center gap-3 text-sm">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <span>Branch ID: {member.branch_id}</span>
                </div>
              )}
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span>Joined: {formatDate(member.created_at)}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>Last Login: {member.last_login ? formatDate(member.last_login) : "Never"}</span>
              </div>
            </div>
          </div>

          {/* Status Info */}
          <div className="rounded-lg border border-border bg-secondary/30 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Account Status</p>
                <p className="text-xs text-muted-foreground">
                  {member.is_active ? "This account is active and can log in" : "This account is disabled"}
                </p>
              </div>
              <Badge variant="outline" className={member.is_active ? "badge-success" : "badge-danger"}>
                {member.is_active ? "Active" : "Disabled"}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
