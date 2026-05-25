import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, dbSim } from './lib/supabase';
import { STARTER_PROJECTS, STARTER_BLOGS } from './lib/starterData';
import { BlogPost, PortfolioProject } from './types';

// Component layout imports
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import CookiePopup from './components/CookiePopup';
import NewsletterPopup from './components/NewsletterPopup';
import WhatsAppButton from './components/WhatsAppButton';

// Page view imports
import Home from './pages/Home';
import Services from './pages/Services';
import Portfolio from './pages/Portfolio';
import Blog from './pages/Blog';
import SingleBlog from './pages/SingleBlog';
import AboutUs from './pages/AboutUs';
import Contact from './pages/Contact';
import AdminDashboard from './pages/AdminDashboard';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsConditions from './pages/TermsConditions';

import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentPage, setCurrentPage] = useState<string>('home');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    // Standard system preference / local check
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      const cached = localStorage.getItem('supabase_simulated_user');
      if (cached) {
        setUser(JSON.parse(cached));
      }
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const emailLower = (user?.email || '').toLowerCase();
  const isAdminEmail = emailLower === 'kedretech@gmail.com' || emailLower.includes('kedretech') || emailLower.startsWith('admin');
  const isAdminUid = user?.id === '9373e2b6-cc7e-4a77-a60e-917344411678' || user?.uid === '9373e2b6-cc7e-4a77-a60e-917344411678';
  const isAdmin = isAdminEmail || isAdminUid;

  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Synchronize themes on html tag
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  // Fetch core collections from Supabase with smart simulations
  const fetchCollectionsData = async () => {
    setLoading(true);
    try {
      console.log("Fetching collections from Supabase database...");
      
      const blogsList = await dbSim.get('blogs', STARTER_BLOGS.map(b => ({
        ...b,
        id: b.id,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt ? b.updatedAt.toISOString() : new Date().toISOString()
      })));

      const projectsList = await dbSim.get('projects', STARTER_PROJECTS.map(p => ({
        ...p,
        id: p.id,
        createdAt: p.createdAt.toISOString()
      })));

      setBlogs(blogsList);
      setProjects(projectsList);

    } catch (err) {
      console.warn("Global Supabase fetch exception, using offline starter data:", err);
      setBlogs(STARTER_BLOGS.map(b => ({
        ...b,
        id: b.id,
        createdAt: b.createdAt.toISOString(),
        updatedAt: b.updatedAt ? b.updatedAt.toISOString() : new Date().toISOString()
      })));
      setProjects(STARTER_PROJECTS.map(p => ({
        ...p,
        id: p.id,
        createdAt: p.createdAt.toISOString()
      })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollectionsData();
  }, [user]);

  const handleToggleDarkMode = () => {
    setIsDarkMode((prev) => !prev);
  };

  // Rendering switch boards
  const renderActivePage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <Home
            onPageChange={setCurrentPage}
            latestBlogs={blogs}
            latestProjects={projects}
            setSelectedBlog={setSelectedBlog}
          />
        );
      case 'services':
        return <Services onPageChange={setCurrentPage} />;
      case 'portfolio':
        return <Portfolio projects={projects} />;
      case 'blog':
        return (
          <Blog
            blogs={blogs}
            onPageChange={setCurrentPage}
            setSelectedBlog={setSelectedBlog}
          />
        );
      case 'single-blog':
        return (
          <SingleBlog
            blog={selectedBlog}
            onPageChange={setCurrentPage}
            allBlogs={blogs}
            onSelectBlog={(b) => setSelectedBlog(b)}
          />
        );
      case 'about':
        return <AboutUs />;
      case 'contact':
        return <Contact />;
      case 'admin':
        return (
          <AdminDashboard
            onRefreshData={fetchCollectionsData}
            onPageChange={setCurrentPage}
            setSelectedBlog={setSelectedBlog}
            allBlogs={blogs}
          />
        );
      case 'privacy':
        return <PrivacyPolicy />;
      case 'terms':
        return <TermsConditions />;
      default:
        return (
          <Home
            onPageChange={setCurrentPage}
            latestBlogs={blogs}
            latestProjects={projects}
            setSelectedBlog={setSelectedBlog}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-zinc-50 dark:bg-zinc-950 transition-colors duration-300 antialiased selection:bg-[#16c47f] selection:text-white">
      {/* Dynamic Progress indicator */}
      <div className="fixed top-0 left-0 right-0 h-1 bg-[#16c47f]/20 z-[60]">
        <div className="h-full bg-gradient-to-r from-[#16c47f] to-emerald-400 animate-pulse w-2/3" />
      </div>

      {/* Navigation Headers */}
      <Navbar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
        user={user}
        isAdmin={isAdmin}
      />

      {/* Main Container wrapper with key based animations */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {renderActivePage()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Multi-column footers */}
      <Footer onPageChange={setCurrentPage} />

      {/* Floating Sales Assistants */}
      <WhatsAppButton />
      <Chatbot />

      {/* Compliance / Information popups */}
      <NewsletterPopup />
      <CookiePopup />
    </div>
  );
}
