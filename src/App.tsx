import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useTheme } from "@/hooks/useTheme";
import Layout from "@/components/layout/Layout";
import HomePage from "@/pages/HomePage";
import ScrollToTop from "./components/ScrollToTop";
import BackToTop from "./components/shared/BackToTop";

// Lazy-loaded pages — only downloaded when the user navigates to them
const DownloadPage = lazy(() => import("@/pages/DownloadPage"));
const NewsPage = lazy(() => import("@/pages/NewsPage"));
const PostDetailPage = lazy(() => import("@/pages/PostDetailPage"));

const CommunityPage = lazy(() => import("@/pages/CommunityPage"));
const LoginPage = lazy(() => import("@/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/pages/RegisterPage"));
const AuthPage = lazy(() => import("@/pages/AuthPage")); // legacy
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const CreatePostPage = lazy(() => import("@/pages/CreatePostPage"));
const MyPostsPage = lazy(() => import("@/pages/MyPostsPage"));
const DepositPage = lazy(() => import("@/pages/DepositPage"));
const TopServerPage = lazy(() => import("@/pages/TopServerPage"));
const AccountPage = lazy(() => import("@/pages/AccountPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const WelcomePopup = lazy(() => import("./components/WelcomePopup"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // Data stays fresh for 2 minutes
      gcTime: 1000 * 60 * 10,   // Cache kept for 10 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Minimal loading spinner for Suspense fallback
function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

const App = () => {
  const { isDark, toggle } = useTheme();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <BackToTop />
          <Suspense fallback={null}>
            <WelcomePopup />
          </Suspense>
          <Routes>
            {/* Auth pages */}
            <Route path="/login" element={<Suspense fallback={<PageLoader />}><LoginPage /></Suspense>} />
            <Route path="/register" element={<Suspense fallback={<PageLoader />}><RegisterPage /></Suspense>} />
            <Route path="/auth" element={<Suspense fallback={<PageLoader />}><LoginPage /></Suspense>} />
            {/* Admin page - own layout */}
            <Route path="/admin" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><AdminPage /></Suspense></Layout>} />
            <Route path="/create-post" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><CreatePostPage /></Suspense></Layout>} />
            <Route path="/my-posts" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><MyPostsPage /></Suspense></Layout>} />
            <Route path="/deposit" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><DepositPage /></Suspense></Layout>} />
            <Route path="/account" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><AccountPage /></Suspense></Layout>} />
            {/* Public pages with layout */}
            <Route path="/" element={<Layout isDark={isDark} onToggleTheme={toggle}><HomePage /></Layout>} />
            <Route path="/download" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><DownloadPage /></Suspense></Layout>} />
            <Route path="/news" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><NewsPage /></Suspense></Layout>} />
            <Route path="/news/:id/:slug" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><PostDetailPage /></Suspense></Layout>} />
            <Route path="/news/:id" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><PostDetailPage /></Suspense></Layout>} />
            {/* Redirects for old URLs */}
            <Route path="/events" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><NewsPage /></Suspense></Layout>} />
            <Route path="/guides" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><NewsPage /></Suspense></Layout>} />

            <Route path="/community" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><CommunityPage /></Suspense></Layout>} />
            <Route path="/top-server" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><TopServerPage /></Suspense></Layout>} />
            <Route path="/privacy" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><PrivacyPage /></Suspense></Layout>} />
            <Route path="/terms" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><TermsPage /></Suspense></Layout>} />
            <Route path="*" element={<Layout isDark={isDark} onToggleTheme={toggle}><Suspense fallback={<PageLoader />}><NotFound /></Suspense></Layout>} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
