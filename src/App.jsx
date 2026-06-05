import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useTheme } from "./context/ThemeContext";
import AppSidebar from "./components/AppSidebar";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "./components/ui/sidebar";
import { Separator } from "./components/ui/separator";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import AIChat from "./pages/AIChat";
import Family from "./pages/Family";
import Goals from "./pages/Goals";
import NetWorth from "./pages/NetWorth";
import Recurring from "./pages/Recurring";
import Calendar from "./pages/Calendar";
import Profile from "./pages/Profile";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/transactions": "Transactions",
  "/budgets": "Budgets",
  "/goals": "Goals",
  "/networth": "Net Worth",
  "/recurring": "Recurring",
  "/calendar": "Calendar",
  "/family": "Family",
  "/ai": "AI Assistant",
  "/profile": "Profile",
};

function PrivateRoute({ children }) {
  const { token, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }
  return token ? children : <Navigate to="/login" />;
}

function AppLayout({ children }) {
  const { theme } = useTheme();

  return (
    <SidebarProvider className={theme === "dark" ? "dark" : ""}>
      <AppSidebar />
      <SidebarInset className={theme === "dark" ? "dark-grid-bg bg-background" : "bg-background"}>
        {/* Top bar */}
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <BreadcrumbTitle />
        </header>
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function BreadcrumbTitle() {
  // Get title from current path
  const path = window.location.pathname;
  const title = PAGE_TITLES[path] || "FinTrack";
  return (
    <span className="font-semibold text-foreground text-sm">{title}</span>
  );
}

export default function App() {
  const { token } = useAuth();
  const { theme } = useTheme();

  if (!token) {
    return (
      <div className={`min-h-screen ${theme === "dark" ? "dark" : ""}`}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    );
  }

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/transactions" element={<PrivateRoute><Transactions /></PrivateRoute>} />
        <Route path="/budgets" element={<PrivateRoute><Budgets /></PrivateRoute>} />
        <Route path="/goals" element={<PrivateRoute><Goals /></PrivateRoute>} />
        <Route path="/networth" element={<PrivateRoute><NetWorth /></PrivateRoute>} />
        <Route path="/recurring" element={<PrivateRoute><Recurring /></PrivateRoute>} />
        <Route path="/calendar" element={<PrivateRoute><Calendar /></PrivateRoute>} />
        <Route path="/family" element={<PrivateRoute><Family /></PrivateRoute>} />
        <Route path="/ai" element={<PrivateRoute><AIChat /></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/login" element={<Navigate to="/" />} />
        <Route path="/register" element={<Navigate to="/" />} />
      </Routes>
    </AppLayout>
  );
}
