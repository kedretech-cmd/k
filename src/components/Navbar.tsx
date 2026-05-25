import { useState, useEffect } from 'react';
import { Menu, X, Sun, Moon, Laptop, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import KedreLogo from './KedreLogo';

interface NavbarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  user?: any;
  isAdmin?: boolean;
}

export default function Navbar({
  currentPage,
  onPageChange,
  isDarkMode,
  onToggleDarkMode,
  user,
  isAdmin
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'blog', label: 'Blog' },
    { id: 'about', label: 'About Us' },
    { id: 'contact', label: 'Contact' }
  ];

  const handleNavClick = (id: string) => {
    onPageChange(id);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md border-b border-zinc-200/50 dark:border-zinc-800/50 shadow-sm py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo / Brand Name */}
        <button
          id="navbar-logo-btn"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2 text-left group"
        >
          <KedreLogo size={32} />
          <div>
            <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-display">
              Kedre<span className="text-[#16c47f]">Tech</span>
            </span>
          </div>
        </button>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`transition-colors cursor-pointer pb-1 relative hover:text-[#16c47f] ${
                    currentPage === item.id || (item.id === 'blog' && currentPage === 'single-blog')
                      ? 'text-[#16c47f]'
                      : 'text-slate-600 dark:text-zinc-400'
                  }`}
                >
                  {item.label}
                  {(currentPage === item.id || (item.id === 'blog' && currentPage === 'single-blog')) && (
                    <motion.div
                      layoutId="activeUnderline"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#16c47f] rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>

          {/* Theme Switcher & Dashboard Shortcut */}
          <div className="flex items-center gap-3.5 border-l border-slate-200/80 dark:border-zinc-800 pl-6">
            <button
              id="theme-toggle-btn"
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Toggle Dark/Light Mode"
            >
              {isDarkMode ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {(!user || isAdmin) && (
              <button
                id="nav-dashboard-btn"
                onClick={() => handleNavClick('admin')}
                className={`p-2 rounded-lg text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer ${
                  currentPage === 'admin' ? 'text-[#16c47f] bg-zinc-100 dark:bg-zinc-900' : ''
                }`}
                title="Sign In"
              >
                <Laptop size={19} />
              </button>
            )}

            <button
              id="navbar-cta-btn"
              onClick={() => handleNavClick('contact')}
              className="px-5 py-2.5 bg-slate-900 text-white rounded-full text-xs font-semibold hover:bg-slate-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 transition-all shadow-lg shadow-slate-200 dark:shadow-none hover:scale-102 cursor-pointer"
            >
              Start Your Project
            </button>
          </div>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            id="mobile-theme-toggle-btn"
            onClick={onToggleDarkMode}
            className="p-2.5 rounded-lg text-zinc-500 dark:text-zinc-400 cursor-pointer"
          >
            {isDarkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {(!user || isAdmin) && (
            <button
              id="mobile-dashboard-btn"
              onClick={() => handleNavClick('admin')}
              className={`p-2.5 rounded-lg text-zinc-500 dark:text-zinc-400 cursor-pointer ${
                currentPage === 'admin' ? 'text-[#16c47f]' : ''
              }`}
            >
              <Laptop size={19} />
            </button>
          )}

          <button
            id="mobile-menu-toggle-btn"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2.5 rounded-lg text-zinc-700 dark:text-zinc-200 focus:outline-none cursor-pointer"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-nav-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden bg-white/95 dark:bg-zinc-950/95 border-b border-zinc-200/80 dark:border-zinc-800/80 backdrop-blur-lg overflow-hidden"
          >
            <div className="px-6 py-5 flex flex-col gap-4">
              <ul className="flex flex-col gap-3">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <button
                      id={`mobile-nav-link-${item.id}`}
                      onClick={() => handleNavClick(item.id)}
                      className={`block w-full text-left font-medium py-2 rounded-lg px-3 transition-colors ${
                        currentPage === item.id
                          ? 'text-[#16c47f] bg-zinc-100 dark:bg-zinc-900'
                          : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="border-t border-zinc-200 dark:border-zinc-800 pt-4 flex flex-col gap-3.5">
                {(!user || isAdmin) && (
                  <button
                    id="mobile-dashboard-link-btn"
                    onClick={() => handleNavClick('admin')}
                    className="inline-flex items-center justify-center gap-2 border border-zinc-200 dark:border-zinc-800 rounded-xl py-2.5 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors text-sm font-medium"
                  >
                    <Laptop size={16} />
                    Sign In
                  </button>
                )}

                <button
                  id="mobile-navbar-cta-btn"
                  onClick={() => handleNavClick('contact')}
                  className="inline-flex items-center justify-center gap-1.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold py-3 rounded-xl shadow-md text-sm"
                >
                  Start Project Applet
                  <ArrowRight size={14} className="text-[#16c47f]" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
