import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { userService, AllowedRole } from "@/services/userService";
import { toast } from "sonner";
import type { User, UserUpdate, UserStatus } from "@/types";

const ROLE_NAMES: Record<number, string> = {
  1: "Super Admin",
  2: "Branch Manager",
  3: "Trainer",
  4: "Member",
};

interface EditMemberDialogProps {
  member: User | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMemberUpdated: () => void;
}

export function EditMemberDialog({ member, open, onOpenChange, onMemberUpdated }: EditMemberDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [allowedRoles, setAllowedRoles] = useState<AllowedRole[]>([]);
  const [formData, setFormData] = useState<UserUpdate>({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    role_id: undefined,
    status: undefined,
  });

  // Initialize form data when member changes
  useEffect(() => {
    if (member && open) {
      setFormData({
        first_name: member.first_name,
        last_name: member.last_name,
        email: member.email,
        phone: member.phone,
        role_id: member.role_id,
        status: member.status,
      });
      fetchAllowedRoles();
    }
  }, [member, open]);

  const fetchAllowedRoles = async () => {
    try {
      const roles = await userService.getAllowedRoles();
      setAllowedRoles(roles);
    } catch (error: any) {
      console.error("Failed to fetch allowed roles:", error);
    }
  };

  const handleChange = (field: keyof UserUpdate, value: string | number | UserStatus) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!member) return;

    if (!formData.email || !formData.first_name || !formData.last_name || !formData.phone) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setIsLoading(true);
      await userService.updateUser(member.id, formData);
      toast.success("Member updated successfully");
      onOpenChange(false);
      onMemberUpdated();
    } catch (error: any) {
      console.error("Failed to update member:", error);
      toast.error(error?.data?.detail || "Failed to update member");
    } finally {
      setIsLoading(false);
    }
  };

  if (!member) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Member</DialogTitle>
          <DialogDescription>
            Update member information. Click save when you're done.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit_first_name">First Name *</Label>
                <Input
                  id="edit_first_name"
                  placeholder="John"
                  value={formData.first_name || ""}
                  onChange={(e) => handleChange("first_name", e.target.value)}
                  className="bg-secondary/50"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit_last_name">Last Name *</Label>
                <Input
                  id="edit_last_name"
                  placeholder="Doe"
                  value={formData.last_name || ""}
                  onChange={(e) => handleChange("last_name", e.target.value)}
                  className="bg-secondary/50"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_email">Email *</Label>
              <Input
                id="edit_email"
                type="email"
                placeholder="john.doe@example.com"
                value={formData.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                className="bg-secondary/50"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit_phone">Phone *</Label>
              <Input
                id="edit_phone"
                type="tel"
                placeholder="+91 9876543210"
                value={formData.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="bg-secondary/50"
                required
              />
            </div>

            {allowedRoles.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="edit_role">Role</Label>
                <Select
                  value={formData.role_id?.toString()}
                  onValueChange={(value) => handleChange("role_id", parseInt(value))}
                >
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Show current role even if not in allowed roles */}
                    {!allowedRoles.find(r => r.id === member.role_id) && (
                      <SelectItem key={member.role_id} value={member.role_id.toString()}>
                        {ROLE_NAMES[member.role_id] || `Role ${member.role_id}`} (Current)
                      </SelectItem>
                    )}
                    {allowedRoles.map((role) => (
                      <SelectItem key={role.id} value={role.id.toString()}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="edit_status">Status</Label>
              <Select
                value={formData.status as string}
                onValueChange={(value) => handleChange("status", value as UserStatus)}
              >
                <SelectTrigger className="bg-secondary/50">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" variant="gym" disabled={isLoading}>
              {isLoading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
