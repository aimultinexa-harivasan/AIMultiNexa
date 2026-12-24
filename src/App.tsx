import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { FirebaseProvider } from './context/FirebaseContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { PathsPage } from './pages/PathsPage';
import { PathDetailPage } from './pages/PathDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { LibraryPage } from './pages/LibraryPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { BlogPage } from './pages/BlogPage';
import { AboutPage } from './pages/AboutPage';
import { LoginPage } from './pages/LoginPage';
import { PhasePlaceholderPage } from './pages/PhasePlaceholderPage';
import { NotFoundPage } from './pages/NotFoundPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ThemeProvider>
      <FirebaseProvider>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col bg-white text-[#0B1437] dark:bg-[#070C24] dark:text-[#F4F6FC]">
              <Navbar />
              <div className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/paths" element={<PathsPage />} />
                  <Route path="/paths/:slug" element={<PathDetailPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/login" element={<LoginPage />} />

                  {/* Library, docs, blueprints, and Shorts */}
                  <Route path="/library" element={<LibraryPage />} />
                  <Route
                    path="/lessons/:slug"
                    element={
                      <PhasePlaceholderPage
                        title="Lesson workspace"
                        phase={2}
                        description="Full interactive lessons with learning objectives, runnable code blocks, copy buttons, diagrams, exercises, and completion controls are scheduled for Phase 2."
                      />
                    }
                  />
                  <Route
                    path="/projects/:slug"
                    element={
                      <PhasePlaceholderPage
                        title="Project brief"
                        phase={2}
                        description="Detailed capstone specifications with step-by-step instructions and interactive checklists will launch in Phase 2."
                      />
                    }
                  />
                  <Route path="/resources" element={<ResourcesPage />} />

                  {/* Phase 3: Authentication, dashboard, progress */}
                  <Route
                    path="/register"
                    element={<LoginPage />}
                  />
                  <Route
                    path="/reset-password"
                    element={
                      <PhasePlaceholderPage
                        title="Reset password"
                        phase={3}
                        description="Password reset flows will be enabled if email/password authentication is activated in the Firebase Console."
                      />
                    }
                  />
                <Route
                  path="/dashboard"
                  element={
                    <PhasePlaceholderPage
                      title="Learner dashboard"
                      phase={3}
                      description="Your enrolled learning paths, saved progress, and continue-learning queue will appear here in Phase 3."
                    />
                  }
                />

                {/* Blog, videos, and admin console */}
                <Route path="/blog" element={<BlogPage />} />
                <Route
                  path="/blog/:slug"
                  element={
                    <PhasePlaceholderPage
                      title="Article"
                      phase={4}
                      description="Full technical articles with safe Markdown rendering and verified references launch in Phase 4."
                    />
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <PhasePlaceholderPage
                      title="Admin studio"
                      phase={4}
                      description="Role-verified content management for creating, previewing, publishing, and deleting courses, lessons, projects, and posts is planned for Phase 4."
                    />
                  }
                />

                {/* Phase 5: AI Assistant */}
                <Route
                  path="/assistant"
                  element={
                    <PhasePlaceholderPage
                      title="AI study assistant"
                      phase={5}
                      description="The lesson-aware, streaming server-side AI assistant with uncertainty indicators and daily usage limits will be built in Phase 5."
                    />
                  }
                />

                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </BrowserRouter>
      </QueryClientProvider>
      </FirebaseProvider>
    </ThemeProvider>
  );
}
