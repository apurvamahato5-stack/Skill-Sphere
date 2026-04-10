import { Suspense, lazy } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

const HomePage = lazy(() => import("@/pages/HomePage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const SignupPage = lazy(() => import("@/pages/SignupPage"));
const CoursesPage = lazy(() => import("@/pages/CoursesPage"));
const CourseDetailPage = lazy(() => import("@/pages/CourseDetailPage"));
const StudentDashboard = lazy(() => import("@/pages/StudentDashboard"));
const InstructorDashboard = lazy(() => import("@/pages/InstructorDashboard"));
const AdminPanel = lazy(() => import("@/pages/AdminPanel"));
const PaymentPage = lazy(() => import("@/pages/PaymentPage"));
const PaymentSuccessPage = lazy(() => import("@/pages/PaymentSuccessPage"));
const LearningPage = lazy(() => import("@/pages/LearningPage"));
const WishlistPage = lazy(() => import("@/pages/WishlistPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const CertificatePage = lazy(() => import("@/pages/CertificatePage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
    </div>
  );
}

function NoNavRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Component />
    </Suspense>
  );
}

function WithNavRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <>
      <Navbar />
      <Suspense fallback={<LoadingFallback />}>
        <Component />
      </Suspense>
    </>
  );
}

function DashboardRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <LoadingFallback />;
  if (!user) {
    window.location.href = "/login";
    return null;
  }
  return (
    <>
      <Navbar />
      <Suspense fallback={<LoadingFallback />}>
        {user.role === "admin" ? (
          <AdminPanel />
        ) : user.role === "instructor" ? (
          <InstructorDashboard />
        ) : (
          <StudentDashboard />
        )}
      </Suspense>
    </>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <WithNavRoute component={HomePage} />} />
      <Route path="/login" component={() => <NoNavRoute component={LoginPage} />} />
      <Route path="/signup" component={() => <NoNavRoute component={SignupPage} />} />
      <Route path="/courses" component={() => <WithNavRoute component={CoursesPage} />} />
      <Route path="/courses/:courseId" component={() => <WithNavRoute component={CourseDetailPage} />} />
      <Route path="/dashboard" component={DashboardRoute} />
      <Route path="/admin" component={() => <WithNavRoute component={AdminPanel} />} />
      <Route path="/instructor/dashboard" component={() => <WithNavRoute component={InstructorDashboard} />} />
      <Route path="/payment/success" component={() => <WithNavRoute component={PaymentSuccessPage} />} />
      <Route path="/payment/:courseId" component={() => <WithNavRoute component={PaymentPage} />} />
      <Route path="/learn/:courseId" component={() => <NoNavRoute component={LearningPage} />} />
      <Route path="/wishlist" component={() => <WithNavRoute component={WishlistPage} />} />
      <Route path="/about" component={() => <WithNavRoute component={AboutPage} />} />
      <Route path="/contact" component={() => <WithNavRoute component={ContactPage} />} />
      <Route path="/certificate/:enrollmentId" component={() => <NoNavRoute component={CertificatePage} />} />
      <Route component={() => <WithNavRoute component={NotFoundPage} />} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
