import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AppLayout } from "@/components/AppLayout";
import Auth from "@/pages/Auth";
import NotFound from "@/pages/NotFound";

// Admin pages
import AdminDashboard from "@/pages/admin/Dashboard";
import Students from "@/pages/admin/Students";
import Graduations from "@/pages/admin/Graduations";
import Payments from "@/pages/admin/Payments";
import Attendance from "@/pages/admin/Attendance";
import CalendarPage from "@/pages/admin/CalendarPage";

// Student pages
import StudentDashboard from "@/pages/student/StudentDashboard";
import StudentProfile from "@/pages/student/StudentProfile";
import StudentPayments from "@/pages/student/StudentPayments";
import StudentAttendance from "@/pages/student/StudentAttendance";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/auth" replace />} />
            <Route path="/auth" element={<Auth />} />

            <Route element={<AppLayout requiredRole="admin" />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/alunos" element={<Students />} />
              <Route path="/admin/graduacoes" element={<Graduations />} />
              <Route path="/admin/pagamentos" element={<Payments />} />
              <Route path="/admin/presenca" element={<Attendance />} />
              <Route path="/admin/calendario" element={<CalendarPage />} />
            </Route>

            <Route element={<AppLayout requiredRole="student" />}>
              <Route path="/aluno" element={<StudentDashboard />} />
              <Route path="/aluno/perfil" element={<StudentProfile />} />
              <Route path="/aluno/pagamentos" element={<StudentPayments />} />
              <Route path="/aluno/presenca" element={<StudentAttendance />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
console.log(import.meta.env.VITE_SUPABASE_URL);
