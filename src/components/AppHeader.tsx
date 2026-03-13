import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import {
  Bell,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Plus,
  CheckCheck,
  AlertTriangle,
  BookOpen,
  Bus,
  UserCheck,
  ClipboardList,
  DollarSign,
  FlaskConical,
  Building2,
  ExternalLink,
  Shuffle,
  Check,
  Sun,
  Moon,
  X,
  GraduationCap,
  Receipt,
} from "lucide-react";
import { AppRole, MOCK_USERS, ROLE_META } from "@/lib/rbac";
import { useNotifications } from "@/hooks/useNotifications";
import { Notification, NotifType, NotifModule, MODULE_COLORS, MODULE_LABELS } from "@/lib/notifications";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  collapsed: boolean;
  onToggle: () => void;
  title: string;
  userName: string;
  userEmail?: string;
  userDepartment?: string;
  userRole: AppRole;
  onRoleSwitch?: (role: AppRole) => void;
  onSignOut?: () => void;
}

const ALL_ROLES = Object.keys(ROLE_META) as AppRole[];

const TYPE_ICON_MAP: Record<NotifType, React.ReactNode> = {
  leave_request: <UserCheck className="w-3.5 h-3.5" />,
  overdue_fine:  <BookOpen className="w-3.5 h-3.5" />,
  low_attendance:<AlertTriangle className="w-3.5 h-3.5" />,
  fee_overdue:   <Bus className="w-3.5 h-3.5" />,
  application:   <ClipboardList className="w-3.5 h-3.5" />,
  payment:       <DollarSign className="w-3.5 h-3.5" />,
  exam:          <FlaskConical className="w-3.5 h-3.5" />,
  complaint:     <Building2 className="w-3.5 h-3.5" />,
  system:        <Bell className="w-3.5 h-3.5" />,
};

function NotifItem({ n, onRead }: { n: Notification; onRead: (id: string) => void }) {
  const navigate = useNavigate();

  const handleClick = () => {
    onRead(n.id);
    if (n.link) navigate(n.link);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "flex gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-muted/60 group",
        !n.read && "bg-primary/5 border-l-2 border-primary"
      )}
    >
      {/* Icon chip */}
      <div className={cn("w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 border", MODULE_COLORS[n.module])}>
        {TYPE_ICON_MAP[n.type]}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-[12px] leading-snug text-foreground", !n.read && "font-medium")}>{n.title}</p>
          <span className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">{n.time}</span>
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed line-clamp-2">{n.body}</p>
        <div className="flex items-center gap-1.5 mt-1">
          <Badge variant="outline" className={cn("text-[9px] px-1.5 py-0 h-4", MODULE_COLORS[n.module])}>
            {MODULE_LABELS[n.module]}
          </Badge>
          {!n.read && (
            <button
              onClick={(e) => { e.stopPropagation(); onRead(n.id); }}
              className="text-[9px] text-primary hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
            >
              Mark read
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AppHeader({ collapsed, onToggle, title, userName, userEmail, userDepartment, userRole, onRoleSwitch, onSignOut }: AppHeaderProps) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const demoRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const preview = notifications.slice(0, 6);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (demoRef.current && !demoRef.current.contains(e.target as Node)) setDemoOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = async () => {
    if (onSignOut) await onSignOut();
    navigate("/auth/login");
  };

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // ── Global search data (all 5 categories) ──
  type SearchResult = { id: string; name: string; sub: string; href: string; icon: React.ComponentType<{ className?: string }>; _group: string };

  const ALL_SEARCH_DATA: Omit<SearchResult, "_group">[] = [
    // Students
    { id: "STU-2021-0001", name: "Ahmed Hassan",       sub: "BSCS · Computer Science",         href: "/app/students",       icon: GraduationCap },
    { id: "STU-2021-0002", name: "Fatima Khan",        sub: "BBA · Business",                   href: "/app/students",       icon: GraduationCap },
    { id: "STU-2022-0045", name: "Omar Farooq",        sub: "BE Civil · Engineering",            href: "/app/students",       icon: GraduationCap },
    { id: "STU-2020-0112", name: "Zara Ahmed",         sub: "MBBS · Medicine",                  href: "/app/students",       icon: GraduationCap },
    { id: "STU-2023-0201", name: "Ali Raza",           sub: "LLB · Law",                        href: "/app/students",       icon: GraduationCap },
    { id: "STU-2022-0087", name: "Sarah Malik",        sub: "BSIT · Computer Science",          href: "/app/students",       icon: GraduationCap },
    { id: "STU-2021-0190", name: "Hassan Ali",         sub: "BE Electrical · Engineering",      href: "/app/students",       icon: GraduationCap },
    { id: "STU-2023-0350", name: "Bilal Khan",         sub: "MBA · Business",                   href: "/app/students",       icon: GraduationCap },
    // HR Employees
    { id: "EMP-001", name: "Prof. Khalid Mehmood",     sub: "HOD · Computer Science",           href: "/app/hr",             icon: UserCheck },
    { id: "EMP-002", name: "Dr. Amna Sheikh",          sub: "Lecturer · Mathematics",           href: "/app/hr",             icon: UserCheck },
    { id: "EMP-003", name: "Mr. Tariq Bashir",         sub: "Admin Officer · HR",               href: "/app/hr",             icon: UserCheck },
    { id: "EMP-004", name: "Ms. Zainab Noor",          sub: "Librarian · Library",              href: "/app/hr",             icon: UserCheck },
    { id: "EMP-005", name: "Dr. Farrukh Alam",         sub: "Associate Prof · Physics",         href: "/app/hr",             icon: UserCheck },
    // Applications
    { id: "APP-2025-0001", name: "Sara Abdullah",      sub: "BSCS · Accepted",                  href: "/app/admissions",     icon: ClipboardList },
    { id: "APP-2025-0002", name: "Hamid Mirza",        sub: "BE Electrical · Under Review",     href: "/app/admissions",     icon: ClipboardList },
    { id: "APP-2025-0003", name: "Nadia Hussain",      sub: "MBBS · Shortlisted",               href: "/app/admissions",     icon: ClipboardList },
    { id: "APP-2025-0007", name: "Mehwish Akhtar",     sub: "MBA · Shortlisted",                href: "/app/admissions",     icon: ClipboardList },
    { id: "APP-2025-0010", name: "Farhan Malik",       sub: "MBA · Accepted",                   href: "/app/admissions",     icon: ClipboardList },
    // Books (Library)
    { id: "ISBN-978-0132350884", name: "Clean Code",                  sub: "Robert C. Martin · Computer Science",  href: "/app/library", icon: BookOpen },
    { id: "ISBN-978-0201633610", name: "Design Patterns",            sub: "Gang of Four · Computer Science",      href: "/app/library", icon: BookOpen },
    { id: "ISBN-978-0596517748", name: "JavaScript: The Good Parts", sub: "Douglas Crockford · Computer Science", href: "/app/library", icon: BookOpen },
    { id: "ISBN-978-0131103627", name: "The C Programming Language", sub: "Kernighan & Ritchie · Engineering",    href: "/app/library", icon: BookOpen },
    { id: "ISBN-978-0743273565", name: "The Great Gatsby",           sub: "F. Scott Fitzgerald · English Lit",    href: "/app/library", icon: BookOpen },
    { id: "ISBN-978-0262033848", name: "Introduction to Algorithms", sub: "Cormen et al. · Mathematics",          href: "/app/library", icon: BookOpen },
    { id: "ISBN-978-0321125217", name: "Domain-Driven Design",       sub: "Eric Evans · Computer Science",        href: "/app/library", icon: BookOpen },
    { id: "ISBN-978-1491950357", name: "Python Data Science Handbook", sub: "Jake VanderPlas · Computer Science", href: "/app/library", icon: BookOpen },
    // Invoices (Finance)
    { id: "INV-2025-0001", name: "Ahmed Hassan",       sub: "BSCS · PKR 85,000 · Paid",         href: "/app/finance/invoices", icon: Receipt },
    { id: "INV-2025-0002", name: "Fatima Khan",        sub: "BBA · PKR 72,000 · Partial",        href: "/app/finance/invoices", icon: Receipt },
    { id: "INV-2025-0003", name: "Omar Farooq",        sub: "BE Civil · PKR 96,000 · Overdue",   href: "/app/finance/invoices", icon: Receipt },
    { id: "INV-2025-0004", name: "Zara Ahmed",         sub: "MBBS · PKR 145,000 · Paid",         href: "/app/finance/invoices", icon: Receipt },
    { id: "INV-2025-0005", name: "Ali Raza",           sub: "LLB · PKR 68,000 · Paid",           href: "/app/finance/invoices", icon: Receipt },
    { id: "INV-2025-0006", name: "Sarah Malik",        sub: "BSIT · PKR 78,000 · Overdue",       href: "/app/finance/invoices", icon: Receipt },
    { id: "INV-2025-0007", name: "Hassan Ali",         sub: "BE EE · PKR 96,000 · Pending",      href: "/app/finance/invoices", icon: Receipt },
    { id: "INV-2025-0008", name: "Bilal Khan",         sub: "MBA · PKR 110,000 · Paid",          href: "/app/finance/invoices", icon: Receipt },
  ];

  const GROUP_ORDER = ["Students", "HR / Employees", "Applications", "Books", "Invoices"];

  const GROUP_FOR_ID = (id: string): string => {
    if (id.startsWith("STU")) return "Students";
    if (id.startsWith("EMP")) return "HR / Employees";
    if (id.startsWith("APP")) return "Applications";
    if (id.startsWith("ISBN")) return "Books";
    if (id.startsWith("INV")) return "Invoices";
    return "Other";
  };

  const q = searchQuery.trim().toLowerCase();
  const searchResults: SearchResult[] = q.length >= 1
    ? ALL_SEARCH_DATA
        .filter(r =>
          r.name.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.sub.toLowerCase().includes(q)
        )
        .map(r => ({ ...r, _group: GROUP_FOR_ID(r.id) }))
    : [];

  // Flat ordered list for keyboard nav
  const grouped = GROUP_ORDER.reduce<Record<string, SearchResult[]>>((acc, g) => {
    const items = searchResults.filter(r => r._group === g);
    if (items.length) acc[g] = items;
    return acc;
  }, {});
  const flatResults: SearchResult[] = GROUP_ORDER.flatMap(g => grouped[g] ?? []);

  const openSearch = useCallback(() => {
    setSearchOpen(true);
    setActiveIndex(-1);
    setTimeout(() => searchInputRef.current?.focus(), 50);
  }, []);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setSearchQuery("");
    setActiveIndex(-1);
  }, []);

  const handleSearchSelect = useCallback((result: SearchResult) => {
    navigate(result.href);
    closeSearch();
  }, [navigate, closeSearch]);

  // ⌘K / Ctrl+K + arrow key navigation
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        openSearch();
        return;
      }
      if (!searchOpen) return;
      if (e.key === "Escape") { closeSearch(); return; }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex(i => {
          const next = Math.min(i + 1, flatResults.length - 1);
          resultRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex(i => {
          const prev = Math.max(i - 1, 0);
          resultRefs.current[prev]?.scrollIntoView({ block: "nearest" });
          return prev;
        });
      }
      if (e.key === "Enter" && activeIndex >= 0 && flatResults[activeIndex]) {
        e.preventDefault();
        handleSearchSelect(flatResults[activeIndex]);
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [searchOpen, flatResults, activeIndex, openSearch, closeSearch, handleSearchSelect]);

  // Reset active index when query changes
  useEffect(() => { setActiveIndex(-1); }, [searchQuery]);

  // renderSearchResults is a plain render function (not a component) to avoid
  // the "Function components cannot be given refs" warning from inline component definitions.
  const renderSearchResults = (maxHeight: string) => {
    let flatIndex = 0;
    return (
      <div className={`overflow-y-auto ${maxHeight}`}>
        {searchQuery.trim().length === 0 && (
          <div className="py-10 text-center text-xs text-muted-foreground space-y-1.5">
            <Search className="w-8 h-8 mx-auto opacity-20 mb-2" />
            <p className="font-medium">Search across all modules</p>
            <p className="text-[10px] opacity-60">Students · Employees · Applications · Books · Invoices</p>
          </div>
        )}
        {searchQuery.trim().length > 0 && searchResults.length === 0 && (
          <div className="py-10 text-center text-xs text-muted-foreground">
            No results for "<span className="font-medium text-foreground">{searchQuery}</span>"
          </div>
        )}
        {Object.entries(grouped).map(([group, items]) => (
          <div key={group}>
            <div className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider bg-muted/40 border-b border-border/50 sticky top-0">
              {group} <span className="opacity-50 font-normal normal-case">({items.length})</span>
            </div>
            {(items as typeof flatResults).map((result) => {
              const Icon = result.icon;
              const idx = flatIndex++;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={result.id}
                  ref={el => { resultRefs.current[idx] = el; }}
                  onClick={() => handleSearchSelect(result)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`w-full flex items-center gap-3 px-3 py-3 transition-colors text-left ${isActive ? "bg-primary/10" : "hover:bg-muted/60"}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isActive ? "bg-primary/20" : "bg-primary/5"}`}>
                    <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-medium truncate ${isActive ? "text-primary" : "text-foreground"}`}>{result.name}</div>
                    <div className="text-xs text-muted-foreground truncate">{result.sub}</div>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono flex-shrink-0 opacity-50">{result.id}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* ── Mobile Full-Screen Search Overlay ── */}
      {searchOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col animate-fade-in">
          {/* Header bar */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-card">
            <Search className="w-5 h-5 text-muted-foreground flex-shrink-0" />
            <input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students, books, invoices…"
              className="flex-1 text-base bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
              autoFocus
            />
            {searchQuery ? (
              <button onClick={() => setSearchQuery("")} className="p-1.5 rounded-md hover:bg-muted text-muted-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            ) : null}
            <button
              onClick={closeSearch}
              className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors font-medium text-sm"
            >
              Cancel
            </button>
          </div>

          {/* Results fill remaining screen */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {renderSearchResults("flex-1")}
            {searchResults.length > 0 && (
              <div className="px-4 py-2.5 border-t border-border bg-card text-xs text-muted-foreground flex items-center justify-between">
                <span>{searchResults.length} result{searchResults.length !== 1 ? "s" : ""}</span>
                <span className="opacity-50">↑↓ navigate · ↵ open</span>
              </div>
            )}
          </div>
        </div>
      )}

    <header className="h-14 bg-card border-b border-border flex items-center px-3 md:px-4 gap-2 md:gap-4 sticky top-0 z-30">
      {/* Sidebar toggle — hidden on mobile (sidebar hidden too) */}
      <button
        onClick={onToggle}
        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex-shrink-0 hidden md:flex"
      >
        {collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
      </button>

      <h1 className="text-sm font-semibold text-foreground truncate max-w-[120px] sm:max-w-none">{title}</h1>

      <div className="flex-1" />

      {/* ── Mobile search icon (visible only on < md) ── */}
      <button
        onClick={openSearch}
        className="md:hidden p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex-shrink-0"
        aria-label="Open search"
      >
        <Search className="w-5 h-5" />
      </button>

      {/* ── Desktop Global Search ── */}
      <div className="relative hidden md:block" ref={searchRef}>
        <div
          onClick={openSearch}
          className="flex items-center gap-2 bg-muted rounded-lg px-3 py-1.5 text-sm text-muted-foreground w-52 cursor-pointer hover:bg-secondary transition-colors"
        >
          <Search className="w-4 h-4 flex-shrink-0" />
          <span className="text-xs flex-1">Search anything…</span>
          <kbd className="text-[10px] border border-border px-1 rounded bg-card">⌘K</kbd>
        </div>

        {searchOpen && (
          <div className="absolute right-0 top-full mt-1 w-[420px] bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-scale-in">
            {/* Search Input */}
            <div className="flex items-center gap-2 px-3 py-2.5 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Students, employees, books, invoices…"
                className="flex-1 text-sm bg-transparent text-foreground placeholder:text-muted-foreground outline-none"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="p-0.5 text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {renderSearchResults("max-h-[400px]")}

            {searchResults.length > 0 && (
              <div className="px-3 py-2 border-t border-border bg-muted/20 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>{searchResults.length} result{searchResults.length !== 1 ? "s" : ""}</span>
                <span className="opacity-60">↑↓ navigate · ↵ open · Esc close</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick Create — icon-only on mobile */}
      <button className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg gradient-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-all flex-shrink-0">
        <Plus className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">New</span>
      </button>

      {/* ── Demo Mode Role Switcher ── */}
      {onRoleSwitch && (
        <div className="relative flex-shrink-0" ref={demoRef}>
          <button
            onClick={() => { setDemoOpen((v) => !v); setNotifOpen(false); setMenuOpen(false); }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-warning/70 bg-warning/10 text-warning hover:bg-warning/20 transition-colors text-xs font-medium"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Demo Mode</span>
            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${demoOpen ? "rotate-180" : ""}`} />
          </button>

          {demoOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-scale-in">
              <div className="px-3 py-2 border-b border-border bg-warning/5">
                <div className="flex items-center gap-1.5">
                  <Shuffle className="w-3 h-3 text-warning" />
                  <span className="text-[11px] font-semibold text-warning uppercase tracking-wide">Demo Mode — Switch Role</span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">Instantly preview any role's dashboard & permissions</p>
              </div>
              <div className="py-1 max-h-[320px] overflow-y-auto">
                {ALL_ROLES.map((r) => {
                  const meta = ROLE_META[r];
                  const mock = MOCK_USERS[r];
                  const isActive = r === userRole;
                  return (
                    <button
                      key={r}
                      onClick={() => { onRoleSwitch(r); setDemoOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-muted group ${isActive ? "bg-primary/5" : ""}`}
                    >
                      <div className={`w-6 h-6 rounded-md gradient-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold flex-shrink-0`}>
                        {mock.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-xs font-medium leading-tight truncate ${isActive ? "text-primary" : "text-foreground"}`}>
                          {meta.label}
                        </div>
                        <div className="text-[10px] text-muted-foreground truncate">{meta.description}</div>
                      </div>
                      {isActive && <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Dark Mode Toggle ── */}
      <button
        onClick={() => setTheme(isDark ? "light" : "dark")}
        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors flex-shrink-0 relative group"
        aria-label="Toggle dark mode"
      >
        <Sun className={`w-5 h-5 transition-all duration-300 absolute ${isDark ? "opacity-100 rotate-0 scale-100" : "opacity-0 rotate-90 scale-50"}`} />
        <Moon className={`w-5 h-5 transition-all duration-300 ${isDark ? "opacity-0 -rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"}`} />
        <span className="sr-only">Toggle theme</span>
      </button>

      {/* ── Notification Bell ── */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => { setNotifOpen((v) => !v); setMenuOpen(false); }}
          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors relative"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 flex items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground px-1">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-full mt-2 w-[380px] bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">Notifications</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-destructive text-destructive-foreground">
                    {unreadCount} unread
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-[11px] text-primary hover:text-primary/80 transition-colors"
                >
                  <CheckCheck className="w-3 h-3" />
                  Mark all read
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-[420px] overflow-y-auto divide-y divide-border/60">
              {preview.length === 0 ? (
                <div className="py-10 text-center text-muted-foreground text-xs">All caught up!</div>
              ) : (
                preview.map((n) => <NotifItem key={n.id} n={n} onRead={markRead} />)
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 border-t border-border bg-muted/30">
              <button
                onClick={() => { setNotifOpen(false); navigate("/app/notifications"); }}
                className="flex items-center justify-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors w-full"
              >
                <ExternalLink className="w-3 h-3" />
                View all {notifications.length} notifications
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => { setMenuOpen((v) => !v); setNotifOpen(false); }}
          className="flex items-center gap-2 hover:bg-muted rounded-lg px-2 py-1.5 transition-colors"
        >
          <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="hidden sm:block text-left">
            <div className="text-xs font-medium text-foreground leading-tight truncate max-w-[100px]">{userName}</div>
            <div className="text-[10px] text-muted-foreground capitalize truncate max-w-[100px]">
              {userDepartment ?? userRole.replace(/_/g, " ")}
            </div>
          </div>
          <ChevronDown className="w-3 h-3 text-muted-foreground hidden sm:block" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-2 w-52 bg-card border border-border rounded-xl shadow-lg z-50 animate-scale-in overflow-hidden">
            <div className="px-3 py-3 border-b border-border">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center text-primary-foreground text-xs font-bold flex-shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-foreground truncate">{userName}</div>
                  {userEmail && <div className="text-[10px] text-muted-foreground truncate">{userEmail}</div>}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {userRole.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
              </span>
              {userDepartment && (
                <div className="text-[10px] text-muted-foreground mt-1">{userDepartment}</div>
              )}
            </div>
            <div className="py-1">
              <button
                onClick={() => { setMenuOpen(false); navigate("/app/settings?tab=account"); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
              >
                <User className="w-3.5 h-3.5 text-muted-foreground" />
                My Profile
              </button>
              <button
                onClick={() => { setMenuOpen(false); navigate("/app/settings"); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-foreground hover:bg-muted transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-muted-foreground" />
                Settings
              </button>
            </div>
            <div className="py-1 border-t border-border">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
    </>
  );
}
