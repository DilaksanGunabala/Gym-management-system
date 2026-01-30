import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";
import { userService } from "@/services/userService";
import { toast } from "sonner";
import type { User, UserStatus } from "@/types";

interface SuspendMemberDialogProps {
  member: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMemberUpdated: () => void;
}

export function SuspendMemberDialog({ member, open, onOpenChange, onMemberUpdated }: SuspendMemberDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSuspend = async () => {
    if (!member) return;

    try {
      setIsLoading(true);
      await userService.updateUser(member.id, { status: "suspended" as UserStatus, is_active: false });
      toast.success(`${member.first_name} ${member.last_name} has been suspended`);
      onOpenChange(false);
      onMemberUpdated();
    } catch (error: any) {
      console.error("Failed to suspend member:", error);
      toast.error(error?.data?.detail || "Failed to suspend member");
    } finally {
      setIsLoading(false);
    }
  };

  const handleActivate = async () => {
    if (!member) return;

    try {
      setIsLoading(true);
      await userService.updateUser(member.id, { status: "active" as UserStatus, is_active: true });
      toast.success(`${member.first_name} ${member.last_name} has been activated`);
      onOpenChange(false);
      onMemberUpdated();
    } catch (error: any) {
      console.error("Failed to activate member:", error);
      toast.error(error?.data?.detail || "Failed to activate member");
    } finally {
      setIsLoading(false);
    }
  };

  if (!member) return null;

  const isSuspended = member.status === "suspended";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${isSuspended ? 'bg-green-500/10' : 'bg-destructive/10'}`}>
              <AlertTriangle className={`h-5 w-5 ${isSuspended ? 'text-green-500' : 'text-destructive'}`} />
            </div>
            <AlertDialogTitle>
              {isSuspended ? "Activate Member" : "Suspend Member"}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="pt-2">
            {isSuspended ? (
              <>
                Are you sure you want to activate <strong>{member.first_name} {member.last_name}</strong>?
                They will be able to log in and access the system again.
              </>
            ) : (
              <>
                Are you sure you want to suspend <strong>{member.first_name} {member.last_name}</strong>?
                They will not be able to log in or access the system until reactivated.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant={isSuspended ? "gym" : "destructive"}
            onClick={isSuspended ? handleActivate : handleSuspend}
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              isSuspended ? "Activate" : "Suspend"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
