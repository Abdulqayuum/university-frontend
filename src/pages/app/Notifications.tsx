import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bell,
  Search,
  CheckCheck,
  AlertTriangle,
  BookOpen,
  Bus,
  UserCheck,
  ClipboardList,
  DollarSign,
  FlaskConical,
  Building2,
  Check,
} from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import {
  Notification,
  NotifModule,
  NotifType,
  MODULE_COLORS,
  MODULE_LABELS,
  TYPE_LABELS,
} from "@/lib/notifications";
import { cn } from "@/lib/utils";


// ─── Icon map ─────────────────────────────────────────────────────────────────

const TYPE_ICON_MAP: Record<NotifType, React.ReactNode> = {
  leave_request:  <UserCheck className="w-4 h-4" />,
  overdue_fine:   <BookOpen className="w-4 h-4" />,
  low_attendance: <AlertTriangle className="w-4 h-4" />,
  fee_overdue:    <Bus className="w-4 h-4" />,
  application:    <ClipboardList className="w-4 h-4" />,
  payment:        <DollarSign className="w-4 h-4" />,
  exam:           <FlaskConical className="w-4 h-4" />,
  complaint:      <Building2 className="w-4 h-4" />,
  system:         <Bell className="w-4 h-4" />,
};

// ─── Single notification row ──────────────────────────────────────────────────

function NotifRow({ n, onRead }: { n: Notification; onRead: (id: string) => void }) {
  const navigate = useNavigate();

  const handleClick = () => {
    onRead(n.id);
    if (n.link) navigate(n.link);
  };

  return (
    <div
      onClick={handleClick}
      className={cn(
        "flex gap-4 p-4 rounded-xl border cursor-pointer transition-all group hover:shadow-sm",
        n.read
          ? "bg-card border-border/50 opacity-80 hover:opacity-100"
          : "bg-primary/5 border-primary/20 hover:bg-primary/8"
      )}
    >
      {/* Type icon */}
      <div className={cn(
        "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border",
        MODULE_COLORS[n.module]
      )}>
        {TYPE_ICON_MAP[n.type]}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-0.5">
          <p className={cn("text-sm text-foreground", !n.read && "font-semibold")}>{n.title}</p>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[11px] text-muted-foreground">{n.time}</span>
            {!n.read && (
              <button
                onClick={(e) => { e.stopPropagation(); onRead(n.id); }}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-muted text-muted-foreground hover:text-foreground"
                title="Mark as read"
              >
                <Check className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{n.body}</p>
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline" className={cn("text-[10px] px-2 py-0 h-4 font-medium", MODULE_COLORS[n.module])}>
            {MODULE_LABELS[n.module]}
          </Badge>
          <Badge variant="outline" className="text-[10px] px-2 py-0 h-4 text-muted-foreground border-border">
            {TYPE_LABELS[n.type]}
          </Badge>
          {!n.read && (
            <span className="ml-auto w-2 h-2 rounded-full bg-primary flex-shrink-0" />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

const ALL_MODULES: { value: NotifModule | "all"; label: string }[] = [
  { value: "all",        label: "All Modules" },
  { value: "hr",         label: "HR" },
  { value: "library",    label: "Library" },
  { value: "attendance", label: "Attendance" },
  { value: "transport",  label: "Transport" },
  { value: "admissions", label: "Admissions" },
  { value: "finance",    label: "Finance" },
  { value: "exams",      label: "Exams" },
  { value: "hostel",     label: "Hostel" },
];

const ALL_TYPES: { value: NotifType | "all"; label: string }[] = [
  { value: "all",           label: "All Types" },
  { value: "leave_request", label: "Leave Request" },
  { value: "overdue_fine",  label: "Overdue Fine" },
  { value: "low_attendance",label: "Low Attendance" },
  { value: "fee_overdue",   label: "Fee Overdue" },
  { value: "application",   label: "Application" },
  { value: "payment",       label: "Payment" },
  { value: "exam",          label: "Exam" },
  { value: "complaint",     label: "Complaint" },
];

export default function NotificationsPage() {
  const { notifications, markRead, markAllRead } = useNotifications();
  const [search, setSearch] = useState("");
  const [moduleFilter, setModuleFilter] = useState<NotifModule | "all">("all");
  const [typeFilter, setTypeFilter] = useState<NotifType | "all">("all");
  const [readFilter, setReadFilter] = useState<"all" | "unread" | "read">("all");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    return notifications
      .filter((n) => {
        const q = search.toLowerCase();
        const matchSearch = !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
        const matchModule = moduleFilter === "all" || n.module === moduleFilter;
        const matchType   = typeFilter   === "all" || n.type   === typeFilter;
        const matchRead   =
          readFilter === "all" ? true :
          readFilter === "unread" ? !n.read :
          n.read;
        return matchSearch && matchModule && matchType && matchRead;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [notifications, search, moduleFilter, typeFilter, readFilter]);

  // Stats per module for the sidebar
  const moduleStats = useMemo(() => {
    const counts: Partial<Record<NotifModule, number>> = {};
    notifications.filter((n) => !n.read).forEach((n) => {
      counts[n.module] = (counts[n.module] ?? 0) + 1;
    });
    return counts;
  }, [notifications]);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Page header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground flex items-center gap-2.5">
              <Bell className="w-6 h-6 text-primary" />
              Notifications
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount > 1 ? "s" : ""}` : "All caught up"} · {notifications.length} total
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead} className="gap-1.5">
              <CheckCheck className="w-3.5 h-3.5" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Mobile read/unread pill strip */}
        <div className="flex gap-2 lg:hidden flex-wrap">
          {(["all","unread","read"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setReadFilter(v)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                readFilter === v
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/50"
              )}
            >
              {v === "all" ? "All" : v === "unread" ? `Unread (${unreadCount})` : "Read"}
            </button>
          ))}
        </div>

        {/* Mobile module chips */}
        <div className="flex gap-2 lg:hidden overflow-x-auto pb-1 scrollbar-thin">
          {ALL_MODULES.map((m) => {
            const count = m.value === "all"
              ? unreadCount
              : (moduleStats[m.value as NotifModule] ?? 0);
            const active = moduleFilter === m.value;
            return (
              <button
                key={m.value}
                onClick={() => setModuleFilter(m.value as NotifModule | "all")}
                className={cn(
                  "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                  active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:border-primary/50"
                )}
              >
                {m.label}
                {count > 0 && (
                  <span className={cn(
                    "text-[9px] font-bold min-w-[14px] h-[14px] flex items-center justify-center rounded-full px-1",
                    active ? "bg-primary-foreground/30 text-primary-foreground" : "bg-muted-foreground/20"
                  )}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex gap-6">
          {/* ── Left: module + status sidebar ── */}
          <div className="hidden lg:block w-52 flex-shrink-0 space-y-4">
            {/* Read status */}
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">Status</p>
              {(["all","unread","read"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setReadFilter(v)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                    readFilter === v
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <span className="capitalize">{v === "all" ? "All notifications" : v}</span>
                  {v === "unread" && unreadCount > 0 && (
                    <span className={cn(
                      "text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1",
                      readFilter === v ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20 text-muted-foreground"
                    )}>
                      {unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* By Module */}
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">By Module</p>
              {ALL_MODULES.map((m) => {
                const count = m.value === "all"
                  ? unreadCount
                  : (moduleStats[m.value as NotifModule] ?? 0);
                return (
                  <button
                    key={m.value}
                    onClick={() => setModuleFilter(m.value as NotifModule | "all")}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors",
                      moduleFilter === m.value
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <span>{m.label}</span>
                    {count > 0 && (
                      <span className={cn(
                        "text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-1",
                        moduleFilter === m.value ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20 text-muted-foreground"
                      )}>
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Right: filters + list ── */}
          <div className="flex-1 min-w-0 space-y-4">
            {/* Filters row */}
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search notifications…"
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v as NotifType | "all")}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ALL_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={readFilter} onValueChange={(v) => setReadFilter(v as "all" | "unread" | "read")}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="unread">Unread</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Results count */}
            <p className="text-xs text-muted-foreground">
              Showing {filtered.length} notification{filtered.length !== 1 ? "s" : ""}
            </p>

            {/* Notification list */}
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Bell className="w-10 h-10 text-muted-foreground/30 mb-3" />
                <p className="text-muted-foreground text-sm">No notifications match your filters</p>
                <button
                  onClick={() => { setSearch(""); setModuleFilter("all"); setTypeFilter("all"); setReadFilter("all"); }}
                  className="text-xs text-primary mt-2 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((n) => (
                  <NotifRow key={n.id} n={n} onRead={markRead} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
