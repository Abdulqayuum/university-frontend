import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";
import { AppHeader } from "@/components/AppHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { RoleGuard } from "@/components/RoleGuard";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function AppLayout({ children, title = "Dashboard" }: AppLayoutProps) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [collapsed, setCollapsed] = useState(false);
  const { user, role, ready, signOut } = useAuth();

  useEffect(() => {
    if (ready && !user) {
      navigate("/auth/login");
    }
  }, [ready, user, navigate]);

  const handleRoleSwitch = () => {
    // Role switching is no longer supported with real auth; sign out to switch
    signOut().then(() => navigate("/auth/login"));
  };

  const sidebarWidth = collapsed ? 60 : 240;

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background flex">
      <AppSidebar collapsed={collapsed} role={role} user={user} onSignOut={signOut} />

      <div
        className="flex-1 flex flex-col min-w-0 transition-all duration-300"
        style={{ marginLeft: isMobile ? 0 : `${sidebarWidth}px` }}
      >
        <AppHeader
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
          title={title}
          userName={user.name}
          userEmail={user.email}
          userDepartment={user.department}
          userRole={role}
          onRoleSwitch={handleRoleSwitch}
          onSignOut={signOut}
        />
        {/* p-3 on mobile, p-6 on desktop; pb clears bottom nav on mobile */}
        <main className="flex-1 p-3 sm:p-5 md:p-6 pb-20 md:pb-6 overflow-x-hidden">
          <RoleGuard role={role}>
            {children}
          </RoleGuard>
        </main>
      </div>

      <MobileBottomNav />
    </div>
  );
}
