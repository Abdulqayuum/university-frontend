import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { NotificationsProvider } from "./hooks/useNotifications";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/auth/Login";
import Dashboard from "./pages/app/Dashboard";
import Students from "./pages/app/Students";
import StudentRecords from "./pages/app/StudentRecords";
import Admissions from "./pages/app/Admissions";
import AdmissionsEnrollment from "./pages/app/AdmissionsEnrollment";
import AdmissionsMerit from "./pages/app/AdmissionsMerit";
import Academics from "./pages/app/Academics";
import AcademicsCourses from "./pages/app/AcademicsCourses";
import Attendance from "./pages/app/Attendance";
import Finance from "./pages/app/Finance";
import FinanceInvoices from "./pages/app/FinanceInvoices";
import Timetable from "./pages/app/Timetable";
import Exams from "./pages/app/Exams";
import Communication from "./pages/app/Communication";
import Reports from "./pages/app/Reports";
import Settings from "./pages/app/Settings";
import HR from "./pages/app/HR";
import HRProfile from "./pages/app/HRProfile";
import LibraryPage from "./pages/app/Library";
import Hostel from "./pages/app/Hostel";
import Transport from "./pages/app/Transport";
import Notifications from "./pages/app/Notifications";
import Forbidden from "./pages/app/Forbidden";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <NotificationsProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth/login" element={<Login />} />
              <Route path="/app/dashboard" element={<Dashboard />} />
              <Route path="/app/students" element={<Students />} />
              <Route path="/app/students/records" element={<StudentRecords />} />
              <Route path="/app/admissions" element={<Admissions />} />
              <Route path="/app/admissions/enrollment" element={<AdmissionsEnrollment />} />
              <Route path="/app/admissions/merit" element={<AdmissionsMerit />} />
              <Route path="/app/academics" element={<Academics />} />
              <Route path="/app/academics/courses" element={<AcademicsCourses />} />
              <Route path="/app/attendance" element={<Attendance />} />
              <Route path="/app/finance" element={<Finance />} />
              <Route path="/app/finance/invoices" element={<FinanceInvoices />} />
              <Route path="/app/timetable" element={<Timetable />} />
              <Route path="/app/exams" element={<Exams />} />
              <Route path="/app/results" element={<Exams />} />
              <Route path="/app/communication" element={<Communication />} />
              <Route path="/app/reports" element={<Reports />} />
              <Route path="/app/settings" element={<Settings />} />
              <Route path="/app/hr" element={<HR />} />
              <Route path="/app/hr/:id" element={<HRProfile />} />
              <Route path="/app/library" element={<LibraryPage />} />
              <Route path="/app/hostel" element={<Hostel />} />
              <Route path="/app/transport" element={<Transport />} />
              <Route path="/app/notifications" element={<Notifications />} />
              <Route path="/app/forbidden" element={<Forbidden />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </NotificationsProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
