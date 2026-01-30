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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, QrCode, Clock, LogIn, LogOut } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { attendanceService } from "@/services/attendanceService";
import { toast } from "sonner";
import type { Attendance } from "@/types";

export default function Attendance() {
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>("all");

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      setIsLoading(true);
      const today = new Date().toISOString().split("T")[0];
      const data = await attendanceService.getAttendance({
        start_date: today,
        end_date: today,
        limit: 100,
      });
      setAttendanceRecords(data);
    } catch (error: any) {
      console.error("Failed to fetch attendance:", error);
      toast.error(error?.data?.detail || "Failed to load attendance records");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckOut = async (attendanceId: number) => {
    try {
      await attendanceService.checkOut({ attendance_id: attendanceId });
      toast.success("Member checked out successfully");
      fetchAttendance(); // Refresh the list
    } catch (error: any) {
      console.error("Failed to check out:", error);
      toast.error(error?.data?.detail || "Failed to check out member");
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const calculateDuration = (checkIn: string, checkOut?: string) => {
    if (!checkOut) return null;
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  const getInitials = (user: any) => {
    if (!user) return "??";
    return `${user.first_name?.charAt(0) || ""}${user.last_name?.charAt(0) || ""}`.toUpperCase();
  };

  const filteredRecords = attendanceRecords.filter((record) => {
    const userName = record.user
      ? `${record.user.first_name} ${record.user.last_name}`.toLowerCase()
      : "";
    const matchesSearch =
      userName.includes(searchQuery.toLowerCase()) ||
      record.user?.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesBranch =
      branchFilter === "all" ||
      record.branch_id === parseInt(branchFilter);

    return matchesSearch && matchesBranch;
  });

  const currentlyIn = filteredRecords.filter((r) => !r.check_out_time).length;
  const totalToday = filteredRecords.length;

  return (
    <DashboardLayout
      title="Attendance"
      subtitle="Track member check-ins and attendance history"
    >
      {/* Stats */}
      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Currently In"
          value={currentlyIn}
          icon={<LogIn className="h-6 w-6" />}
          description="Active in gym"
        />
        <StatCard
          title="Total Check-ins"
          value={totalToday}
          icon={<Clock className="h-6 w-6" />}
          description="Today"
        />
        <StatCard
          title="Avg. Duration"
          value="1h 42m"
          icon={<Clock className="h-6 w-6" />}
          description="Per session"
        />
        <StatCard
          title="Peak Hour"
          value="6-8 AM"
          icon={<Clock className="h-6 w-6" />}
          description="Most busy"
        />
      </div>

      {/* Actions Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-secondary/50 pl-9"
            />
          </div>
          <Select value={branchFilter} onValueChange={setBranchFilter}>
            <SelectTrigger className="w-40 bg-secondary/50">
              <SelectValue placeholder="Branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              <SelectItem value="1">Branch 1</SelectItem>
              <SelectItem value="2">Branch 2</SelectItem>
              <SelectItem value="3">Branch 3</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-3">
          <Button variant="gym-outline">
            <QrCode className="mr-2 h-4 w-4" />
            Scan QR
          </Button>
          <Button variant="gym">
            <LogIn className="mr-2 h-4 w-4" />
            Manual Check-in
          </Button>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Member</TableHead>
              <TableHead className="text-muted-foreground">Member ID</TableHead>
              <TableHead className="text-muted-foreground">Branch</TableHead>
              <TableHead className="text-muted-foreground">Check-in</TableHead>
              <TableHead className="text-muted-foreground">Check-out</TableHead>
              <TableHead className="text-muted-foreground">Duration</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="w-24"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                </TableRow>
              ))
            ) : filteredRecords.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  <p className="text-muted-foreground">No attendance records found</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredRecords.map((record) => (
                <TableRow
                  key={record.id}
                  className="table-row-hover border-border"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gym-gradient text-sm font-bold text-primary-foreground">
                        {getInitials(record.user)}
                      </div>
                      <span className="font-medium text-foreground">
                        {record.user
                          ? `${record.user.first_name} ${record.user.last_name}`
                          : `User ${record.user_id}`}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    MEM{String(record.user_id).padStart(3, "0")}
                  </TableCell>
                  <TableCell className="text-foreground">
                    {record.branch?.name || `Branch ${record.branch_id}`}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-success">
                      <LogIn className="h-4 w-4" />
                      {formatTime(record.check_in_time)}
                    </div>
                  </TableCell>
                  <TableCell>
                    {record.check_out_time ? (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <LogOut className="h-4 w-4" />
                        {formatTime(record.check_out_time)}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-foreground">
                    {calculateDuration(record.check_in_time, record.check_out_time) || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={record.check_out_time ? "badge-info" : "badge-success"}
                    >
                      {record.check_out_time ? "Completed" : "In Gym"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {!record.check_out_time && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCheckOut(record.id)}
                      >
                        <LogOut className="mr-2 h-3.5 w-3.5" />
                        Check-out
                      </Button>
                    )}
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
