import { useState, useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, ClipboardList, BookOpen, Calendar,
  BarChart3, DollarSign, Library, Bus, Building2, UserCheck,
  Megaphone, Settings, ChevronDown, ChevronRight, GraduationCap,
  FlaskConical, FileText, Shield, LogOut,
} from "lucide-react";

import { AppRole } from "@/lib/rbac";

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  children?: { title: string; url: string }[];
}

/* ── Per-role nav configs ─────────────────────────────────────────── */
const adminNav: NavItem[] = [
  { title: "Dashboard", url: "/app/dashboard", icon: LayoutDashboard },
  { title: "Admissions", url: "/app/admissions", icon: ClipboardList, badge: 24,
    children: [
      { title: "Applications", url: "/app/admissions" },
      { title: "Merit Lists",   url: "/app/admissions/merit" },
      { title: "Enrollment",    url: "/app/admissions/enrollment" },
    ]},
  { title: "Students", url: "/app/students", icon: Users,
    children: [
      { title: "Directory",       url: "/app/students" },
      { title: "Academic Records",url: "/app/students/records" },
    ]},
  { title: "Academics", url: "/app/academics", icon: BookOpen,
    children: [
      { title: "Programs", url: "/app/academics" },
      { title: "Courses",  url: "/app/academics/courses" },
      { title: "Timetable",url: "/app/timetable" },
    ]},
  { title: "Attendance",   url: "/app/attendance",   icon: UserCheck },
  { title: "Examinations", url: "/app/exams",         icon: FlaskConical,
    children: [
      { title: "Schedules",   url: "/app/exams" },
      { title: "Results",     url: "/app/results" },
    ]},
  { title: "Finance", url: "/app/finance", icon: DollarSign, badge: 5,
    children: [
      { title: "Fee Structure", url: "/app/finance" },
      { title: "Invoices",      url: "/app/finance/invoices" },
    ]},
  { title: "Library",        url: "/app/library",       icon: Library },
  { title: "Hostel",         url: "/app/hostel",         icon: Building2 },
  { title: "Transport",      url: "/app/transport",      icon: Bus },
  { title: "HR",             url: "/app/hr",             icon: GraduationCap },
  { title: "Communication",  url: "/app/communication",  icon: Megaphone },
  { title: "Reports",        url: "/app/reports",        icon: BarChart3 },
  { title: "Settings",       url: "/app/settings",       icon: Settings },
];

const studentNav: NavItem[] = [
  { title: "Dashboard",  url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "Timetable",  url: "/app/timetable",    icon: Calendar },
  { title: "Attendance", url: "/app/attendance",   icon: UserCheck },
  { title: "Exams",      url: "/app/exams",        icon: FlaskConical },
  { title: "Results",    url: "/app/results",      icon: FileText },
  { title: "Finance",    url: "/app/finance",      icon: DollarSign, badge: 1 },
  { title: "Library",    url: "/app/library",      icon: Library },
  { title: "Notices",    url: "/app/communication",icon: Megaphone },
  { title: "Settings",   url: "/app/settings",     icon: Settings },
];

const facultyNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",       icon: LayoutDashboard },
  { title: "My Courses",    url: "/app/academics",        icon: BookOpen },
  { title: "Attendance",    url: "/app/attendance",       icon: UserCheck, badge: 3 },
  { title: "Timetable",     url: "/app/timetable",        icon: Calendar },
  { title: "Exams & Grades",url: "/app/exams",            icon: FlaskConical },
  { title: "Students",      url: "/app/students",         icon: Users },
  { title: "Communication", url: "/app/communication",    icon: Megaphone },
  { title: "Reports",       url: "/app/reports",          icon: BarChart3 },
  { title: "Settings",      url: "/app/settings",         icon: Settings },
];

const financeNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "Finance",       url: "/app/finance",      icon: DollarSign, badge: 5 },
  { title: "Students",      url: "/app/students",     icon: Users },
  { title: "Reports",       url: "/app/reports",      icon: BarChart3 },
  { title: "Communication", url: "/app/communication",icon: Megaphone },
  { title: "Settings",      url: "/app/settings",     icon: Settings },
];

const admissionsNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "Admissions",    url: "/app/admissions",   icon: ClipboardList, badge: 24 },
  { title: "Students",      url: "/app/students",     icon: Users },
  { title: "Communication", url: "/app/communication",icon: Megaphone },
  { title: "Settings",      url: "/app/settings",     icon: Settings },
];

const librarianNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "Library",       url: "/app/library",      icon: Library },
  { title: "Students",      url: "/app/students",     icon: Users },
  { title: "Communication", url: "/app/communication",icon: Megaphone },
  { title: "Settings",      url: "/app/settings",     icon: Settings },
];

const hostelNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "Hostel",        url: "/app/hostel",       icon: Building2 },
  { title: "Students",      url: "/app/students",     icon: Users },
  { title: "Communication", url: "/app/communication",icon: Megaphone },
  { title: "Settings",      url: "/app/settings",     icon: Settings },
];

const transportNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "Transport",     url: "/app/transport",    icon: Bus },
  { title: "Students",      url: "/app/students",     icon: Users },
  { title: "Communication", url: "/app/communication",icon: Megaphone },
  { title: "Settings",      url: "/app/settings",     icon: Settings },
];

const hrNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "HR",            url: "/app/hr",           icon: GraduationCap },
  { title: "Reports",       url: "/app/reports",      icon: BarChart3 },
  { title: "Communication", url: "/app/communication",icon: Megaphone },
  { title: "Settings",      url: "/app/settings",     icon: Settings },
];

const examNav: NavItem[] = [
  { title: "Dashboard",     url: "/app/dashboard",    icon: LayoutDashboard },
  { title: "Examinations",  url: "/app/exams",        icon: FlaskConical },
  { title: "Results",       url: "/app/results",      icon: FileText },
  { title: "Students",      url: "/app/students",     icon: Users },
  { title: "Timetable",     url: "/app/timetable",    icon: Calendar },
  { title: "Communication", url: "/app/communication",icon: Megaphone },
  { title: "Settings",      url: "/app/settings",     icon: Settings },
];

function getNavForRole(role: AppRole): NavItem[] {
  switch (role) {
    case "student":           return studentNav;
    case "faculty":           return facultyNav;
    case "finance_officer":   return financeNav;
    case "admissions_officer":return admissionsNav;
    case "librarian":         return librarianNav;
    case "hostel_manager":    return hostelNav;
    case "transport_manager": return transportNav;
    case "hr_manager":        return hrNav;
    case "exam_officer":      return examNav;
    case "registrar":         return adminNav;
    case "hod":               return facultyNav;
    default:                  return adminNav;
  }
}

interface AppSidebarProps {
  collapsed: boolean;
  role: AppRole;
  user?: {
    name: string;
    email: string;
    department?: string;
  } | null;
  onSignOut?: () => void;
}

export function AppSidebar({ collapsed, role, user, onSignOut }: AppSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const nav = getNavForRole(role);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // auto-open group containing current route
    nav.forEach((item) => {
      if (item.children) {
        const isActive = item.children.some((c) => location.pathname.startsWith(c.url));
        if (isActive) setOpenGroups((prev) => ({ ...prev, [item.url]: true }));
      }
    });
  }, [location.pathname]);

  const toggleGroup = (url: string) => {
    setOpenGroups((prev) => ({ ...prev, [url]: !prev[url] }));
  };

  const isItemActive = (item: NavItem) => {
    if (item.children) {
      return item.children.some((c) => location.pathname === c.url) || location.pathname === item.url;
    }
    return location.pathname === item.url;
  };

  return (
    <div
      className={`hidden md:flex fixed left-0 top-0 h-full z-40 flex-col transition-all duration-300 shadow-sidebar ${
        collapsed ? "w-[60px]" : "w-[240px]"
      }`}
      style={{ background: "var(--gradient-sidebar)" }}
    >
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-sidebar-border flex-shrink-0 ${collapsed ? "justify-center" : ""}`}>
        <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center flex-shrink-0">
          <GraduationCap className="w-4 h-4 text-accent-foreground" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-sidebar-foreground leading-tight truncate">UniManage</div>
            <div className="text-[10px] text-sidebar-foreground/50 truncate">University Portal</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-2">
        {nav.map((item) => {
          const active = isItemActive(item);
          const isOpen = openGroups[item.url];
          const Icon = item.icon;

          if (item.children && !collapsed) {
            return (
              <div key={item.url} className="mb-0.5">
                <button
                  onClick={() => toggleGroup(item.url)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all group ${
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="flex-1 text-left truncate text-[13px] font-medium">{item.title}</span>
                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-accent text-accent-foreground min-w-[18px] text-center">
                      {item.badge}
                    </span>
                  )}
                  {isOpen ? (
                    <ChevronDown className="w-3 h-3 flex-shrink-0 opacity-70" />
                  ) : (
                    <ChevronRight className="w-3 h-3 flex-shrink-0 opacity-70" />
                  )}
                </button>
                {isOpen && (
                  <div className="mt-0.5 ml-3 pl-3 border-l border-sidebar-border/50 space-y-0.5">
                    {item.children.map((child) => (
                      <Link
                        key={child.url}
                        to={child.url}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-[12px] transition-colors ${
                          location.pathname === child.url
                            ? "text-accent font-semibold"
                            : "text-sidebar-foreground/70 hover:text-sidebar-accent-foreground"
                        }`}
                      >
                        {child.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.url}
              to={item.url}
              className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-all mb-0.5 group relative ${
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              } ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? item.title : undefined}
            >
              {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-accent rounded-r-full" />}
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && (
                <>
                  <span className="flex-1 truncate text-[13px]">{item.title}</span>
                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-accent text-accent-foreground min-w-[18px] text-center">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
              {collapsed && item.badge && (
                <span className="absolute top-0.5 right-0.5 text-[9px] font-bold w-3.5 h-3.5 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom user card */}
      {!collapsed && user && (
        <div className="px-3 py-3 border-t border-sidebar-border flex-shrink-0">
          <Link
            to="/app/settings?tab=account"
            className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-sidebar-accent/30 transition-colors cursor-pointer group"
          >
            {/* Avatar */}
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-[11px] font-bold flex-shrink-0">
              {user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-semibold text-sidebar-foreground truncate leading-tight">{user.name}</div>
              <div className="text-[10px] text-sidebar-foreground/50 truncate">{user.department ?? user.email}</div>
            </div>
          </Link>
          {/* Role badge + sign out */}
          <div className="mt-1.5 px-2 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: "hsl(var(--accent-muted))", color: "hsl(var(--accent-foreground))" }}>
              <Shield className="w-2.5 h-2.5" />
              {role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
            </span>
            {onSignOut && (
              <button
                onClick={async () => { await onSignOut(); navigate("/auth/login"); }}
                className="flex items-center gap-1 text-[10px] text-sidebar-foreground/50 hover:text-destructive transition-colors px-1 py-0.5 rounded"
                title="Sign out"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign out</span>
              </button>
            )}
          </div>
        </div>
      )}
      {!collapsed && !user && (
        <div className="px-3 py-3 border-t border-sidebar-border flex-shrink-0">
          <div className="text-[10px] font-medium text-sidebar-foreground/40 uppercase tracking-wider mb-1">Signed in as</div>
          <div className="text-[11px] text-accent font-semibold capitalize">
            {role.replace(/_/g, " ")}
          </div>
        </div>
      )}
      {/* Collapsed: just sign-out icon */}
      {collapsed && onSignOut && (
        <div className="px-2 py-3 border-t border-sidebar-border flex-shrink-0 flex justify-center">
          <button
            onClick={async () => { await onSignOut(); navigate("/auth/login"); }}
            className="p-2 rounded-lg text-sidebar-foreground/50 hover:text-destructive hover:bg-sidebar-accent/30 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
