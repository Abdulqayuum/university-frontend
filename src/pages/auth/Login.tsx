import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye, EyeOff, GraduationCap, Shield, Lock, Mail,
  ChevronDown, ChevronUp, AlertCircle, ArrowRight, Sparkles,
} from "lucide-react";
import loginBg from "@/assets/login-bg.jpg";
import { AppRole, ROLE_META } from "@/lib/rbac";
import { db } from "@/lib/backendClient";

const PRIMARY_ROLES: AppRole[] = ["super_admin", "faculty", "student", "finance_officer", "admissions_officer"];
const EXTRA_ROLES: AppRole[]   = ["registrar", "exam_officer", "hod", "librarian", "hostel_manager", "transport_manager", "hr_manager"];

const DEMO_EMAILS: Record<AppRole, string> = {
  super_admin:        "admin@university.edu.pk",
  registrar:          "registrar@university.edu.pk",
  admissions_officer: "admissions@university.edu.pk",
  finance_officer:    "finance@university.edu.pk",
  exam_officer:       "exam@university.edu.pk",
  hod:                "hod@university.edu.pk",
  faculty:            "faculty@university.edu.pk",
  student:            "student@university.edu.pk",
  librarian:          "librarian@university.edu.pk",
  hostel_manager:     "hostel@university.edu.pk",
  transport_manager:  "transport@university.edu.pk",
  hr_manager:         "hr@university.edu.pk",
};

const STATS = [
  { number: "12,550+", label: "Students Enrolled" },
  { number: "684+",    label: "Faculty Members"   },
  { number: "94",      label: "Active Programs"   },
];

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail]               = useState("admin@university.edu.pk");
  const [password, setPassword]         = useState("Admin1234!");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<AppRole>("super_admin");
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState<string | null>(null);
  const [showMore, setShowMore]         = useState(false);

  const handleRoleSelect = (role: AppRole) => {
    setSelectedRole(role);
    setEmail(DEMO_EMAILS[role]);
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: authError } = await db.auth.signInWithPassword({ email, password });
    if (authError) {
      const invalidCredentials =
        authError.status === 401 ||
        authError.code === "Invalid credentials" ||
        authError.message === "Invalid credentials";

      setError(invalidCredentials
        ? "Invalid email or password. If this is the deployed site, seed the production MySQL database on the server first."
        : authError.message);
      setLoading(false);
      return;
    }
    navigate("/app/dashboard");
  };

  const RoleButton = ({ role }: { role: AppRole }) => {
    const meta   = ROLE_META[role];
    const active = selectedRole === role;
    return (
      <button
        type="button"
        onClick={() => handleRoleSelect(role)}
        className={`group flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all duration-200 text-sm ${
          active
            ? "border-primary/40 bg-primary text-primary-foreground shadow-md shadow-primary/20"
            : "border-border/60 bg-card/60 text-foreground hover:border-primary/30 hover:bg-primary/5 hover:shadow-sm"
        }`}
      >
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors text-xs font-bold ${
          active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
        }`}>
          {meta.label.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <div className={`font-semibold text-xs leading-tight ${active ? "text-primary-foreground" : "text-foreground"}`}>
            {meta.label}
          </div>
          <div className={`text-[10px] leading-tight truncate mt-0.5 ${active ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
            {meta.description}
          </div>
        </div>
        {active && <ArrowRight className="w-3.5 h-3.5 text-primary-foreground/70 flex-shrink-0" />}
      </button>
    );
  };

  return (
    <div className="min-h-screen flex bg-background">

      {/* ── Left Hero Panel ─────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-[52%] relative flex-col overflow-hidden" style={{ background: "hsl(215,65%,10%)" }}>
        {/* Background image with dark overlay */}
        <img
          src={loginBg}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center opacity-20"
        />
        {/* Deep gradient overlay */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(135deg, hsl(215,65%,10%) 0%, hsl(215,60%,15%) 50%, hsl(215,55%,18%) 100%)" }} />
        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: "linear-gradient(hsl(0,0%,100%) 1px,transparent 1px),linear-gradient(90deg,hsl(0,0%,100%) 1px,transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Glow blobs */}
        <div className="absolute top-1/4 -left-20 w-72 h-72 rounded-full blur-3xl pointer-events-none" style={{ background: "hsl(43,89%,50%,0.12)" }} />
        <div className="absolute bottom-1/3 right-0 w-56 h-56 rounded-full blur-3xl pointer-events-none" style={{ background: "hsl(215,60%,40%,0.25)" }} />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full p-12">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg" style={{ background: "hsl(215,65%,10%)", border: "1px solid hsl(215,50%,25%)" }}>
              <GraduationCap className="w-6 h-6 text-accent" />
            </div>
            <div>
              <div className="font-display text-xl font-bold text-white leading-tight tracking-tight">UniManage</div>
              <div className="text-[11px] text-white/50 tracking-widest uppercase">University ERP</div>
            </div>
          </div>

          {/* Hero text */}
          <div className="mt-auto mb-10 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/15 border border-accent/25 backdrop-blur-sm">
              <Sparkles className="w-3 h-3 text-accent" />
              <span className="text-[11px] font-semibold text-accent tracking-wide uppercase">Academic Management Platform</span>
            </div>

            <h1 className="font-display text-5xl font-bold text-white leading-[1.1] tracking-tight">
              Empowering<br />
              Academic<br />
              <span className="text-accent">Excellence</span>
            </h1>

            <p className="text-white/60 text-[15px] leading-relaxed max-w-xs">
              A unified platform for students, faculty, and administrators to manage every aspect of university life.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {STATS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl p-4 border border-white/10 bg-white/5 backdrop-blur-sm"
                >
                  <div className="font-display text-2xl font-bold text-accent leading-none">{s.number}</div>
                  <div className="text-[11px] text-white/50 mt-1.5 leading-tight">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Role preview pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {(["super_admin", "faculty", "student", "finance_officer"] as AppRole[]).map((r) => (
                <span
                  key={r}
                  className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/8 border border-white/12 text-white/70 backdrop-blur-sm"
                >
                  {ROLE_META[r].label}
                </span>
              ))}
              <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/8 border border-white/12 text-white/50">
                +8 more roles
              </span>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center gap-2 text-white/30 text-xs">
            <Shield className="w-3.5 h-3.5" />
            <span>Enterprise-grade security & encryption</span>
          </div>
        </div>
      </div>

      {/* ── Right Form Panel ─────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center overflow-y-auto bg-background relative">
        {/* Subtle background texture */}
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none z-0"
          style={{
            backgroundImage: "radial-gradient(hsl(var(--primary)) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 w-full max-w-[440px] px-8 py-10">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <div className="font-display text-lg font-bold text-foreground">UniManage</div>
              <div className="text-xs text-muted-foreground">University Management System</div>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-7">
            <h2 className="font-display text-[28px] font-bold text-foreground leading-tight tracking-tight">
              Welcome back
            </h2>
            <p className="text-muted-foreground text-sm mt-1.5">
              Select your role, then sign in to your account
            </p>
          </div>

          {/* Role selector */}
          <div className="mb-6">
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-2.5">
              Sign in as
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {PRIMARY_ROLES.map((r) => <RoleButton key={r} role={r} />)}
            </div>

            <button
              type="button"
              onClick={() => setShowMore(!showMore)}
              className="mt-2 flex items-center gap-1.5 text-[11px] text-primary hover:text-primary/80 transition-colors w-full justify-center py-1.5 font-medium"
            >
              {showMore ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showMore ? "Show fewer roles" : `View ${EXTRA_ROLES.length} more roles`}
            </button>

            {showMore && (
              <div className="grid grid-cols-1 gap-1.5 mt-2 pt-2 border-t border-border/60">
                {EXTRA_ROLES.map((r) => <RoleButton key={r} role={r} />)}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-border/60" />
            <span className="text-[11px] text-muted-foreground font-medium">Credentials</span>
            <div className="flex-1 h-px bg-border/60" />
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(null); }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/60 transition-all duration-200 shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(null); }}
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-input bg-card text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/60 transition-all duration-200 shadow-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-destructive/8 border border-destructive/20 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl gradient-primary text-primary-foreground font-semibold text-sm transition-all duration-200 hover:opacity-90 hover:shadow-lg hover:shadow-primary/25 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1 shadow-md shadow-primary/20"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in as {ROLE_META[selectedRole].label}
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </>
              )}
            </button>
          </form>

          {/* Demo setup */}
          <div className="mt-5 p-4 rounded-2xl border border-border/60 bg-muted/30">
            <div className="flex items-start gap-2.5 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-accent mt-0.5 flex-shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                <span className="font-semibold text-foreground">First time here?</span>{" "}
                Run <code className="font-mono text-primary bg-primary/8 px-1 py-0.5 rounded text-[11px]">npm run seed</code> in{" "}
                <code className="font-mono text-primary bg-primary/8 px-1 py-0.5 rounded text-[11px]">server/</code> to load the MySQL demo accounts.{" "}
                Password: <code className="font-mono text-primary bg-primary/8 px-1 py-0.5 rounded text-[11px]">Admin1234!</code>
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-5">
            Having trouble?{" "}
            <a href="mailto:itsupport@university.edu" className="text-primary font-medium hover:underline underline-offset-2">
              Contact IT Support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

