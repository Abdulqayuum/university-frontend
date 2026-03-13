import { useState } from "react";
import { AppLayout } from "@/layouts/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import { Megaphone, Bell, Mail, Calendar, Plus, Eye, Lock, Users, BookOpen, Send, X, ChevronDown } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

/* ─── Data ───────────────────────────────────────────────────────────── */
type Audience = "All" | "All Students" | "Faculty & Staff" | "New Students" | "CS Department" | "CS-301" | "CS-302" | "CS-401" | "CS-201";

interface Announcement {
  id: string;
  title: string;
  category: string;
  audience: Audience;
  date: string;
  priority: "high" | "normal";
  status: "published" | "draft";
  channel: "global" | "department" | "course";
}

const ALL_ANNOUNCEMENTS: Announcement[] = [
  { id: "1",  title: "Mid-Semester Exams Schedule Published",         category: "Examination", audience: "All Students",   date: "2025-03-01", priority: "high",   status: "published", channel: "global" },
  { id: "2",  title: "Fee Payment Deadline Extended to March 15",     category: "Finance",     audience: "All Students",   date: "2025-03-03", priority: "high",   status: "published", channel: "global" },
  { id: "3",  title: "University Annual Sports Week 2025",            category: "Events",      audience: "All",            date: "2025-03-05", priority: "normal", status: "published", channel: "global" },
  { id: "4",  title: "Library Working Hours Extended",                category: "Library",     audience: "All",            date: "2025-03-06", priority: "normal", status: "published", channel: "global" },
  { id: "5",  title: "Online Attendance System Maintenance",          category: "IT",          audience: "Faculty & Staff", date: "2025-03-07", priority: "normal", status: "published", channel: "global" },
  { id: "6",  title: "Faculty Senate Meeting — March 12",             category: "Admin",       audience: "Faculty & Staff", date: "2025-03-08", priority: "high",   status: "published", channel: "global" },
  { id: "7",  title: "Hostel Room Allocation Spring 2025",            category: "Hostel",      audience: "New Students",   date: "2025-03-08", priority: "normal", status: "draft",     channel: "global" },
  { id: "8",  title: "CS Department Lab Booking System Online",       category: "IT",          audience: "CS Department",  date: "2025-03-04", priority: "normal", status: "published", channel: "department" },
  { id: "9",  title: "Project Defence Schedule — CS Semester 7",     category: "Examination", audience: "CS Department",  date: "2025-03-06", priority: "high",   status: "published", channel: "department" },
  { id: "10", title: "CS-301: Assignment 3 Deadline Extended",       category: "Course",      audience: "CS-301",         date: "2025-03-05", priority: "high",   status: "published", channel: "course" },
  { id: "11", title: "CS-302: OOP Lab Cancelled on March 10",        category: "Course",      audience: "CS-302",         date: "2025-03-07", priority: "high",   status: "published", channel: "course" },
  { id: "12", title: "CS-401: Database Project Rubric Released",     category: "Course",      audience: "CS-401",         date: "2025-03-08", priority: "normal", status: "published", channel: "course" },
  { id: "13", title: "CS-201: Intro Quiz Rescheduled to March 14",   category: "Course",      audience: "CS-201",         date: "2025-03-08", priority: "normal", status: "published", channel: "course" },
];

const ALL_EVENTS = [
  { id: "1", title: "Annual Convocation 2025",  date: "March 20", time: "10:00 AM", venue: "Main Auditorium", type: "ceremony", audience: "All" },
  { id: "2", title: "Sports Day",               date: "March 22", time: "08:00 AM", venue: "Sports Ground",   type: "event",    audience: "All" },
  { id: "3", title: "Career Fair 2025",         date: "March 25", time: "09:00 AM", venue: "Hall A, B, C",   type: "fair",     audience: "All" },
  { id: "4", title: "Final Exams Begin",        date: "March 15", time: "09:00 AM", venue: "All Halls",       type: "academic", audience: "All" },
  { id: "5", title: "Faculty Development Workshop", date: "March 18", time: "02:00 PM", venue: "Seminar Room 3", type: "event", audience: "Faculty & Staff" },
  { id: "6", title: "CS Dept. Guest Lecture",   date: "March 14", time: "11:00 AM", venue: "CS Auditorium",  type: "academic", audience: "CS Department" },
];

/* ─── Style maps ─────────────────────────────────────────────────────── */
const CATEGORY_COLOR: Record<string, string> = {
  Examination: "bg-error-muted text-error",
  Finance:     "bg-warning-muted text-warning",
  Events:      "bg-success-muted text-success",
  Library:     "bg-info-muted text-info",
  IT:          "bg-primary-muted text-primary",
  Hostel:      "bg-accent-muted text-accent-foreground",
  Admin:       "bg-muted text-muted-foreground",
  Course:      "bg-info-muted text-info",
};

const EVENT_TYPE_COLOR: Record<string, string> = {
  ceremony: "border-l-accent",
  event:    "border-l-success",
  fair:     "border-l-info",
  academic: "border-l-primary",
};

/* ─── Filtering helpers ──────────────────────────────────────────────── */
const STUDENT_AUDIENCES  : Audience[] = ["All", "All Students"];
const FACULTY_COURSES    : Audience[] = ["CS-301", "CS-302", "CS-401", "CS-201"];
const FACULTY_AUDIENCES  : Audience[] = ["All", "All Students", "Faculty & Staff", "CS Department", ...FACULTY_COURSES];

function filterAnnouncements(role: string): Announcement[] {
  if (role === "student")
    return ALL_ANNOUNCEMENTS.filter((a) => STUDENT_AUDIENCES.includes(a.audience) && a.status === "published");
  if (role === "faculty")
    return ALL_ANNOUNCEMENTS.filter((a) => FACULTY_AUDIENCES.includes(a.audience) && a.status === "published");
  if (role === "hod")
    return ALL_ANNOUNCEMENTS.filter((a) => ["All", "All Students", "Faculty & Staff", "CS Department"].includes(a.audience));
  return ALL_ANNOUNCEMENTS;
}

function filterEvents(role: string) {
  if (role === "student") return ALL_EVENTS.filter((e) => e.audience === "All");
  if (role === "faculty" || role === "hod")
    return ALL_EVENTS.filter((e) => ["All", "Faculty & Staff", "CS Department"].includes(e.audience));
  return ALL_EVENTS;
}

function getScopeBanner(role: string): { icon: React.ElementType; text: string; color: string } | null {
  if (role === "student")
    return { icon: Lock, text: "Showing announcements addressed to you or All Students — Spring 2025 · Semester 5", color: "bg-info-muted text-info border-info/20" };
  if (role === "faculty")
    return { icon: BookOpen, text: "Showing announcements for your courses (CS-301, 302, 401, 201) and the Computer Science Department", color: "bg-success-muted text-success border-success/20" };
  if (role === "hod")
    return { icon: Users, text: "Showing all Computer Science Department channels and global notices", color: "bg-primary-muted text-primary border-primary/20" };
  return null;
}

function getStats(role: string, announcements: Announcement[], events: ReturnType<typeof filterEvents>) {
  if (role === "student") return [
    { label: "Notices for You",    value: String(announcements.length),                                                              icon: Megaphone, color: "bg-primary-muted text-primary" },
    { label: "Unread",             value: "3",                                                                                       icon: Bell,      color: "bg-warning-muted text-warning" },
    { label: "Upcoming Events",    value: String(events.length),                                                                     icon: Calendar,  color: "bg-info-muted text-info" },
    { label: "High Priority",      value: String(announcements.filter((a) => a.priority === "high").length),                        icon: Bell,      color: "bg-error-muted text-error" },
  ];
  if (role === "faculty") return [
    { label: "Course Notices",     value: String(announcements.filter((a) => a.channel === "course").length),                       icon: BookOpen,  color: "bg-info-muted text-info" },
    { label: "Dept. Notices",      value: String(announcements.filter((a) => a.channel === "department").length),                   icon: Users,     color: "bg-primary-muted text-primary" },
    { label: "Upcoming Events",    value: String(events.length),                                                                     icon: Calendar,  color: "bg-success-muted text-success" },
    { label: "High Priority",      value: String(announcements.filter((a) => a.priority === "high").length),                        icon: Bell,      color: "bg-error-muted text-error" },
  ];
  return [
    { label: "Active Notices",     value: String(announcements.filter((a) => a.status === "published").length),                     icon: Megaphone, color: "bg-primary-muted text-primary" },
    { label: "Drafts",             value: String(announcements.filter((a) => a.status === "draft").length),                         icon: Mail,      color: "bg-warning-muted text-warning" },
    { label: "Emails Sent",        value: "12,400",                                                                                  icon: Send,      color: "bg-success-muted text-success" },
    { label: "Upcoming Events",    value: String(events.length),                                                                     icon: Calendar,  color: "bg-info-muted text-info" },
  ];
}

/* ─── Audience options per role ─────────────────────────────────────── */
const ADMIN_AUDIENCES = ["All", "All Students", "Faculty & Staff", "New Students", "CS Department", "CS-301", "CS-302", "CS-401", "CS-201"];
const FACULTY_COMPOSE_AUDIENCES = ["CS-301", "CS-302", "CS-401", "CS-201", "CS Department"];
const CATEGORIES_LIST = ["Examination", "Finance", "Events", "Library", "IT", "Hostel", "Admin", "Course"];

/* ─── Compose Modal ──────────────────────────────────────────────────── */
interface ComposeForm {
  title: string;
  body: string;
  audience: string;
  category: string;
  priority: "high" | "normal";
}

function ComposeModal({
  open,
  onClose,
  isFaculty,
  onSend,
  onDraft,
}: {
  open: boolean;
  onClose: () => void;
  isFaculty: boolean;
  onSend: (form: ComposeForm) => void;
  onDraft: (form: ComposeForm) => void;
}) {
  const audienceOptions = isFaculty ? FACULTY_COMPOSE_AUDIENCES : ADMIN_AUDIENCES;
  const [form, setForm] = useState<ComposeForm>({
    title: "",
    body: "",
    audience: audienceOptions[0],
    category: isFaculty ? "Course" : "Events",
    priority: "normal",
  });
  const [errors, setErrors] = useState<Partial<ComposeForm>>({});

  const validate = () => {
    const e: Partial<ComposeForm> = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.body.trim()) e.body = "Message body is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSend = () => { if (validate()) { onSend(form); onClose(); } };
  const handleDraft = () => { if (form.title.trim()) { onDraft(form); onClose(); } };

  const field = (label: string, key: keyof ComposeForm, placeholder: string) => (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1.5">{label}</label>
      <input
        value={form[key] as string}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        placeholder={placeholder}
        className={`w-full px-3 py-2 rounded-lg border text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 transition-all ${errors[key] ? "border-error" : "border-input"}`}
      />
      {errors[key] && <p className="mt-1 text-[11px] text-error">{errors[key]}</p>}
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
              <Send className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-sm font-semibold text-foreground">
                {isFaculty ? "Post Course Notice" : "New Announcement"}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {isFaculty ? "Send a notice to your students or department" : "Broadcast to selected audience channels"}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {field("Notice Title", "title", "e.g. Assignment 3 Deadline Extended")}

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Message Body</label>
            <textarea
              rows={4}
              value={form.body}
              onChange={(e) => setForm({ ...form, body: e.target.value })}
              placeholder="Write the full announcement or notice here…"
              className={`w-full px-3 py-2 rounded-lg border text-sm bg-background text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30 resize-none transition-all ${errors.body ? "border-error" : "border-input"}`}
            />
            {errors.body && <p className="mt-1 text-[11px] text-error">{errors.body}</p>}
            <div className="mt-1 text-[11px] text-muted-foreground text-right">{form.body.length} chars</div>
          </div>

          {/* Audience + Category row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Audience</label>
              <div className="relative">
                <select
                  value={form.audience}
                  onChange={(e) => setForm({ ...form, audience: e.target.value })}
                  className="w-full appearance-none px-3 py-2 pr-8 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {audienceOptions.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1.5">Category</label>
              <div className="relative">
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full appearance-none px-3 py-2 pr-8 rounded-lg border border-input bg-background text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {CATEGORIES_LIST.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-2">Priority</label>
            <div className="flex gap-2">
              {(["normal", "high"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm({ ...form, priority: p })}
                  className={`flex-1 py-2 rounded-lg border text-xs font-medium transition-all capitalize ${
                    form.priority === p
                      ? p === "high"
                        ? "border-error bg-error-muted text-error"
                        : "border-primary bg-primary-muted text-primary"
                      : "border-input bg-background text-muted-foreground hover:bg-muted"
                  }`}
                >
                  {p === "high" ? "🔴 High Priority" : "🔵 Normal"}
                </button>
              ))}
            </div>
          </div>

          {/* Preview strip */}
          {form.title && (
            <div className="p-3 rounded-lg border border-border bg-muted/30">
              <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5 font-semibold">Preview</div>
              <div className="flex items-start gap-2">
                <div className={`mt-1 w-1.5 h-1.5 rounded-full flex-shrink-0 ${form.priority === "high" ? "bg-error" : "bg-muted-foreground"}`} />
                <div>
                  <div className="text-sm font-medium text-foreground">{form.title}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${CATEGORY_COLOR[form.category] || "bg-muted text-muted-foreground"}`}>
                      {form.category}
                    </span>
                    <span className="text-[10px] text-muted-foreground">→ {form.audience}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-border bg-muted/20">
          <button
            onClick={handleDraft}
            disabled={!form.title.trim()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border bg-card text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:pointer-events-none"
          >
            <Mail className="w-3.5 h-3.5" />
            Save as Draft
          </button>
          <div className="flex items-center gap-2">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-border bg-card text-sm text-muted-foreground hover:bg-muted transition-colors">
              Cancel
            </button>
            <button
              onClick={handleSend}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              {isFaculty ? "Post Notice" : "Send Now"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ─── Component ──────────────────────────────────────────────────────── */
export default function Communication() {
  const { role } = useAuth();
  const [composeOpen, setComposeOpen] = useState(false);
  const [notices, setNotices] = useState<Announcement[]>(ALL_ANNOUNCEMENTS);
  const [toast, setToast] = useState<{ msg: string; type: "sent" | "draft" } | null>(null);

  const isAdmin = ["super_admin", "registrar", "admissions_officer", "finance_officer",
                   "exam_officer", "librarian", "hostel_manager", "transport_manager", "hr_manager"].includes(role);
  const isStudent = role === "student";
  const isFaculty = role === "faculty" || role === "hod";

  const announcements = filterAnnouncements(role);
  const displayAnnouncements = role === "student" || role === "faculty"
    ? filterAnnouncements(role)
    : notices.filter(a => !["student", "faculty"].includes(role) || filterAnnouncements(role).some(f => f.id === a.id));

  // For admin, show live notices state; for others, use filtered view
  const visibleAnnouncements = (isAdmin || isFaculty) && role !== "faculty"
    ? notices.filter(a => {
        if (role === "hod") return ["All", "All Students", "Faculty & Staff", "CS Department"].includes(a.audience);
        return true; // admin sees all
      })
    : announcements;

  const events        = filterEvents(role);
  const scopeBanner   = getScopeBanner(role);
  const stats         = getStats(role, isAdmin ? notices : announcements, events);

  const showToast = (msg: string, type: "sent" | "draft") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSend = (form: ComposeForm) => {
    const newNotice: Announcement = {
      id: String(Date.now()),
      title: form.title,
      category: form.category,
      audience: form.audience as Audience,
      date: new Date().toISOString().split("T")[0],
      priority: form.priority,
      status: "published",
      channel: FACULTY_COURSES.includes(form.audience as Audience) ? "course" : form.audience === "CS Department" ? "department" : "global",
    };
    setNotices(prev => [newNotice, ...prev]);
    showToast(`"${form.title}" sent to ${form.audience}`, "sent");
  };

  const handleDraft = (form: ComposeForm) => {
    const newNotice: Announcement = {
      id: String(Date.now()),
      title: form.title,
      category: form.category,
      audience: form.audience as Audience,
      date: new Date().toISOString().split("T")[0],
      priority: form.priority,
      status: "draft",
      channel: FACULTY_COURSES.includes(form.audience as Audience) ? "course" : "global",
    };
    setNotices(prev => [newNotice, ...prev]);
    showToast(`"${form.title}" saved as draft`, "draft");
  };

  return (
    <AppLayout title="Communication">
      <div className="space-y-5">

        {/* Toast */}
        {toast && (
          <div className={`fixed top-4 right-4 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${toast.type === "sent" ? "bg-success-muted text-success border-success/30" : "bg-warning-muted text-warning border-warning/30"}`}>
            {toast.type === "sent" ? <Send className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
            {toast.msg}
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">
              {isStudent ? "My Notices & Events" : isFaculty ? "Course & Department Communication" : "Communication Hub"}
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isStudent ? "Announcements and events relevant to you" : isFaculty ? "Notices for your courses and department" : "All channels — announcements, notices & events"}
            </p>
          </div>
          {(isAdmin || isFaculty) && (
            <button
              onClick={() => setComposeOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
            >
              <Plus className="w-4 h-4" />
              {isFaculty ? "Course Notice" : "New Notice"}
            </button>
          )}
        </div>

        {/* Compose modal */}
        <ComposeModal
          open={composeOpen}
          onClose={() => setComposeOpen(false)}
          isFaculty={isFaculty}
          onSend={handleSend}
          onDraft={handleDraft}
        />

        {/* Scope banner */}
        {scopeBanner && (
          <div className={`flex items-start gap-2.5 px-4 py-2.5 rounded-lg border text-sm ${scopeBanner.color}`}>
            <scopeBanner.icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{scopeBanner.text}</span>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="bg-card rounded-xl border border-border p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xl font-bold text-foreground">{s.value}</div>
                  <div className="text-[11px] text-muted-foreground">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

          {/* Announcements panel */}
          <div className="lg:col-span-2 bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-primary" />
                {isStudent ? "Notices for You" : isFaculty ? "Course & Department Notices" : "All Announcements"}
                <span className="text-[10px] font-medium bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">
                  {visibleAnnouncements.length}
                </span>
              </h3>
              {isAdmin && (
                <div className="flex gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded-full bg-success-muted text-success font-medium">
                    {visibleAnnouncements.filter((a) => a.status === "published").length} published
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                    {visibleAnnouncements.filter((a) => a.status === "draft").length} drafts
                  </span>
                </div>
              )}
            </div>

            {visibleAnnouncements.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">No announcements found.</div>
            ) : (
              <div className="divide-y divide-border">
                {visibleAnnouncements.map((a) => (
                  <div key={a.id} className="px-4 py-3 hover:bg-muted/30 transition-colors flex items-start gap-3">
                    <div className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${a.priority === "high" ? "bg-error" : "bg-muted-foreground"}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-foreground leading-snug">{a.title}</p>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${a.status === "published" ? "bg-success-muted text-success" : "bg-muted text-muted-foreground"}`}>
                          {a.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${CATEGORY_COLOR[a.category] || "bg-muted text-muted-foreground"}`}>
                          {a.category}
                        </span>
                        <span className="text-[10px] text-muted-foreground">→ {a.audience}</span>
                        <span className="text-[10px] text-muted-foreground ml-auto">{a.date}</span>
                      </div>
                    </div>
                    <button className="flex-shrink-0 p-1 rounded hover:bg-primary-muted text-muted-foreground hover:text-primary transition-colors">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Events */}
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4 text-accent" />
                Upcoming Events
              </h3>
              <span className="text-[10px] font-medium bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">{events.length}</span>
            </div>
            <div className="divide-y divide-border">
              {events.map((ev) => (
                <div key={ev.id} className={`px-4 py-3 border-l-2 ${EVENT_TYPE_COLOR[ev.type]} hover:bg-muted/30 transition-colors cursor-pointer`}>
                  <p className="text-sm font-semibold text-foreground">{ev.title}</p>
                  <div className="flex items-center gap-1 mt-1 text-[11px] text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span>{ev.date}</span>
                    <span>·</span>
                    <span>{ev.time}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{ev.venue}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Admin: Channel breakdown */}
        {isAdmin && (
          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="px-4 py-3 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                Channel Breakdown
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border">
              {[
                { label: "Global Channels",     count: notices.filter((a) => a.channel === "global").length,     desc: "All students & staff",   color: "text-primary" },
                { label: "Department Channels",  count: notices.filter((a) => a.channel === "department").length, desc: "Dept.-specific notices", color: "text-info" },
                { label: "Course Channels",      count: notices.filter((a) => a.channel === "course").length,     desc: "Course-level updates",   color: "text-success" },
              ].map((ch) => (
                <div key={ch.label} className="px-5 py-4 text-center">
                  <div className={`text-2xl font-bold ${ch.color}`}>{ch.count}</div>
                  <div className="text-sm font-medium text-foreground mt-0.5">{ch.label}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">{ch.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </AppLayout>
  );
}
