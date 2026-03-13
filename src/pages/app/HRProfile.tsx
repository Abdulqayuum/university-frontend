import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Mail, Phone, MapPin, Calendar, Briefcase,
  GraduationCap, User, FileText, Download, Edit3,
  Building2, TrendingUp, CheckCircle2, Clock, Star,
  DollarSign, Shield, Award, BookOpen,
} from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "@/lib/backendClient";
import type { Employee } from "./HR";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const SALARY_HISTORY = [
  { year: "2021", salary: 95000 },
  { year: "2022", salary: 105000 },
  { year: "2023", salary: 118000 },
  { year: "2024", salary: 130000 },
  { year: "2025", salary: 145000 },
];

const LEAVE_BALANCE = [
  { type: "Annual Leave", allotted: 18, used: 7, remaining: 11, color: "hsl(var(--primary))" },
  { type: "Sick Leave", allotted: 10, used: 2, remaining: 8, color: "hsl(var(--error))" },
  { type: "Casual Leave", allotted: 8, used: 3, remaining: 5, color: "hsl(var(--info))" },
];

const PERFORMANCE = [
  { period: "2021", score: 82 },
  { period: "2022", score: 86 },
  { period: "2023", score: 89 },
  { period: "2024", score: 91 },
];

const DOCUMENTS = [
  { id: "1", name: "Appointment Letter", type: "PDF", date: "2016-01-10", size: "245 KB", category: "employment", verified: true },
  { id: "2", name: "PhD Certificate", type: "PDF", date: "2014-06-15", size: "1.2 MB", category: "academic", verified: true },
  { id: "3", name: "National ID Card", type: "PDF", date: "2020-03-01", size: "320 KB", category: "personal", verified: true },
  { id: "4", name: "CV / Resume", type: "PDF", date: "2023-01-01", size: "890 KB", category: "employment", verified: true },
  { id: "5", name: "Experience Certificate – Previous University", type: "PDF", date: "2015-12-31", size: "180 KB", category: "academic", verified: true },
  { id: "6", name: "Contract Agreement 2024", type: "PDF", date: "2024-01-15", size: "420 KB", category: "employment", verified: false },
  { id: "7", name: "Bank Account Details", type: "PDF", date: "2016-02-01", size: "95 KB", category: "finance", verified: true },
  { id: "8", name: "Provident Fund Form", type: "PDF", date: "2016-03-01", size: "110 KB", category: "finance", verified: true },
];

const DOC_CATEGORY_META: Record<string, { label: string; bg: string; color: string }> = {
  employment: { label: "Employment", bg: "hsl(var(--primary-muted))", color: "hsl(var(--primary))" },
  academic: { label: "Academic", bg: "hsl(var(--info-muted))", color: "hsl(var(--info))" },
  personal: { label: "Personal", bg: "hsl(var(--success-muted))", color: "hsl(var(--success))" },
  finance: { label: "Finance", bg: "hsl(var(--warning-muted))", color: "hsl(var(--warning))" },
};

const TYPE_COLORS: Record<string, { bg: string; color: string; label: string }> = {
  permanent: { bg: "hsl(var(--success-muted))", color: "hsl(var(--success))", label: "Permanent" },
  contract: { bg: "hsl(var(--info-muted))", color: "hsl(var(--info))", label: "Contract" },
  visiting: { bg: "hsl(var(--warning-muted))", color: "hsl(var(--warning))", label: "Visiting" },
  adjunct: { bg: "hsl(var(--accent-muted))", color: "hsl(var(--accent-foreground))", label: "Adjunct" },
};

const STATUS_COLORS: Record<string, { bg: string; color: string; label: string }> = {
  active: { bg: "hsl(var(--success-muted))", color: "hsl(var(--success))", label: "Active" },
  on_leave: { bg: "hsl(var(--warning-muted))", color: "hsl(var(--warning))", label: "On Leave" },
  terminated: { bg: "hsl(var(--error-muted))", color: "hsl(var(--error))", label: "Terminated" },
};

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5 py-2.5 border-b border-border last:border-0">
      <div className="mt-0.5 flex-shrink-0" style={{ color: "hsl(var(--muted-foreground))" }}>{icon}</div>
      <div className="flex-1">
        <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">{label}</div>
        <div className="text-sm font-medium mt-0.5">{value}</div>
      </div>
    </div>
  );
}

export default function HRProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [emp, setEmp] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    db.from("employees").select("*").eq("id", id).single().then(({ data }) => {
      if (data) {
        setEmp({
          id: data.id,
          empId: data.emp_id,
          name: data.name,
          designation: data.designation,
          department: data.department,
          type: (data.type as Employee["type"]) ?? "permanent",
          status: (data.status as Employee["status"]) ?? "active",
          email: data.email,
          phone: data.phone ?? "",
          joinDate: data.join_date,
          salary: data.salary ?? 0,
          avatar: data.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase(),
          gender: (data.gender as Employee["gender"]) ?? "male",
        });
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <AppLayout>
        <div className="p-6 text-center text-sm text-muted-foreground">Loading employee profile…</div>
      </AppLayout>
    );
  }

  if (!emp) {
    return (
      <AppLayout>
        <div className="p-6 text-center">
          <p className="text-muted-foreground">Employee not found.</p>
          <Button variant="link" onClick={() => navigate("/app/hr")}>← Back to HR</Button>
        </div>
      </AppLayout>
    );
  }

  const yearsOfService = new Date().getFullYear() - new Date(emp.joinDate).getFullYear();
  const salaryData = SALARY_HISTORY.map((s) => ({ ...s, salary: Math.round(s.salary * (emp.salary / 145000)) }));

  return (
    <AppLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Back */}
        <Button variant="ghost" size="sm" className="gap-1.5 -ml-1" onClick={() => navigate("/app/hr")}>
          <ArrowLeft className="w-4 h-4" /> Back to HR
        </Button>

        {/* Hero Banner */}
        <Card className="overflow-hidden">
          <div className="h-24 w-full" style={{ background: "var(--gradient-primary)" }} />
          <CardContent className="px-6 pb-5">
            <div className="flex items-end gap-4 -mt-12">
              <div className="w-20 h-20 rounded-2xl border-4 border-card flex items-center justify-center text-xl font-bold flex-shrink-0"
                style={{ background: "hsl(var(--primary-muted))", color: "hsl(var(--primary))", borderColor: "hsl(var(--card))" }}>
                {emp.avatar}
              </div>
              <div className="pb-1 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h2 className="text-xl font-bold">{emp.name}</h2>
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold"
                    style={{ background: STATUS_COLORS[emp.status].bg, color: STATUS_COLORS[emp.status].color }}>
                    {STATUS_COLORS[emp.status].label}
                  </span>
                  <span className="px-2 py-0.5 rounded text-xs font-medium"
                    style={{ background: TYPE_COLORS[emp.type].bg, color: TYPE_COLORS[emp.type].color }}>
                    {TYPE_COLORS[emp.type].label}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground mt-0.5">
                  {emp.designation} · {emp.department} · {emp.empId}
                </div>
              </div>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs mb-1">
                <Edit3 className="w-3.5 h-3.5" /> Edit Profile
              </Button>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-4 gap-3 mt-4">
              {[
                { label: "Years of Service", value: `${yearsOfService} yrs`, icon: <Calendar className="w-4 h-4" />, color: "hsl(var(--primary))" },
                { label: "Current Salary", value: `PKR ${emp.salary.toLocaleString()}`, icon: <DollarSign className="w-4 h-4" />, color: "hsl(var(--success))" },
                { label: "Performance Score", value: "91 / 100", icon: <Star className="w-4 h-4" />, color: "hsl(var(--accent-foreground))" },
                { label: "Leave Balance", value: "11 days left", icon: <Clock className="w-4 h-4" />, color: "hsl(var(--info))" },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-2 p-3 rounded-xl" style={{ background: "hsl(var(--muted))" }}>
                  <div style={{ color: stat.color }}>{stat.icon}</div>
                  <div>
                    <div className="text-sm font-semibold leading-tight">{stat.value}</div>
                    <div className="text-[10px] text-muted-foreground">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="personal">
          <TabsList className="grid grid-cols-3 w-full max-w-md mb-4 h-10">
            <TabsTrigger value="personal" className="gap-1.5 text-xs">
              <User className="w-3.5 h-3.5" /> Personal Info
            </TabsTrigger>
            <TabsTrigger value="employment" className="gap-1.5 text-xs">
              <Briefcase className="w-3.5 h-3.5" /> Employment
            </TabsTrigger>
            <TabsTrigger value="documents" className="gap-1.5 text-xs">
              <FileText className="w-3.5 h-3.5" /> Documents
            </TabsTrigger>
          </TabsList>

          {/* ── Personal Info ── */}
          <TabsContent value="personal">
            <div className="grid grid-cols-3 gap-5">
              <div className="col-span-2 space-y-4">
                <Card>
                  <CardHeader className="pb-2 pt-4 px-5">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <User className="w-4 h-4 text-primary" /> Personal Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    <InfoRow icon={<User className="w-4 h-4" />} label="Full Name" value={emp.name} />
                    <InfoRow icon={<Shield className="w-4 h-4" />} label="Gender" value={emp.gender === "male" ? "Male" : "Female"} />
                    <InfoRow icon={<Mail className="w-4 h-4" />} label="Official Email" value={emp.email} />
                    <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone Number" value={emp.phone} />
                    <InfoRow icon={<MapPin className="w-4 h-4" />} label="Address" value="House 42, Street 7, F-8/3, Islamabad" />
                    <InfoRow icon={<Calendar className="w-4 h-4" />} label="Date of Birth" value="15 March 1980" />
                    <InfoRow icon={<Shield className="w-4 h-4" />} label="CNIC" value="61101-1234567-8" />
                    <InfoRow icon={<Phone className="w-4 h-4" />} label="Emergency Contact" value="+92 300 9876543 (Spouse)" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2 pt-4 px-5">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-primary" /> Academic Qualifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    {[
                      { degree: "PhD Computer Science", institution: "NUST, Islamabad", year: "2014", grade: "Distinction" },
                      { degree: "MS Computer Science", institution: "FAST-NUCES, Islamabad", year: "2010", grade: "3.9 / 4.0 GPA" },
                      { degree: "BS Computer Science", institution: "COMSATS University", year: "2007", grade: "3.7 / 4.0 GPA" },
                    ].map((q, i) => (
                      <div key={i} className="flex items-start gap-3 py-2.5 border-b border-border last:border-0">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{ background: "hsl(var(--primary-muted))", color: "hsl(var(--primary))" }}>
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{q.degree}</div>
                          <div className="text-xs text-muted-foreground">{q.institution} · {q.year}</div>
                          <div className="text-xs mt-0.5" style={{ color: "hsl(var(--success))" }}>{q.grade}</div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Side: Leave Balance */}
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm">Leave Balance 2025</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-3">
                    {LEAVE_BALANCE.map((l) => (
                      <div key={l.type}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{l.type}</span>
                          <span className="font-medium" style={{ color: l.color }}>{l.remaining}/{l.allotted} days left</span>
                        </div>
                        <div className="h-2 rounded-full overflow-hidden" style={{ background: "hsl(var(--muted))" }}>
                          <div className="h-full rounded-full transition-all" style={{ width: `${(l.remaining / l.allotted) * 100}%`, background: l.color }} />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm">Performance Score</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <div className="h-[140px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={PERFORMANCE}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                          <YAxis domain={[75, 100]} tick={{ fontSize: 10 }} />
                          <Tooltip />
                          <Line type="monotone" dataKey="score" stroke="hsl(var(--accent))" strokeWidth={2.5} dot={{ fill: "hsl(var(--accent))", r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex justify-between mt-2 text-xs">
                      {[4, 5, 5, 4].map((s, i) => (
                        <div key={i} className="text-center">
                          <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, j) => (
                            <Star key={j} className="w-2.5 h-2.5" style={{ color: j < s ? "hsl(var(--accent))" : "hsl(var(--border))", fill: j < s ? "hsl(var(--accent))" : "none" }} />
                          ))}</div>
                          <div className="text-muted-foreground mt-0.5">{["2021", "2022", "2023", "2024"][i]}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm">Certifications</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-2">
                    {["AWS Certified Developer", "Google Cloud Practitioner", "HEC Approved Supervisor"].map((cert) => (
                      <div key={cert} className="flex items-center gap-2 text-xs">
                        <Award className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(var(--accent-foreground))" }} />
                        <span className="text-muted-foreground">{cert}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* ── Employment ── */}
          <TabsContent value="employment">
            <div className="grid grid-cols-3 gap-5">
              <div className="col-span-2 space-y-4">
                <Card>
                  <CardHeader className="pb-2 pt-4 px-5">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-primary" /> Employment Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    <InfoRow icon={<Briefcase className="w-4 h-4" />} label="Designation" value={emp.designation} />
                    <InfoRow icon={<Building2 className="w-4 h-4" />} label="Department" value={emp.department} />
                    <InfoRow icon={<Shield className="w-4 h-4" />} label="Employee ID" value={emp.empId} />
                    <InfoRow icon={<Calendar className="w-4 h-4" />} label="Date of Joining" value={emp.joinDate} />
                    <InfoRow icon={<Clock className="w-4 h-4" />} label="Years of Service" value={`${yearsOfService} years`} />
                    <InfoRow icon={<Briefcase className="w-4 h-4" />} label="Employment Type" value={TYPE_COLORS[emp.type].label} />
                    <InfoRow icon={<DollarSign className="w-4 h-4" />} label="Current Gross Salary" value={`PKR ${emp.salary.toLocaleString()} / month`} />
                    <InfoRow icon={<Building2 className="w-4 h-4" />} label="Office Location" value="Main Campus, Block B, Room 204" />
                    <InfoRow icon={<Shield className="w-4 h-4" />} label="Supervisor" value="Dr. Amina Siddiqui (HOD)" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2 pt-4 px-5">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" /> Salary Progression
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    <div className="h-[180px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={salaryData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                          <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 10 }} />
                          <Tooltip formatter={(v: number) => [`PKR ${v.toLocaleString()}`, "Salary"]} />
                          <Line type="monotone" dataKey="salary" stroke="hsl(var(--success))" strokeWidth={2.5} dot={{ fill: "hsl(var(--success))", r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Employment History */}
                <Card>
                  <CardHeader className="pb-2 pt-4 px-5">
                    <CardTitle className="text-sm">Career History</CardTitle>
                  </CardHeader>
                  <CardContent className="px-5 pb-4">
                    <div className="space-y-4">
                      {[
                        { role: "Assistant Professor", org: "University of Excellence", period: "2016 – Present", current: true },
                        { role: "Lecturer", org: "COMSATS University Islamabad", period: "2014 – 2016", current: false },
                        { role: "Research Associate", org: "NUST Islamabad", period: "2010 – 2014", current: false },
                      ].map((h, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                              style={{ background: h.current ? "hsl(var(--primary))" : "hsl(var(--border))" }} />
                            {i < 2 && <div className="w-0.5 flex-1 mt-1" style={{ background: "hsl(var(--border))" }} />}
                          </div>
                          <div className="pb-4">
                            <div className="font-medium text-sm">{h.role}</div>
                            <div className="text-xs text-muted-foreground">{h.org}</div>
                            <div className="text-xs mt-0.5" style={{ color: h.current ? "hsl(var(--success))" : "hsl(var(--muted-foreground))" }}>{h.period}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Side */}
              <div className="space-y-4">
                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm">Salary Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-2">
                    {[
                      { label: "Basic Salary", value: Math.round(emp.salary * 0.7), color: "hsl(var(--primary))" },
                      { label: "House Allowance", value: Math.round(emp.salary * 0.1), color: "hsl(var(--info))" },
                      { label: "Medical Allowance", value: Math.round(emp.salary * 0.05), color: "hsl(var(--success))" },
                      { label: "Transport Allowance", value: Math.round(emp.salary * 0.05), color: "hsl(var(--warning))" },
                      { label: "Income Tax (−)", value: Math.round(emp.salary * 0.07), color: "hsl(var(--error))" },
                      { label: "Provident Fund (−)", value: Math.round(emp.salary * 0.03), color: "hsl(var(--error))" },
                    ].map((row) => (
                      <div key={row.label} className="flex justify-between items-center py-1.5 border-b border-border last:border-0">
                        <span className="text-xs text-muted-foreground">{row.label}</span>
                        <span className="text-xs font-semibold" style={{ color: row.color }}>
                          PKR {row.value.toLocaleString()}
                        </span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-2 mt-1">
                      <span className="text-sm font-semibold">Net Pay</span>
                      <span className="text-sm font-bold" style={{ color: "hsl(var(--success))" }}>
                        PKR {Math.round(emp.salary * 0.9).toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-sm">Attendance Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {[
                      { label: "Present Days", value: 18, total: 22, color: "hsl(var(--success))" },
                      { label: "On Leave", value: 3, total: 22, color: "hsl(var(--warning))" },
                      { label: "Late Arrivals", value: 1, total: 22, color: "hsl(var(--error))" },
                    ].map((a) => (
                      <div key={a.label} className="mb-2.5">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted-foreground">{a.label}</span>
                          <span className="font-medium" style={{ color: a.color }}>{a.value}/{a.total}</span>
                        </div>
                        <div className="h-1.5 rounded-full" style={{ background: "hsl(var(--muted))" }}>
                          <div className="h-full rounded-full" style={{ width: `${(a.value / a.total) * 100}%`, background: a.color }} />
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* ── Documents ── */}
          <TabsContent value="documents">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{DOCUMENTS.length} documents on file</p>
                <Button size="sm" className="gap-1.5 text-xs">
                  <FileText className="w-3.5 h-3.5" /> Upload Document
                </Button>
              </div>

              {(["employment", "academic", "personal", "finance"] as const).map((cat) => {
                const docs = DOCUMENTS.filter((d) => d.category === cat);
                if (!docs.length) return null;
                return (
                  <Card key={cat}>
                    <CardHeader className="pb-2 pt-4 px-5">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-xs font-semibold"
                          style={{ background: DOC_CATEGORY_META[cat].bg, color: DOC_CATEGORY_META[cat].color }}>
                          {DOC_CATEGORY_META[cat].label}
                        </span>
                        <span className="text-muted-foreground text-xs font-normal">({docs.length} files)</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-5 pb-4">
                      <div className="space-y-2">
                        {docs.map((doc) => (
                          <div key={doc.id} className="flex items-center gap-3 p-3 rounded-xl border hover:bg-muted/30 transition-colors">
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                              style={{ background: DOC_CATEGORY_META[doc.category].bg }}>
                              <FileText className="w-4 h-4" style={{ color: DOC_CATEGORY_META[doc.category].color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-sm flex items-center gap-1.5">
                                {doc.name}
                                {doc.verified && <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "hsl(var(--success))" }} />}
                              </div>
                              <div className="text-[11px] text-muted-foreground">{doc.type} · {doc.size} · Uploaded {doc.date}</div>
                            </div>
                            <Button variant="ghost" size="sm" className="gap-1 h-8 text-xs flex-shrink-0">
                              <Download className="w-3 h-3" /> Download
                            </Button>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}

