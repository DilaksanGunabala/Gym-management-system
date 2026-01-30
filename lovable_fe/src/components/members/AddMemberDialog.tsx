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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Mail, Copy, Check } from "lucide-react";
import { userService, AllowedRole } from "@/services/userService";
import { toast } from "sonner";
import type { UserCreate } from "@/types";

interface CreateUserResponse {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  temporary_password?: string;
  email_sent?: boolean;
}

interface AddMemberDialogProps {
  onMemberAdded: () => void;
}

export function AddMemberDialog({ onMemberAdded }: AddMemberDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [allowedRoles, setAllowedRoles] = useState<AllowedRole[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true); // Start as true since we fetch on mount
  const [createdUser, setCreatedUser] = useState<CreateUserResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState<UserCreate>({
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
    role_id: 4, // Default to Member
  });

  // Fetch allowed roles on component mount to check permissions
  useEffect(() => {
    fetchAllowedRoles();
  }, []);

  const fetchAllowedRoles = async () => {
    try {
      setRolesLoading(true);
      const roles = await userService.getAllowedRoles();
      setAllowedRoles(roles);
      // Set default role to the first allowed role (usually Member)
      if (roles.length > 0) {
        // Prefer Member (id: 4) if available, otherwise use first role
        const memberRole = roles.find(r => r.id === 4);
        setFormData(prev => ({
          ...prev,
          role_id: memberRole?.id ?? roles[0].id
        }));
      }
    } catch (error: any) {
      console.error("Failed to fetch allowed roles:", error);
      toast.error("Failed to load roles");
    } finally {
      setRolesLoading(false);
    }
  };

  const handleChange = (field: keyof UserCreate, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setFormData({
      email: "",
      first_name: "",
      last_name: "",
      phone: "",
      role_id: allowedRoles.find(r => r.id === 4)?.id ?? allowedRoles[0]?.id ?? 4,
    });
    setCreatedUser(null);
    setCopied(false);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Password copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.email || !formData.first_name || !formData.last_name || !formData.phone) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setIsLoading(true);
      const response = await userService.createUser(formData) as CreateUserResponse;

      // Check if password was returned (email not configured)
      if (response.temporary_password) {
        setCreatedUser(response);
        toast.success("User created! Please note the temporary password below.");
      } else {
        toast.success("User added successfully. A temporary password has been sent to their email.");
        setOpen(false);
        resetForm();
      }
      onMemberAdded();
    } catch (error: any) {
      console.error("Failed to add user:", error);
      toast.error(error?.data?.detail || "Failed to add user");
    } finally {
      setIsLoading(false);
    }
  };

  // Don't show the button if user has no permission to create users
  if (allowedRoles.length === 0 && !rolesLoading && !open) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        <Button variant="gym">
          <Plus className="mr-2 h-4 w-4" />
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>
            Create a new user account. A temporary password will be sent to their email.
          </DialogDescription>
        </DialogHeader>

        {createdUser?.temporary_password ? (
          // Show password result screen
          <div className="py-4">
            <div className="mb-4 rounded-lg border border-green-500/20 bg-green-500/10 p-4">
              <p className="mb-2 font-medium text-green-400">User created successfully!</p>
              <p className="text-sm text-muted-foreground">
                Email is not configured. Please share these credentials with the user manually.
              </p>
            </div>

            <div className="space-y-3 rounded-lg border border-border bg-secondary/50 p-4">
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-medium">{createdUser.first_name} {createdUser.last_name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-medium">{createdUser.email}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Temporary Password</p>
                <div className="flex items-center gap-2">
                  <code className="rounded bg-background px-2 py-1 font-mono text-sm">
                    {createdUser.temporary_password}
                  </code>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => copyToClipboard(createdUser.temporary_password!)}
                  >
                    {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-3">
              <Mail className="mt-0.5 h-4 w-4 text-yellow-500" />
              <p className="text-xs text-yellow-200">
                The user must change this password on first login.
              </p>
            </div>

            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="gym"
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
              >
                Done
              </Button>
            </DialogFooter>
          </div>
        ) : rolesLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : allowedRoles.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            You do not have permission to create users.
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="first_name">First Name *</Label>
                  <Input
                    id="first_name"
                    placeholder="John"
                    value={formData.first_name}
                    onChange={(e) => handleChange("first_name", e.target.value)}
                    className="bg-secondary/50"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Last Name *</Label>
                  <Input
                    id="last_name"
                    placeholder="Doe"
                    value={formData.last_name}
                    onChange={(e) => handleChange("last_name", e.target.value)}
                    className="bg-secondary/50"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="john.doe@example.com"
                  value={formData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="bg-secondary/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="bg-secondary/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select
                  value={formData.role_id.toString()}
                  onValueChange={(value) => handleChange("role_id", parseInt(value))}
                >
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {allowedRoles.map((role) => (
                      <SelectItem key={role.id} value={role.id.toString()}>
                        {role.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Info about auto-generated password */}
              <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 p-3">
                <Mail className="mt-0.5 h-5 w-5 text-primary" />
                <div className="text-sm">
                  <p className="font-medium text-foreground">Password will be sent via email</p>
                  <p className="text-muted-foreground">
                    A temporary password will be generated and sent to the user's email address.
                    They will be required to change it on first login.
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" variant="gym" disabled={isLoading}>
                {isLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                ) : (
                  "Add User"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
