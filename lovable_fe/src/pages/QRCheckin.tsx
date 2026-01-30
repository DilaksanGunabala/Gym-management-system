import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { QrCode, CheckCircle2, AlertCircle, Search
 } from "lucide-react";
import { attendanceService } from "@/services/attendanceService";
import { userService } from "@/services/userService";
import { toast } from "sonner";
import type { Attendance, User } from "@/types";

export default function QRCheckin() {
  const [memberId, setMemberId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [recentCheckins, setRecentCheckins] = useState<Attendance[]>([]);
  const [isLoadingRecent, setIsLoadingRecent] = useState(true);
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    name?: string;
    plan?: string;
    message?: string;
  } | null>(null);

  useEffect(() => {
    fetchRecentCheckins();
  }, []);

  const fetchRecentCheckins = async () => {
    try {
      setIsLoadingRecent(true);
      const today = new Date().toISOString().split("T")[0];
      const data = await attendanceService.getAttendance({
        start_date: today,
        end_date: today,
        limit: 10,
      });
      // Sort by check_in_time descending and take recent ones
      const sortedData = data.sort(
        (a, b) =>
          new Date(b.check_in_time).getTime() - new Date(a.check_in_time).getTime()
      );
      setRecentCheckins(sortedData.slice(0, 5));
    } catch (error: any) {
      console.error("Failed to fetch recent check-ins:", error);
    } finally {
      setIsLoadingRecent(false);
    }
  };

  const handleManualCheckin = async () => {
    if (!memberId) {
      toast.error("Please enter a member ID");
      return;
    }

    const userId = parseInt(memberId.replace(/\D/g, ""));
    if (isNaN(userId)) {
      toast.error("Invalid member ID format");
      return;
    }

    try {
      setIsLoading(true);

      // Get user details first
      let user: User | null = null;
      try {
        user = await userService.getUserById(userId);
      } catch {
        setScanResult({
          success: false,
          message: "Member not found. Please check the ID.",
        });
        return;
      }

      // Perform check-in (default branch 1 for now)
      await attendanceService.checkIn({
        user_id: userId,
        branch_id: user.branch_id || 1,
        check_in_method: "manual",
      });

      setScanResult({
        success: true,
        name: `${user.first_name} ${user.last_name}`,
        plan: `Role ${user.role_id}`,
      });

      toast.success("Check-in successful!");
      setMemberId("");

      // Refresh recent check-ins
      fetchRecentCheckins();
    } catch (error: any) {
      console.error("Check-in failed:", error);
      setScanResult({
        success: false,
        message: error?.data?.detail || "Check-in failed. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const checkInTime = new Date(dateString);
    const diffMs = now.getTime() - checkInTime.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;

    const diffHours = Math.floor(diffMins / 60);
    return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  };

  const getInitials = (user: any) => {
    if (!user) return "??";
    return `${user.first_name?.charAt(0) || ""}${user.last_name?.charAt(0) || ""}`.toUpperCase();
  };

  return (
    <DashboardLayout
      title="QR Check-in"
      subtitle="Scan member QR codes for quick check-in"
    >
      <div className="mx-auto max-w-2xl">
        {/* QR Scanner Area */}
        <div className="mb-8 flex flex-col items-center rounded-2xl border border-border bg-card p-12">
          <div className="mb-6 flex h-48 w-48 items-center justify-center rounded-2xl border-2 border-dashed border-primary/30 bg-secondary/30">
            <div className="text-center">
              <QrCode className="mx-auto mb-3 h-16 w-16 text-primary/50" />
              <p className="text-sm text-muted-foreground">QR Scanner Ready</p>
            </div>
          </div>

          <p className="mb-6 text-center text-muted-foreground">
            Point member's QR code at the camera to check them in
          </p>

          {/* Manual Entry */}
          <div className="w-full max-w-sm">
            <p className="mb-3 text-center text-sm text-muted-foreground">
              Or enter member ID manually:
            </p>
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Enter Member ID (e.g., 1 or MEM001)"
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="bg-secondary/50 pl-9"
                  onKeyDown={(e) => e.key === "Enter" && handleManualCheckin()}
                  disabled={isLoading}
                />
              </div>
              <Button
                variant="gym"
                onClick={handleManualCheckin}
                disabled={isLoading}
              >
                {isLoading ? "..." : "Check In"}
              </Button>
            </div>
          </div>
        </div>

        {/* Scan Result */}
        {scanResult && (
          <div
            className={`animate-scale-in rounded-xl border p-6 ${
              scanResult.success
                ? "border-success/30 bg-success/10"
                : "border-destructive/30 bg-destructive/10"
            }`}
          >
            <div className="flex items-start gap-4">
              {scanResult.success ? (
                <CheckCircle2 className="h-8 w-8 text-success" />
              ) : (
                <AlertCircle className="h-8 w-8 text-destructive" />
              )}
              <div className="flex-1">
                <h3 className="font-display text-lg font-semibold text-foreground">
                  {scanResult.success ? "Check-in Successful!" : "Check-in Failed"}
                </h3>
                {scanResult.success ? (
                  <div className="mt-2 space-y-1">
                    <p className="text-foreground">
                      Welcome,{" "}
                      <span className="font-semibold">{scanResult.name}</span>!
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {scanResult.plan}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-muted-foreground">{scanResult.message}</p>
                )}
              </div>
              <Button variant="ghost" size="sm" onClick={() => setScanResult(null)}>
                Clear
              </Button>
            </div>
          </div>
        )}

        {/* Recent Check-ins */}
        <div className="mt-8">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">
            Recent Check-ins
          </h3>
          <div className="space-y-3">
            {isLoadingRecent ? (
              Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 rounded-lg border border-border bg-card p-4"
                >
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-5 w-5" />
                </div>
              ))
            ) : recentCheckins.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No check-ins today</p>
              </div>
            ) : (
              recentCheckins.map((checkin) => (
                <div
                  key={checkin.id}
                  className="flex items-center gap-4 rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gym-gradient text-sm font-bold text-primary-foreground">
                    {getInitials(checkin.user)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {checkin.user
                        ? `${checkin.user.first_name} ${checkin.user.last_name}`
                        : `User ${checkin.user_id}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {checkin.check_in_method === "qr_code" ? "QR Code" : "Manual"}
                    </p>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatTimeAgo(checkin.check_in_time)}
                  </span>
                  <CheckCircle2 className="h-5 w-5 text-success" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
