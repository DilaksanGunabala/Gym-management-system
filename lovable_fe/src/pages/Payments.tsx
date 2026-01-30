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
import { Search, CreditCard, Download, Calendar, DollarSign } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { paymentService } from "@/services/paymentService";
import { toast } from "sonner";
import type { Payment, PaymentStatus } from "@/types";

const statusColors: Record<string, string> = {
  completed: "badge-success",
  pending: "badge-warning",
  failed: "badge-danger",
  refunded: "badge-info",
};

const statusLabels: Record<string, string> = {
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
};

const methodLabels: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  upi: "UPI",
  bank_transfer: "Bank Transfer",
};

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      setIsLoading(true);
      const data = await paymentService.getPayments({ limit: 100 });
      setPayments(data);
    } catch (error: any) {
      console.error("Failed to fetch payments:", error);
      toast.error(error?.data?.detail || "Failed to load payments");
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (user: any) => {
    if (!user) return "??";
    return `${user.first_name?.charAt(0) || ""}${user.last_name?.charAt(0) || ""}`.toUpperCase();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch = payment.user
      ? `${payment.user.first_name} ${payment.user.last_name}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      : true;

    const matchesStatus =
      statusFilter === "all" || payment.payment_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Calculate stats
  const todayPayments = payments.filter((p) => {
    const today = new Date().toDateString();
    return new Date(p.payment_date).toDateString() === today;
  });
  const revenueToday = todayPayments.reduce((sum, p) => sum + p.amount, 0);
  const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);
  const pendingCount = payments.filter((p) => p.payment_status === "pending").length;
  const avgTransaction = payments.length > 0 ? Math.round(totalRevenue / payments.length) : 0;

  return (
    <DashboardLayout
      title="Payments"
      subtitle="Track payments and generate invoices"
    >
      {/* Stats */}
      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Revenue Today"
          value={`$${revenueToday.toLocaleString()}`}
          icon={<DollarSign className="h-6 w-6" />}
          description="Today's earnings"
        />
        <StatCard
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString()}`}
          icon={<Calendar className="h-6 w-6" />}
          description="All time"
        />
        <StatCard
          title="Pending Payments"
          value={pendingCount.toString()}
          icon={<CreditCard className="h-6 w-6" />}
          description="Awaiting confirmation"
        />
        <StatCard
          title="Avg. Transaction"
          value={`$${avgTransaction}`}
          icon={<DollarSign className="h-6 w-6" />}
          description="Per payment"
        />
      </div>

      {/* Actions Bar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search payments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-secondary/50 pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32 bg-secondary/50">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button variant="gym">
          <CreditCard className="mr-2 h-4 w-4" />
          Record Payment
        </Button>
      </div>

      {/* Payments Table */}
      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground">Member</TableHead>
              <TableHead className="text-muted-foreground">Transaction ID</TableHead>
              <TableHead className="text-muted-foreground">Description</TableHead>
              <TableHead className="text-muted-foreground">Amount</TableHead>
              <TableHead className="text-muted-foreground">Method</TableHead>
              <TableHead className="text-muted-foreground">Status</TableHead>
              <TableHead className="text-muted-foreground">Date</TableHead>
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
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-3 w-16" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : filteredPayments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center">
                  <p className="text-muted-foreground">No payments found</p>
                </TableCell>
              </TableRow>
            ) : (
              filteredPayments.map((payment) => (
                <TableRow
                  key={payment.id}
                  className="table-row-hover border-border"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gym-gradient text-sm font-bold text-primary-foreground">
                        {getInitials(payment.user)}
                      </div>
                      <div>
                        <span className="font-medium text-foreground">
                          {payment.user
                            ? `${payment.user.first_name} ${payment.user.last_name}`
                            : `User ${payment.user_id}`}
                        </span>
                        <p className="text-sm text-muted-foreground">
                          MEM{String(payment.user_id).padStart(3, "0")}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm text-muted-foreground">
                    {payment.transaction_id || `TXN-${payment.id}`}
                  </TableCell>
                  <TableCell className="text-foreground">
                    {payment.description || "Membership Payment"}
                  </TableCell>
                  <TableCell className="font-display font-semibold text-foreground">
                    ${payment.amount}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {methodLabels[payment.payment_method] || payment.payment_method}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={statusColors[payment.payment_status]}
                    >
                      {statusLabels[payment.payment_status] || payment.payment_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(payment.payment_date)}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon-sm">
                      <Download className="h-4 w-4" />
                    </Button>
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
