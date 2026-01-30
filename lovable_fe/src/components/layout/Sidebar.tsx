import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  CreditCard,
  CalendarCheck,
  FileBarChart,
  Settings,
  LogOut,
  ChevronLeft,
  Dumbbell,
  UserCog,
  Receipt,
  QrCode,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

const mainNavItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Members", href: "/members", icon: Users },
  { label: "Branches", href: "/branches", icon: Building2 },
  { label: "Memberships", href: "/memberships", icon: CreditCard },
  { label: "Trainers", href: "/trainers", icon: UserCog },
];

const operationsNavItems: NavItem[] = [
  { label: "Attendance", href: "/attendance", icon: CalendarCheck },
  { label: "QR Check-in", href: "/qr-checkin", icon: QrCode },
  { label: "Payments", href: "/payments", icon: Receipt },
  { label: "Reports", href: "/reports", icon: FileBarChart },
];

const bottomNavItems: NavItem[] = [
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const getInitials = () => {
    if (!user) return "U";
    return `${user.first_name?.charAt(0) || ""}${user.last_name?.charAt(0) || ""}`.toUpperCase() || "U";
  };

  const getUserName = () => {
    if (!user) return "User";
    return `${user.first_name} ${user.last_name}`;
  };

  const getRoleName = () => {
    if (!user) return "User";
    switch (user.role_id) {
      case 1: return "Super Admin";
      case 2: return "Branch Manager";
      case 3: return "Trainer";
      case 4: return "Member";
      default: return "User";
    }
  };

  const NavLink = ({ item }: { item: NavItem }) => {
    const isActive = location.pathname === item.href;
    return (
      <Link
        to={item.href}
        className={cn(
          "nav-item group relative",
          isActive && "active"
        )}
      >
        <item.icon className="h-5 w-5 shrink-0" />
        {!collapsed && (
          <>
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/20 px-1.5 text-xs font-medium text-primary">
                {item.badge}
              </span>
            )}
          </>
        )}
        {isActive && (
          <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
        )}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r border-border bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-border px-4">
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gym-gradient">
              <Dumbbell className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-lg font-bold text-foreground">
              GYM
            </span>
          </Link>
        )}
        {collapsed && (
          <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg bg-gym-gradient">
            <Dumbbell className="h-5 w-5 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Collapse Button */}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 z-10 h-6 w-6 rounded-full border border-border bg-card shadow-md hover:bg-secondary"
      >
        <ChevronLeft
          className={cn(
            "h-3 w-3 transition-transform duration-300",
            collapsed && "rotate-180"
          )}
        />
      </Button>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3 scrollbar-thin">
        {/* Main */}
        <div className="space-y-1">
          {!collapsed && (
            <span className="mb-2 block px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Main
            </span>
          )}
          {mainNavItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>

        {/* Operations */}
        <div className="mt-6 space-y-1">
          {!collapsed && (
            <span className="mb-2 block px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Operations
            </span>
          )}
          {operationsNavItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Bottom */}
        <div className="border-t border-border pt-3">
          {bottomNavItems.map((item) => (
            <NavLink key={item.href} item={item} />
          ))}
          <button
            onClick={logout}
            className="nav-item w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </nav>

      {/* User */}
      {!collapsed && (
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-3 rounded-lg bg-secondary/50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gym-gradient text-sm font-bold text-primary-foreground">
              {getInitials()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-medium text-foreground">
                {getUserName()}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {getRoleName()}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
