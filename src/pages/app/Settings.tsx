import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { AppLayout } from "@/layouts/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Building2,
  CalendarDays,
  GraduationCap,
  Users,
  Upload,
  Plus,
  Trash2,
  Edit3,
  Save,
  Check,
  X,
  Palette,
  Globe,
  Phone,
  Mail,
  MapPin,
  Shield,
  UserCog,
  UserCircle,
  Lock,
  Loader2,
  KeyRound,
  Bell,
  BellOff,
  Sun,
  Moon,
  Monitor,
  DollarSign,
  FlaskConical,
  UserCheck,
  ClipboardList,
  BookOpen,
  Home,
  Bus,
  AlertTriangle,
  Eye,
  EyeOff,
} from "lucide-react";
import { NotifModule, MODULE_LABELS } from "@/lib/notifications";
import { useNotifications, NotifPrefs } from "@/hooks/useNotifications";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/hooks/useAuth";

// ─── University Profile ────────────────────────────────────────────────────
function UniversityProfile() {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: "University of Excellence",
    shortName: "UoE",
    tagline: "Shaping Minds, Building Futures",
    website: "https://www.uoe.edu.pk",
    email: "info@uoe.edu.pk",
    phone: "+92 51 111-000-001",
    address: "University Road, Islamabad, Pakistan",
    established: "1985",
    accreditation: "HEC Recognized",
  });
  const [colors, setColors] = useState({
    primary: "#1e3a5f",
    accent: "#d4a017",
    secondary: "#2d6a4f",
  });

  const handleSave = () => {
    toast({ title: "Settings saved", description: "University profile updated successfully." });
  };

  return (
    <div className="space-y-6">
      {/* Logo & Branding */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="w-4 h-4 text-primary" /> Logo & Identity
          </CardTitle>
          <CardDescription>Upload your university logo and set brand identity</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              {/* Logo Preview */}
            <div className="flex-shrink-0">
              <div
                className="w-28 h-28 rounded-2xl flex items-center justify-center border-2 border-dashed border-border relative overflow-hidden"
                style={{ background: "hsl(var(--muted))" }}
              >
                <div className="text-center">
                  <GraduationCap className="w-10 h-10 mx-auto text-primary mb-1" />
                  <span className="text-[10px] text-muted-foreground font-semibold">UoE</span>
                </div>
              </div>
              <Button variant="outline" size="sm" className="mt-2 w-28 text-xs gap-1.5">
                <Upload className="w-3 h-3" /> Upload Logo
              </Button>
            </div>
            {/* Favicon */}
            <div className="flex-shrink-0">
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center border-2 border-dashed border-border"
                style={{ background: "hsl(var(--muted))" }}
              >
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <Button variant="outline" size="sm" className="mt-2 w-16 text-xs gap-1 px-1">
                <Upload className="w-3 h-3" /> Favicon
              </Button>
            </div>
            <div className="flex-1 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs mb-1 block">Full University Name</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">Short Name / Abbreviation</Label>
                  <Input
                    value={form.shortName}
                    onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs mb-1 block">Tagline / Motto</Label>
                <Input
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs mb-1 block">Established Year</Label>
                  <Input
                    value={form.established}
                    onChange={(e) => setForm({ ...form, established: e.target.value })}
                    className="h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">Accreditation</Label>
                  <Input
                    value={form.accreditation}
                    onChange={(e) => setForm({ ...form, accreditation: e.target.value })}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" /> Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs mb-1 flex items-center gap-1">
              <Globe className="w-3 h-3" /> Website
            </Label>
            <Input
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="h-9 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs mb-1 flex items-center gap-1">
              <Mail className="w-3 h-3" /> Official Email
            </Label>
            <Input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-9 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs mb-1 flex items-center gap-1">
              <Phone className="w-3 h-3" /> Phone
            </Label>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="h-9 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Address
            </Label>
            <Input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="h-9 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Brand Colors */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="w-4 h-4 text-primary" /> Brand Colors
          </CardTitle>
          <CardDescription>Set the institutional color palette used in documents and portals</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { key: "primary", label: "Primary Color", hint: "Main brand color (navy/blue)" },
              { key: "accent", label: "Accent Color", hint: "Highlight color (gold/yellow)" },
              { key: "secondary", label: "Secondary Color", hint: "Supporting color (green)" },
            ].map(({ key, label, hint }) => (
              <div key={key} className="space-y-2">
                <Label className="text-xs font-medium">{label}</Label>
                <div className="flex items-center gap-2">
                  <div
                    className="w-10 h-10 rounded-lg border border-border cursor-pointer flex-shrink-0 shadow-sm"
                    style={{ background: colors[key as keyof typeof colors] }}
                  />
                  <Input
                    type="color"
                    value={colors[key as keyof typeof colors]}
                    onChange={(e) => setColors({ ...colors, [key]: e.target.value })}
                    className="h-10 w-full cursor-pointer p-1"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">{hint}</p>
              </div>
            ))}
          </div>
          {/* Live preview */}
          <div className="mt-4 p-4 rounded-xl border" style={{ background: "hsl(var(--muted))" }}>
            <p className="text-xs text-muted-foreground mb-2 font-medium">LIVE PREVIEW</p>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg" style={{ background: colors.primary }} />
              <div className="flex-1 h-2 rounded-full" style={{ background: colors.primary }} />
              <div
                className="px-3 py-1 rounded-full text-xs font-bold"
                style={{ background: colors.accent, color: colors.primary }}
              >
                {form.shortName}
              </div>
              <div className="w-6 h-6 rounded-full" style={{ background: colors.secondary }} />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="gap-2">
          <Save className="w-4 h-4" /> Save University Profile
        </Button>
      </div>
    </div>
  );
}

// ─── Academic Calendar ─────────────────────────────────────────────────────
interface AcadEvent {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  type: "semester" | "exam" | "holiday" | "event" | "registration";
}

const INITIAL_EVENTS: AcadEvent[] = [
  { id: "1", title: "Fall Semester 2024", startDate: "2024-09-01", endDate: "2025-01-15", type: "semester" },
  { id: "2", title: "Spring Semester 2025", startDate: "2025-02-01", endDate: "2025-06-30", type: "semester" },
  { id: "3", title: "Mid-Term Exams – Fall", startDate: "2024-11-04", endDate: "2024-11-08", type: "exam" },
  { id: "4", title: "Final Exams – Fall", startDate: "2025-01-06", endDate: "2025-01-15", type: "exam" },
  { id: "5", title: "Mid-Term Exams – Spring", startDate: "2025-04-07", endDate: "2025-04-11", type: "exam" },
  { id: "6", title: "Final Exams – Spring", startDate: "2025-06-16", endDate: "2025-06-28", type: "exam" },
  { id: "7", title: "Eid-ul-Fitr Break", startDate: "2025-03-31", endDate: "2025-04-04", type: "holiday" },
  { id: "8", title: "Independence Day", startDate: "2025-08-14", endDate: "2025-08-14", type: "holiday" },
  { id: "9", title: "Spring Convocation", startDate: "2025-07-15", endDate: "2025-07-15", type: "event" },
  { id: "10", title: "Fall Registration Open", startDate: "2024-08-01", endDate: "2024-08-31", type: "registration" },
];

const EVENT_TYPE_META: Record<AcadEvent["type"], { color: string; bg: string; label: string }> = {
  semester: { color: "hsl(var(--primary))", bg: "hsl(var(--primary-muted))", label: "Semester" },
  exam: { color: "hsl(var(--error))", bg: "hsl(var(--error-muted))", label: "Exam Period" },
  holiday: { color: "hsl(var(--success))", bg: "hsl(var(--success-muted))", label: "Holiday" },
  event: { color: "hsl(var(--accent-foreground))", bg: "hsl(var(--accent-muted))", label: "Event" },
  registration: { color: "hsl(var(--info))", bg: "hsl(var(--info-muted))", label: "Registration" },
};

function AcademicCalendar() {
  const { toast } = useToast();
  const [events, setEvents] = useState<AcadEvent[]>(INITIAL_EVENTS);
  const [showDialog, setShowDialog] = useState(false);
  const [editEvent, setEditEvent] = useState<AcadEvent | null>(null);
  const [form, setForm] = useState<Omit<AcadEvent, "id">>({
    title: "",
    startDate: "",
    endDate: "",
    type: "semester",
  });

  const openAdd = () => {
    setEditEvent(null);
    setForm({ title: "", startDate: "", endDate: "", type: "semester" });
    setShowDialog(true);
  };

  const openEdit = (ev: AcadEvent) => {
    setEditEvent(ev);
    setForm({ title: ev.title, startDate: ev.startDate, endDate: ev.endDate, type: ev.type });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!form.title || !form.startDate || !form.endDate) return;
    if (editEvent) {
      setEvents(events.map((e) => (e.id === editEvent.id ? { ...e, ...form } : e)));
      toast({ title: "Event updated" });
    } else {
      setEvents([...events, { id: Date.now().toString(), ...form }]);
      toast({ title: "Event added" });
    }
    setShowDialog(false);
  };

  const handleDelete = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
    toast({ title: "Event removed" });
  };

  const grouped = {
    semester: events.filter((e) => e.type === "semester"),
    exam: events.filter((e) => e.type === "exam"),
    holiday: events.filter((e) => e.type === "holiday"),
    event: events.filter((e) => e.type === "event"),
    registration: events.filter((e) => e.type === "registration"),
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Academic Calendar 2024–25</h3>
          <p className="text-xs text-muted-foreground">{events.length} events configured</p>
        </div>
        <Button size="sm" className="gap-2" onClick={openAdd}>
          <Plus className="w-4 h-4" /> Add Event
        </Button>
      </div>

      {(Object.keys(grouped) as AcadEvent["type"][]).map((type) => (
        <Card key={type}>
          <CardHeader className="py-3 px-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <span
                className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                style={{
                  background: EVENT_TYPE_META[type].bg,
                  color: EVENT_TYPE_META[type].color,
                }}
              >
                {EVENT_TYPE_META[type].label}
              </span>
              <span className="text-muted-foreground font-normal text-xs">({grouped[type].length})</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            {grouped[type].length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">No events configured.</p>
            ) : (
              <div className="space-y-2">
                {grouped[type].map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg border"
                    style={{ background: "hsl(var(--muted))" }}
                  >
                    <div
                      className="w-1 self-stretch rounded-full flex-shrink-0"
                      style={{ background: EVENT_TYPE_META[ev.type].color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{ev.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {ev.startDate} → {ev.endDate}
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(ev)}>
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => handleDelete(ev.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editEvent ? "Edit Event" : "Add Calendar Event"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div>
              <Label className="text-xs mb-1 block">Event Title</Label>
              <Input
                placeholder="e.g. Fall Semester 2025"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="h-9 text-sm"
              />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Event Type</Label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v as AcadEvent["type"] })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(EVENT_TYPE_META) as AcadEvent["type"][]).map((t) => (
                    <SelectItem key={t} value={t}>
                      {EVENT_TYPE_META[t].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Start Date</Label>
                <Input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs mb-1 block">End Date</Label>
                <Input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSave} className="gap-2">
              <Save className="w-3.5 h-3.5" /> {editEvent ? "Update" : "Add Event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Grading System ────────────────────────────────────────────────────────
interface GradeRow {
  id: string;
  grade: string;
  minMarks: number;
  maxMarks: number;
  gradePoints: number;
  description: string;
}

const INITIAL_GRADES: GradeRow[] = [
  { id: "1", grade: "A+", minMarks: 90, maxMarks: 100, gradePoints: 4.0, description: "Outstanding" },
  { id: "2", grade: "A", minMarks: 85, maxMarks: 89, gradePoints: 4.0, description: "Excellent" },
  { id: "3", grade: "A-", minMarks: 80, maxMarks: 84, gradePoints: 3.7, description: "Very Good" },
  { id: "4", grade: "B+", minMarks: 75, maxMarks: 79, gradePoints: 3.3, description: "Good" },
  { id: "5", grade: "B", minMarks: 70, maxMarks: 74, gradePoints: 3.0, description: "Above Average" },
  { id: "6", grade: "B-", minMarks: 65, maxMarks: 69, gradePoints: 2.7, description: "Average" },
  { id: "7", grade: "C+", minMarks: 60, maxMarks: 64, gradePoints: 2.3, description: "Below Average" },
  { id: "8", grade: "C", minMarks: 55, maxMarks: 59, gradePoints: 2.0, description: "Satisfactory" },
  { id: "9", grade: "C-", minMarks: 50, maxMarks: 54, gradePoints: 1.7, description: "Pass" },
  { id: "10", grade: "D", minMarks: 45, maxMarks: 49, gradePoints: 1.0, description: "Minimum Pass" },
  { id: "11", grade: "F", minMarks: 0, maxMarks: 44, gradePoints: 0.0, description: "Fail" },
];

function GradingSystem() {
  const { toast } = useToast();
  const [grades, setGrades] = useState<GradeRow[]>(INITIAL_GRADES);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<GradeRow>>({});
  const [attendanceThreshold, setAttendanceThreshold] = useState(75);
  const [passingGrade, setPassingGrade] = useState("C-");
  const [cgpaScale, setCgpaScale] = useState("4.0");
  const [showGPAPreview, setShowGPAPreview] = useState(false);
  const [previewMarks, setPreviewMarks] = useState(78);

  const startEdit = (row: GradeRow) => {
    setEditingId(row.id);
    setEditValues({ ...row });
  };

  const saveEdit = () => {
    setGrades(grades.map((g) => (g.id === editingId ? { ...g, ...editValues } : g)));
    setEditingId(null);
    toast({ title: "Grade updated" });
  };

  const previewGrade = grades.find(
    (g) => previewMarks >= g.minMarks && previewMarks <= g.maxMarks
  );

  return (
    <div className="space-y-6">
      {/* Policy Config */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" /> Grading Policy
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <Label className="text-xs mb-1 block">CGPA Scale</Label>
            <Select value={cgpaScale} onValueChange={setCgpaScale}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4.0">4.0 Scale</SelectItem>
                <SelectItem value="5.0">5.0 Scale</SelectItem>
                <SelectItem value="10.0">10.0 Scale</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs mb-1 block">Minimum Passing Grade</Label>
            <Select value={passingGrade} onValueChange={setPassingGrade}>
              <SelectTrigger className="h-9 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {grades.map((g) => (
                  <SelectItem key={g.id} value={g.grade}>{g.grade} ({g.minMarks}%)</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs mb-1 block">Attendance Threshold (%)</Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={attendanceThreshold}
                onChange={(e) => setAttendanceThreshold(Number(e.target.value))}
                min={50}
                max={100}
                className="h-9 text-sm"
              />
              <span className="text-sm font-medium text-muted-foreground">%</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* GPA Preview Calculator */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-primary" /> GPA Preview Calculator
          </CardTitle>
          <CardDescription>Test marks against the grading scale</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1 max-w-xs">
              <Label className="text-xs mb-1 block">Enter Marks (0–100)</Label>
              <Input
                type="number"
                value={previewMarks}
                onChange={(e) => setPreviewMarks(Number(e.target.value))}
                min={0}
                max={100}
                className="h-9 text-sm"
              />
            </div>
            {previewGrade && (
              <div className="flex gap-3 mt-4">
                <div className="text-center px-4 py-2 rounded-xl" style={{ background: "hsl(var(--primary-muted))" }}>
                  <div className="text-2xl font-bold" style={{ color: "hsl(var(--primary))" }}>
                    {previewGrade.grade}
                  </div>
                  <div className="text-[10px] text-muted-foreground">Grade</div>
                </div>
                <div className="text-center px-4 py-2 rounded-xl" style={{ background: "hsl(var(--accent-muted))" }}>
                  <div className="text-2xl font-bold" style={{ color: "hsl(var(--accent-foreground))" }}>
                    {previewGrade.gradePoints.toFixed(1)}
                  </div>
                  <div className="text-[10px] text-muted-foreground">GP</div>
                </div>
                <div className="text-center px-4 py-2 rounded-xl" style={{ background: "hsl(var(--muted))" }}>
                  <div className="text-sm font-semibold mt-1">{previewGrade.description}</div>
                  <div className="text-[10px] text-muted-foreground">{previewGrade.minMarks}–{previewGrade.maxMarks}%</div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Grade Table */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Grade Scale Table</CardTitle>
            <CardDescription>Click the edit icon on any row to modify</CardDescription>
          </div>
          <Button size="sm" variant="outline" className="gap-2" onClick={() => toast({ title: "Changes saved!" })}>
            <Save className="w-3.5 h-3.5" /> Save Scale
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "hsl(var(--muted))" }}>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Grade</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Min %</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Max %</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Grade Points</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Description</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {grades.map((row, i) => {
                  const isEditing = editingId === row.id;
                  return (
                    <tr
                      key={row.id}
                      className="border-t border-border hover:bg-muted/40 transition-colors"
                    >
                      <td className="px-4 py-2.5">
                        {isEditing ? (
                          <Input
                            value={editValues.grade}
                            onChange={(e) => setEditValues({ ...editValues, grade: e.target.value })}
                            className="h-7 w-14 text-sm font-bold"
                          />
                        ) : (
                          <span
                            className="px-2 py-0.5 rounded font-bold text-xs"
                            style={{
                              background: row.gradePoints >= 3.0
                                ? "hsl(var(--success-muted))"
                                : row.gradePoints >= 2.0
                                ? "hsl(var(--warning-muted))"
                                : "hsl(var(--error-muted))",
                              color: row.gradePoints >= 3.0
                                ? "hsl(var(--success))"
                                : row.gradePoints >= 2.0
                                ? "hsl(var(--warning))"
                                : "hsl(var(--error))",
                            }}
                          >
                            {row.grade}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {isEditing ? (
                          <Input
                            type="number"
                            value={editValues.minMarks}
                            onChange={(e) => setEditValues({ ...editValues, minMarks: Number(e.target.value) })}
                            className="h-7 w-16 text-sm"
                          />
                        ) : (
                          <span className="text-muted-foreground">{row.minMarks}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {isEditing ? (
                          <Input
                            type="number"
                            value={editValues.maxMarks}
                            onChange={(e) => setEditValues({ ...editValues, maxMarks: Number(e.target.value) })}
                            className="h-7 w-16 text-sm"
                          />
                        ) : (
                          <span className="text-muted-foreground">{row.maxMarks}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {isEditing ? (
                          <Input
                            type="number"
                            step="0.1"
                            value={editValues.gradePoints}
                            onChange={(e) => setEditValues({ ...editValues, gradePoints: Number(e.target.value) })}
                            className="h-7 w-16 text-sm"
                          />
                        ) : (
                          <span className="font-semibold">{row.gradePoints.toFixed(1)}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {isEditing ? (
                          <Input
                            value={editValues.description}
                            onChange={(e) => setEditValues({ ...editValues, description: e.target.value })}
                            className="h-7 text-sm"
                          />
                        ) : (
                          <span className="text-muted-foreground">{row.description}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5">
                        {isEditing ? (
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-success" onClick={saveEdit}>
                              <Check className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingId(null)}>
                              <X className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => startEdit(row)}>
                            <Edit3 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── User Role Management ──────────────────────────────────────────────────
interface RoleUser {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  status: "active" | "suspended" | "pending";
  lastLogin: string;
  avatar: string;
}

const ROLE_LIST = [
  "super_admin", "registrar", "admissions_officer", "finance_officer",
  "exam_officer", "hod", "faculty", "student", "parent",
  "librarian", "hostel_manager", "transport_manager", "hr_manager", "helpdesk",
];

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin", registrar: "Registrar",
  admissions_officer: "Admissions Officer", finance_officer: "Finance Officer",
  exam_officer: "Exam Officer", hod: "Head of Department", faculty: "Faculty",
  student: "Student", parent: "Parent", librarian: "Librarian",
  hostel_manager: "Hostel Manager", transport_manager: "Transport Manager",
  hr_manager: "HR Manager", helpdesk: "Help Desk",
};

const MOCK_USERS: RoleUser[] = [
  { id: "1", name: "Dr. Amina Siddiqui", email: "amina.s@uoe.edu.pk", role: "super_admin", department: "Administration", status: "active", lastLogin: "2025-03-08", avatar: "AS" },
  { id: "2", name: "Prof. Tariq Rehman", email: "tariq.r@uoe.edu.pk", role: "hod", department: "Computer Science", status: "active", lastLogin: "2025-03-07", avatar: "TR" },
  { id: "3", name: "Ms. Sara Khan", email: "sara.k@uoe.edu.pk", role: "admissions_officer", department: "Admissions", status: "active", lastLogin: "2025-03-08", avatar: "SK" },
  { id: "4", name: "Mr. Bilal Ahmed", email: "bilal.a@uoe.edu.pk", role: "finance_officer", department: "Finance", status: "active", lastLogin: "2025-03-06", avatar: "BA" },
  { id: "5", name: "Dr. Nadia Malik", email: "nadia.m@uoe.edu.pk", role: "faculty", department: "Mathematics", status: "active", lastLogin: "2025-03-08", avatar: "NM" },
  { id: "6", name: "Ali Hassan", email: "ali.h@uoe.edu.pk", role: "student", department: "Computer Science", status: "active", lastLogin: "2025-03-08", avatar: "AH" },
  { id: "7", name: "Fatima Zahra", email: "fatima.z@uoe.edu.pk", role: "student", department: "Business Admin", status: "suspended", lastLogin: "2025-02-20", avatar: "FZ" },
  { id: "8", name: "Mr. Usman Ali", email: "usman.a@uoe.edu.pk", role: "librarian", department: "Library", status: "active", lastLogin: "2025-03-07", avatar: "UA" },
  { id: "9", name: "Ms. Hina Qureshi", email: "hina.q@uoe.edu.pk", role: "exam_officer", department: "Examinations", status: "active", lastLogin: "2025-03-05", avatar: "HQ" },
  { id: "10", name: "New Faculty Member", email: "new.faculty@uoe.edu.pk", role: "faculty", department: "Physics", status: "pending", lastLogin: "—", avatar: "NF" },
];

const STATUS_META = {
  active: { label: "Active", color: "hsl(var(--success))", bg: "hsl(var(--success-muted))" },
  suspended: { label: "Suspended", color: "hsl(var(--error))", bg: "hsl(var(--error-muted))" },
  pending: { label: "Pending", color: "hsl(var(--warning))", bg: "hsl(var(--warning-muted))" },
};

function UserRoleManagement() {
  const { toast } = useToast();
  const [users, setUsers] = useState<RoleUser[]>(MOCK_USERS);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editUser, setEditUser] = useState<RoleUser | null>(null);
  const [newUserForm, setNewUserForm] = useState({
    name: "", email: "", role: "faculty", department: "", status: "active" as RoleUser["status"],
  });

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === "all" || u.role === filterRole;
    const matchStatus = filterStatus === "all" || u.status === filterStatus;
    return matchSearch && matchRole && matchStatus;
  });

  const roleCounts = ROLE_LIST.reduce((acc, r) => {
    acc[r] = users.filter((u) => u.role === r).length;
    return acc;
  }, {} as Record<string, number>);

  const openEdit = (user: RoleUser) => {
    setEditUser(user);
    setNewUserForm({ name: user.name, email: user.email, role: user.role, department: user.department, status: user.status });
    setShowDialog(true);
  };

  const openAdd = () => {
    setEditUser(null);
    setNewUserForm({ name: "", email: "", role: "faculty", department: "", status: "active" });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!newUserForm.name || !newUserForm.email) return;
    if (editUser) {
      setUsers(users.map((u) =>
        u.id === editUser.id
          ? { ...u, ...newUserForm }
          : u
      ));
      toast({ title: "User updated" });
    } else {
      const initials = newUserForm.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
      setUsers([...users, {
        id: Date.now().toString(),
        ...newUserForm,
        lastLogin: "—",
        avatar: initials,
      }]);
      toast({ title: "User added" });
    }
    setShowDialog(false);
  };

  const toggleStatus = (id: string) => {
    setUsers(users.map((u) =>
      u.id === id
        ? { ...u, status: u.status === "active" ? "suspended" : "active" }
        : u
    ));
    toast({ title: "User status updated" });
  };

  return (
    <div className="space-y-6">
      {/* Role Summary */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { roles: ["super_admin", "registrar", "hod"], label: "Admins & HoDs", icon: "🏛️" },
          { roles: ["faculty", "exam_officer"], label: "Faculty & Exam", icon: "👨‍🏫" },
          { roles: ["student", "parent"], label: "Students & Parents", icon: "🎓" },
          { roles: ["admissions_officer", "finance_officer", "librarian", "hostel_manager", "transport_manager", "hr_manager", "helpdesk"], label: "Support Staff", icon: "⚙️" },
        ].map(({ roles: r, label, icon }) => {
          const count = r.reduce((s, role) => s + (roleCounts[role] || 0), 0);
          return (
            <Card key={label} className="text-center p-3">
              <div className="text-2xl mb-1">{icon}</div>
              <div className="text-xl font-bold">{count}</div>
              <div className="text-[11px] text-muted-foreground leading-tight">{label}</div>
            </Card>
          );
        })}
      </div>

      {/* Filters & Actions */}
      <div className="flex items-center gap-3 flex-wrap">
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-9 text-sm w-56"
        />
        <Select value={filterRole} onValueChange={setFilterRole}>
          <SelectTrigger className="h-9 text-sm w-44">
            <SelectValue placeholder="Filter by role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            {ROLE_LIST.map((r) => (
              <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="h-9 text-sm w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
        <div className="ml-auto">
          <Button size="sm" className="gap-2" onClick={openAdd}>
            <Plus className="w-4 h-4" /> Add User
          </Button>
        </div>
      </div>

      {/* User Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "hsl(var(--muted))" }}>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">User</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Role</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Department</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Status</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Last Login</th>
                  <th className="px-4 py-2.5 text-xs font-semibold text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{
                            background: "hsl(var(--primary-muted))",
                            color: "hsl(var(--primary))",
                          }}
                        >
                          {user.avatar}
                        </div>
                        <div>
                          <div className="font-medium text-sm leading-tight">{user.name}</div>
                          <div className="text-[11px] text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-medium"
                        style={{
                          background: "hsl(var(--primary-muted))",
                          color: "hsl(var(--primary))",
                        }}
                      >
                        {ROLE_LABELS[user.role] || user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{user.department}</td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-semibold"
                        style={{
                          background: STATUS_META[user.status].bg,
                          color: STATUS_META[user.status].color,
                        }}
                      >
                        {STATUS_META[user.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">{user.lastLogin}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-center">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(user)}>
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        <Switch
                          checked={user.status === "active"}
                          onCheckedChange={() => toggleStatus(user.id)}
                          className="scale-75"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No users match your filters.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="w-4 h-4" />
              {editUser ? "Edit User" : "Add New User"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Full Name</Label>
                <Input
                  placeholder="Dr. Jane Smith"
                  value={newUserForm.name}
                  onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs mb-1 block">Email Address</Label>
                <Input
                  type="email"
                  placeholder="jane.s@uoe.edu.pk"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">Role</Label>
                <Select value={newUserForm.role} onValueChange={(v) => setNewUserForm({ ...newUserForm, role: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_LIST.map((r) => (
                      <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs mb-1 block">Department</Label>
                <Input
                  placeholder="Computer Science"
                  value={newUserForm.department}
                  onChange={(e) => setNewUserForm({ ...newUserForm, department: e.target.value })}
                  className="h-9 text-sm"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block">Account Status</Label>
              <Select value={newUserForm.status} onValueChange={(v) => setNewUserForm({ ...newUserForm, status: v as RoleUser["status"] })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowDialog(false)}>Cancel</Button>
            <Button size="sm" onClick={handleSave} className="gap-2">
              <Save className="w-3.5 h-3.5" /> {editUser ? "Save Changes" : "Add User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ─── Module icon map ───────────────────────────────────────────────────────
const MODULE_ICONS: Record<NotifModule, React.ComponentType<{ className?: string }>> = {
  finance:    DollarSign,
  exams:      FlaskConical,
  attendance: UserCheck,
  admissions: ClipboardList,
  hr:         Users,
  library:    BookOpen,
  hostel:     Home,
  transport:  Bus,
};

const MODULE_DESC: Record<NotifModule, string> = {
  finance:    "Fee payments, overdue invoices",
  exams:      "Schedules, results, grading updates",
  attendance: "Low attendance warnings",
  admissions: "New applications, status changes",
  hr:         "Leave requests, employee updates",
  library:    "Overdue books, fine alerts",
  hostel:     "Room complaints, maintenance",
  transport:  "Route updates, fee reminders",
};

const ALL_MODULES_ORDERED: NotifModule[] = [
  "finance", "exams", "attendance", "admissions",
  "hr", "library", "hostel", "transport",
];

// ─── My Account ───────────────────────────────────────────────────────────
function MyAccount() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { prefs, setPrefs } = useNotifications();
  const { theme, setTheme } = useTheme();
  const syncUser = (nextUser: Record<string, unknown>) => {
    const merged = {
      ...(user ?? {}),
      ...nextUser,
      studentId: (nextUser.student_id as string | undefined) ?? user?.studentId,
      employeeId: (nextUser.employee_id as string | undefined) ?? user?.employeeId,
    };

    localStorage.setItem("ums_user", JSON.stringify(merged));
    localStorage.setItem("ums_role", String(merged.role ?? user?.role ?? "student"));
    window.dispatchEvent(new CustomEvent("ums-user-updated", { detail: merged }));
  };

  // ── Profile form state ──────────────────────────────────────────────────
  const [profileForm, setProfileForm] = useState({
    name: "", department: "", program: "", semester: "",
    student_id: "", employee_id: "",
  });
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile]       = useState<File | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // ── Password form state ─────────────────────────────────────────────────
  const [passwordForm, setPasswordForm] = useState({
    current: "", newPass: "", confirm: "",
  });
  const [showCurrent, setShowCurrent]   = useState(false);
  const [showNew, setShowNew]           = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [pwStrength, setPwStrength]     = useState(0); // 0-4

  // ── Notification prefs ──────────────────────────────────────────────────
  const allEnabled = ALL_MODULES_ORDERED.every((m) => prefs[m] !== false);
  const anyEnabled = ALL_MODULES_ORDERED.some((m) => prefs[m] !== false);

  const toggleModule = (module: NotifModule, value: boolean) =>
    setPrefs({ ...prefs, [module]: value });

  const toggleAll = (value: boolean) => {
    const next = Object.fromEntries(ALL_MODULES_ORDERED.map((m) => [m, value])) as NotifPrefs;
    setPrefs(next);
    toast({ title: value ? "All notifications enabled" : "All notifications muted" });
  };

  // ── Seed form from auth user ────────────────────────────────────────────
  useEffect(() => {
    if (user) {
      setProfileForm({
        name:        user.name ?? "",
        department:  user.department ?? "",
        program:     user.program ?? "",
        semester:    user.semester ? String(user.semester) : "",
        student_id:  user.studentId ?? "",
        employee_id: user.employeeId ?? "",
      });
      if (user.avatar) setAvatarPreview(user.avatar);
    }
  }, [user]);

  // ── Password strength meter ─────────────────────────────────────────────
  useEffect(() => {
    const p = passwordForm.newPass;
    let score = 0;
    if (p.length >= 8)          score++;
    if (/[A-Z]/.test(p))        score++;
    if (/[0-9]/.test(p))        score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    setPwStrength(p.length === 0 ? 0 : score);
  }, [passwordForm.newPass]);

  const initials = profileForm.name
    ? profileForm.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "??";

  // ── Avatar file picker ──────────────────────────────────────────────────
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Avatar must be under 5 MB.", variant: "destructive" });
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  // ── Upload avatar via apiClient ─────────────────────────────────────────
  const handleUploadAvatar = async () => {
    if (!avatarFile) return;
    setUploadingAvatar(true);
    try {
      const response = await apiClient.profile.uploadAvatar(avatarFile);
      setAvatarPreview(response.avatar_url);
      syncUser(response.profile as Record<string, unknown>);
      setAvatarFile(null);
      toast({ title: "Avatar updated", description: "Your new profile picture has been saved." });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Please try again.";
      toast({ title: "Upload failed", description: message, variant: "destructive" });
    } finally {
      setUploadingAvatar(false);
    }
  };

  // ── Save profile text fields ────────────────────────────────────────────
  const handleSaveProfile = async () => {
    if (!user) return;
    if (!profileForm.name.trim()) {
      toast({ title: "Name required", variant: "destructive" }); return;
    }
    setSavingProfile(true);
    try {
      const response = await apiClient.profile.update({
        name:        profileForm.name.trim(),
        department:  profileForm.department  || null,
        program:     profileForm.program     || null,
        semester:    profileForm.semester    ? Number(profileForm.semester) : null,
        student_id:  profileForm.student_id  || null,
        employee_id: profileForm.employee_id || null,
      });
      syncUser(response.profile as Record<string, unknown>);
      toast({ title: "Profile saved", description: "Your information has been updated." });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Profile update failed.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setSavingProfile(false);
    }
  };

  // ── Change password ──────────────────────────────────────────
  const handleChangePassword = async () => {
    const { current, newPass, confirm } = passwordForm;
    if (!current || !newPass || !confirm) {
      toast({ title: "All password fields are required", variant: "destructive" }); return;
    }
    if (newPass !== confirm) {
      toast({ title: "Passwords don't match", variant: "destructive" }); return;
    }
    if (newPass.length < 8 || pwStrength < 2) {
      toast({ title: "Password too weak", description: "Use 8+ chars with uppercase and a number.", variant: "destructive" }); return;
    }
    setSavingPassword(true);
    try {
      await apiClient.profile.changePassword(current, newPass, confirm);
      setPasswordForm({ current: "", newPass: "", confirm: "" });
      toast({ title: "Password changed", description: "Please use your new password on next login." });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Password change failed.";
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setSavingPassword(false);
    }
  };

  const strengthColors = ["", "hsl(var(--error))", "hsl(var(--warning))", "hsl(var(--warning))", "hsl(var(--success))"];
  const strengthLabels = ["", "Weak", "Fair", "Good", "Strong"];

  return (
    <div className="space-y-6 max-w-2xl">

      {/* ── Profile Card ─────────────────────────────────────────────── */}
      <Card className="overflow-hidden">
        {/* Gradient header banner */}
        <div className="h-20 gradient-primary relative">
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "linear-gradient(45deg, hsl(var(--accent)) 25%, transparent 25%, transparent 75%, hsl(var(--accent)) 75%)", backgroundSize: "20px 20px" }} />
        </div>

        <CardContent className="pt-0 pb-6">
          {/* Avatar row — overlaps the banner */}
          <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-10 mb-6">
            <div className="relative flex-shrink-0 w-fit">
              {/* Avatar circle */}
              <div className="w-20 h-20 rounded-2xl border-4 border-card shadow-lg overflow-hidden gradient-primary flex items-center justify-center">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-primary-foreground text-2xl font-bold">{initials}</span>
                )}
              </div>
              {/* Camera button */}
              <label
                htmlFor="avatar-input"
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full gradient-accent border-2 border-card flex items-center justify-center cursor-pointer shadow hover:opacity-90 transition-opacity"
              >
                <Upload className="w-3 h-3 text-accent-foreground" />
              </label>
              <input
                id="avatar-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            <div className="flex-1 pb-1">
              <div className="font-display text-lg font-bold text-foreground leading-tight">
                {profileForm.name || "—"}
              </div>
              <div className="text-xs text-muted-foreground">{user?.email}</div>
              <div className="flex flex-wrap gap-2 mt-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: "hsl(var(--primary)/0.12)", color: "hsl(var(--primary))" }}>
                  <Shield className="w-2.5 h-2.5" />
                  {user?.role?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </span>
                {profileForm.department && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
                    style={{ background: "hsl(var(--muted))", color: "hsl(var(--muted-foreground))" }}>
                    <Building2 className="w-2.5 h-2.5" />{profileForm.department}
                  </span>
                )}
              </div>
            </div>

            {/* Upload button — shown after a new file is picked */}
            {avatarFile && (
              <Button
                size="sm"
                onClick={handleUploadAvatar}
                disabled={uploadingAvatar}
                className="gap-2 flex-shrink-0 self-end"
              >
                {uploadingAvatar
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  : <Upload className="w-3.5 h-3.5" />}
                {uploadingAvatar ? "Uploading…" : "Save Avatar"}
              </Button>
            )}
          </div>

          <Separator className="mb-5" />

          {/* Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label className="text-xs font-medium mb-1.5 block">Full Name <span className="text-destructive">*</span></Label>
              <div className="relative">
                <UserCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Your full name"
                  className="h-10 pl-9 text-sm"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium mb-1.5 block">Department</Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={profileForm.department}
                  onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                  placeholder="e.g. Computer Science"
                  className="h-10 pl-9 text-sm"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium mb-1.5 block">Program</Label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={profileForm.program}
                  onChange={(e) => setProfileForm({ ...profileForm, program: e.target.value })}
                  placeholder="e.g. BS Computer Science"
                  className="h-10 pl-9 text-sm"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium mb-1.5 block">Student ID</Label>
              <div className="relative">
                <UserCog className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={profileForm.student_id}
                  onChange={(e) => setProfileForm({ ...profileForm, student_id: e.target.value })}
                  placeholder="e.g. UMS-2023-041"
                  className="h-10 pl-9 text-sm"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium mb-1.5 block">Semester</Label>
              <Input
                type="number"
                value={profileForm.semester}
                onChange={(e) => setProfileForm({ ...profileForm, semester: e.target.value })}
                placeholder="e.g. 5"
                min={1}
                max={20}
                className="h-10 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end pt-5">
            <Button onClick={handleSaveProfile} disabled={savingProfile} className="gap-2 h-10 px-5">
              {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {savingProfile ? "Saving…" : "Save Profile"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Change Password Card ──────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-primary" /> Change Password
          </CardTitle>
          <CardDescription>Choose a strong password with uppercase letters and numbers</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* New password */}
          <div>
            <Label className="text-xs font-medium mb-1.5 block">New Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type={showNew ? "text" : "password"}
                value={passwordForm.newPass}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPass: e.target.value })}
                placeholder="Min 8 characters"
                className="h-10 pl-9 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {/* Strength bar */}
            {passwordForm.newPass.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-1 flex-1 rounded-full transition-all duration-300"
                      style={{ background: i <= pwStrength ? strengthColors[pwStrength] : "hsl(var(--border))" }}
                    />
                  ))}
                </div>
                <p className="text-[11px]" style={{ color: strengthColors[pwStrength] || "hsl(var(--muted-foreground))" }}>
                  {strengthLabels[pwStrength]}
                  {pwStrength < 3 && " — add uppercase, numbers, or symbols"}
                </p>
              </div>
            )}
          </div>

          {/* Confirm */}
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Confirm New Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type={showConfirm ? "text" : "password"}
                value={passwordForm.confirm}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })}
                placeholder="Repeat new password"
                className="h-10 pl-9 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {/* Match indicator */}
            {passwordForm.confirm.length > 0 && (
              <p className="text-[11px] mt-1 flex items-center gap-1"
                style={{ color: passwordForm.newPass === passwordForm.confirm ? "hsl(var(--success))" : "hsl(var(--error))" }}>
                {passwordForm.newPass === passwordForm.confirm
                  ? <><Check className="w-3 h-3" /> Passwords match</>
                  : <><X className="w-3 h-3" /> Passwords do not match</>}
              </p>
            )}
          </div>

          {/* Requirements checklist */}
          <div className="p-3 rounded-xl border" style={{ background: "hsl(var(--muted))" }}>
            <p className="text-[11px] font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Requirements</p>
            <div className="grid grid-cols-2 gap-1">
              {[
                { label: "8+ characters",    met: passwordForm.newPass.length >= 8 },
                { label: "Uppercase letter",  met: /[A-Z]/.test(passwordForm.newPass) },
                { label: "Number",            met: /[0-9]/.test(passwordForm.newPass) },
                { label: "Special character", met: /[^A-Za-z0-9]/.test(passwordForm.newPass) },
              ].map(({ label, met }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
                    style={{ background: met ? "hsl(var(--success)/0.15)" : "hsl(var(--border))" }}>
                    {met
                      ? <Check className="w-2.5 h-2.5" style={{ color: "hsl(var(--success))" }} />
                      : <X className="w-2.5 h-2.5 text-muted-foreground" />}
                  </div>
                  <span className="text-[11px]" style={{ color: met ? "hsl(var(--success))" : "hsl(var(--muted-foreground))" }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              onClick={handleChangePassword}
              disabled={savingPassword || !passwordForm.newPass || !passwordForm.confirm}
              variant="outline"
              className="gap-2 h-10 px-5 border-primary/30 text-primary hover:bg-primary/5"
            >
              {savingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
              {savingPassword ? "Updating…" : "Update Password"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ── Appearance Card ───────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sun className="w-4 h-4 text-primary" /> Appearance
          </CardTitle>
          <CardDescription>Choose how the interface looks to you</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: "light",  label: "Light",  Icon: Sun,     desc: "Bright surfaces" },
              { value: "dark",   label: "Dark",   Icon: Moon,    desc: "Deep navy mode" },
              { value: "system", label: "System", Icon: Monitor, desc: "Follows OS setting" },
            ].map(({ value, label, Icon, desc }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200"
                  style={{
                    borderColor: active ? "hsl(var(--primary))" : "hsl(var(--border))",
                    background:  active ? "hsl(var(--primary)/0.06)" : "hsl(var(--muted))",
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                    style={{ background: active ? "hsl(var(--primary)/0.15)" : "hsl(var(--border))" }}>
                    <Icon className={`w-5 h-5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div className="text-center">
                    <p className={`text-xs font-semibold ${active ? "text-primary" : "text-foreground"}`}>{label}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                  {active && (
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full"
                      style={{ background: "hsl(var(--primary))", color: "hsl(var(--primary-foreground))" }}>
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* ── Notification Preferences Card ─────────────────────────────── */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Bell className="w-4 h-4 text-primary" /> Notification Preferences
              </CardTitle>
              <CardDescription className="mt-0.5">
                Choose which modules send alerts to your notification bell
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0 pt-0.5">
              {allEnabled ? (
                <Bell className="w-3.5 h-3.5 text-primary" />
              ) : (
                <BellOff className="w-3.5 h-3.5 text-muted-foreground" />
              )}
              <Switch
                checked={allEnabled}
                onCheckedChange={toggleAll}
                aria-label="Toggle all notifications"
              />
              <span className="text-xs text-muted-foreground">
                {allEnabled ? "All on" : anyEnabled ? "Partial" : "All off"}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ALL_MODULES_ORDERED.map((module) => {
              const Icon = MODULE_ICONS[module];
              const enabled = prefs[module] !== false;
              return (
                <div
                  key={module}
                  className="flex items-center gap-3 p-3 rounded-xl border transition-all duration-150"
                  style={{
                    background:   enabled ? "hsl(var(--primary)/0.04)" : "hsl(var(--muted))",
                    borderColor:  enabled ? "hsl(var(--primary)/0.15)" : "hsl(var(--border))",
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
                    style={{ background: enabled ? "hsl(var(--primary)/0.12)" : "hsl(var(--border))" }}
                  >
                    <Icon className={`w-4 h-4 transition-colors ${enabled ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-foreground">{MODULE_LABELS[module]}</div>
                    <div className="text-[10px] text-muted-foreground truncate">{MODULE_DESC[module]}</div>
                  </div>
                  <Switch
                    checked={enabled}
                    onCheckedChange={(v) => toggleModule(module, v)}
                    aria-label={`Toggle ${MODULE_LABELS[module]} notifications`}
                  />
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-muted-foreground mt-3 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 flex-shrink-0" />
            Changes apply instantly and are saved in your browser.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Main Settings Page ────────────────────────────────────────────────────
export default function Settings() {
  return (
    <AppLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "hsl(var(--foreground))" }}>
            Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your account, university profile, academic calendar, grading system, and user access
          </p>
        </div>

        <Tabs defaultValue="account">
          <TabsList className="grid grid-cols-5 w-full mb-6 h-11">
            <TabsTrigger value="account" className="gap-1.5 text-xs">
              <UserCircle className="w-3.5 h-3.5" /> My Account
            </TabsTrigger>
            <TabsTrigger value="profile" className="gap-1.5 text-xs">
              <Building2 className="w-3.5 h-3.5" /> University
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-1.5 text-xs">
              <CalendarDays className="w-3.5 h-3.5" /> Calendar
            </TabsTrigger>
            <TabsTrigger value="grading" className="gap-1.5 text-xs">
              <GraduationCap className="w-3.5 h-3.5" /> Grading
            </TabsTrigger>
            <TabsTrigger value="roles" className="gap-1.5 text-xs">
              <Users className="w-3.5 h-3.5" /> User Roles
            </TabsTrigger>
          </TabsList>

          <TabsContent value="account">
            <MyAccount />
          </TabsContent>
          <TabsContent value="profile">
            <UniversityProfile />
          </TabsContent>
          <TabsContent value="calendar">
            <AcademicCalendar />
          </TabsContent>
          <TabsContent value="grading">
            <GradingSystem />
          </TabsContent>
          <TabsContent value="roles">
            <UserRoleManagement />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
