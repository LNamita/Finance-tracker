import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  LayoutDashboard, ArrowLeftRight, Target, TrendingUp, Wallet,
  RotateCcw, CalendarDays, Users, Bot, User, LogOut, Sun, Moon,
  ChevronLeft,
} from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarRail, SidebarTrigger, useSidebar,
} from "./ui/sidebar";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import NotificationBell from "./NotificationBell";

const navLinks = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/budgets", label: "Budgets", icon: Target },
  { to: "/goals", label: "Goals", icon: TrendingUp },
  { to: "/networth", label: "Net Worth", icon: Wallet },
  { to: "/recurring", label: "Recurring", icon: RotateCcw },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/family", label: "Family", icon: Users },
  { to: "/ai", label: "AI Assistant", icon: Bot },
];

function SidebarLogoSection() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  return (
    <SidebarHeader className="border-b border-sidebar-border px-3 py-3">
      <div className={`flex items-center gap-2.5 transition-all duration-200 ${collapsed ? "justify-center" : ""}`}>
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 relative"
          style={{ background: "linear-gradient(135deg, #00d4e6, #b44aff)" }}
        >
          <span className="text-white font-bold text-base">F</span>
        </div>
        {!collapsed && (
          <div>
            <span className="text-lg font-extrabold bg-clip-text text-transparent"
              style={{ backgroundImage: "linear-gradient(135deg, #00d4e6, #b44aff)" }}>
              FinTrack
            </span>
            <p className="text-[10px] text-muted-foreground font-medium leading-none mt-0.5">
              Finance Tracker
            </p>
          </div>
        )}
      </div>
    </SidebarHeader>
  );
}

export default function AppSidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const isDark = theme === "dark";

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarLogoSection />

      <SidebarContent>
        <SidebarGroup className="pt-2">
          <SidebarGroupContent>
            <SidebarMenu>
              {navLinks.map((link) => {
                const Icon = link.icon;
                const active = location.pathname === link.to;
                return (
                  <SidebarMenuItem key={link.to}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={link.label}
                    >
                      <Link to={link.to} className="flex items-center gap-2.5">
                        <Icon size={17} />
                        <span>{link.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3 space-y-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Profile">
              <Link to="/profile" className="flex items-center gap-2.5">
                <Avatar size="sm" className="w-6 h-6">
                  <AvatarFallback
                    className="text-xs font-bold text-white"
                    style={{ background: "linear-gradient(135deg, #00d4e6, #b44aff)" }}
                  >
                    {user?.name?.charAt(0)?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-semibold truncate">{user?.name}</span>
                  <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 flex-shrink-0"
            onClick={toggleTheme}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
          </Button>
          <div className="flex-shrink-0">
            <NotificationBell />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-destructive"
            onClick={logout}
            title="Logout"
          >
            <LogOut size={15} />
          </Button>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
