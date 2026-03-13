import { ShieldOff, ArrowLeft, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_META } from "@/lib/rbac";

export default function Forbidden() {
  const navigate = useNavigate();
  const { role } = useAuth();
  const meta = ROLE_META[role];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-error-muted flex items-center justify-center mx-auto">
          <ShieldOff className="w-8 h-8 text-error" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Access Restricted</h1>
          <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
            Your role (<span className="font-semibold text-foreground">{meta.label}</span>) does not
            have permission to view this page.
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-left">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
            Your access level
          </p>
          <div className={`text-sm font-semibold ${meta.color}`}>{meta.label}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{meta.description}</div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Go back
          </button>
          <button
            onClick={() => navigate("/app/dashboard")}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg gradient-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
          >
            <Home className="w-4 h-4" /> Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
