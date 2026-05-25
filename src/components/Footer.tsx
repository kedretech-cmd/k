import React, { useState } from 'react';
import { Mail, ArrowRight, Github, Twitter, Linkedin, MessageSquare, CheckCircle } from 'lucide-react';
import KedreLogo from './KedreLogo';
import { dbSim } from '../lib/supabase';

interface FooterProps {
  onPageChange: (page: string) => void;
}

export default function Footer({ onPageChange }: FooterProps) {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setError('');
    setLoading(true);

    try {
      const subscribers = await dbSim.get('subscribers', []);
      const exists = subscribers.find(s => s.email === email.trim().toLowerCase());
      
      if (exists) {
        setSuccess(true);
        setEmail('');
        setLoading(false);
        return;
      }

      await dbSim.insert('subscribers', {
        id: crypto.randomUUID(),
        email: email.trim().toLowerCase(),
        createdAt: new Date().toISOString()
      });

      setSuccess(true);
      setEmail('');
    } catch (err: any) {
      console.error("Subscription error:", err);
      // Fallback local persistence if offline
      try {
        const localSubs = JSON.parse(localStorage.getItem('subscribers') || '[]');
        localSubs.push(email.trim().toLowerCase());
        localStorage.setItem('subscribers', JSON.stringify(localSubs));
        setSuccess(true);
        setEmail('');
      } catch {
        setError("Failed to subscribe at the moment.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLinkClick = (pageId: string) => {
    onPageChange(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="global-footer" className="bg-zinc-50 dark:bg-zinc-950 border-t border-zinc-200/50 dark:border-zinc-900/50 pt-16 pb-12 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 overflow-hidden">
          {/* Brand block (Grid Span 4) */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            <div className="flex items-center gap-2">
              <KedreLogo size={32} />
              <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white font-display">
                Kedre<span className="text-[#16c47f]">Tech</span>
              </span>
            </div>
            
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              We engineer world-class, ultra-modern, high-converting digital websites and customized platforms inspired by Silicon Valley's supreme startup designs.
            </p>

            {/* Socials */}
            <div className="flex items-center gap-3.5 mt-2">
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:text-white hover:bg-[#16c47f] hover:border-[#16c47f] transition-all text-zinc-500 dark:text-zinc-400">
                <Twitter size={16} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:text-white hover:bg-[#16c47f] hover:border-[#16c47f] transition-all text-zinc-500 dark:text-zinc-400">
                <Linkedin size={16} />
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:text-white hover:bg-[#16c47f] hover:border-[#16c47f] transition-all text-zinc-500 dark:text-zinc-400">
                <Github size={16} />
              </a>
              <a href="https://wa.me/84908195656" target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:text-white hover:bg-[#16c47f] hover:border-[#16c47f] transition-all text-zinc-500 dark:text-zinc-400">
                <MessageSquare size={16} />
              </a>
            </div>
          </div>

          {/* Links block (Grid Span 4) */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Company
              </span>
              <ul className="flex flex-col gap-2.5 text-sm font-medium text-zinc-650 dark:text-zinc-400">
                <li><button onClick={() => handleLinkClick('home')} className="hover:text-[#16c47f] cursor-pointer">Home</button></li>
                <li><button onClick={() => handleLinkClick('services')} className="hover:text-[#16c47f] cursor-pointer">Services</button></li>
                <li><button onClick={() => handleLinkClick('portfolio')} className="hover:text-[#16c47f] cursor-pointer">Portfolio</button></li>
                <li><button onClick={() => handleLinkClick('blog')} className="hover:text-[#16c47f] cursor-pointer">Daily Blogs</button></li>
                <li><button onClick={() => handleLinkClick('about')} className="hover:text-[#16c47f] cursor-pointer">About Us</button></li>
              </ul>
            </div>

            <div className="flex flex-col gap-4">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Legal & Support
              </span>
              <ul className="flex flex-col gap-2.5 text-sm font-medium text-zinc-650 dark:text-zinc-400">
                <li><button onClick={() => handleLinkClick('privacy')} className="hover:text-[#16c47f] cursor-pointer">Privacy Policy</button></li>
                <li><button onClick={() => handleLinkClick('terms')} className="hover:text-[#16c47f] cursor-pointer">Terms & Conditions</button></li>
                <li><button onClick={() => handleLinkClick('contact')} className="hover:text-[#16c47f] cursor-pointer">Contact Us</button></li>
                <li><a href="mailto:kedretech@gmail.com" className="hover:text-[#16c47f]">Help Desk</a></li>
              </ul>
            </div>
          </div>

          {/* Newsletter block (Grid Span 4) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Get Tech Bulletins
            </span>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Subscribe to get daily tech digests, layout concepts, and digital strategies delivered to your inbox.
            </p>

            <form onSubmit={handleSubscribe} className="relative mt-2">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  required
                  className="w-full pl-4 pr-12 py-3 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-xl focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] transition-all text-sm outline-none"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-1.5 top-1.5 bottom-1.5 px-3 rounded-lg bg-[#16c47f] hover:bg-[#14b071] text-white flex items-center justify-center transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ArrowRight size={16} />
                  )}
                </button>
              </div>

              {success && (
                <div className="mt-2.5 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                  <CheckCircle size={14} />
                  <span>Success! You are subscribed to our bulletin.</span>
                </div>
              )}
              {error && (
                <p className="mt-2 text-rose-500 text-xs font-medium">
                  {error}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom copyright block */}
        <div className="border-t border-slate-200/60 dark:border-zinc-900/60 mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-500 font-medium">
            &copy; {new Date().getFullYear()} Kedre Tech Solutions. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <div className="w-2 h-2 rounded-full bg-[#16c47f] animate-pulse"></div>
            <span>Systems Operational</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
