import React, { useState, useEffect } from 'react';
import { Mail, Sparkles, X, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { dbSim } from '../lib/supabase';

export default function NewsletterPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem('newsletterPopupDismissed');
    if (!dismissed) {
      const timer = setTimeout(() => {
        setVisible(true);
      }, 15000); // 15 seconds delay
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    sessionStorage.setItem('newsletterPopupDismissed', 'true');
    setVisible(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const subscribers = await dbSim.get('subscribers', []);
      const exists = subscribers.find(s => s.email === email.trim().toLowerCase());

      if (!exists) {
        await dbSim.insert('subscribers', {
          id: crypto.randomUUID(),
          email: email.trim().toLowerCase(),
          createdAt: new Date().toISOString()
        });
      }

      setSuccess(true);
      setTimeout(() => {
        handleClose();
      }, 4000);
    } catch {
      // Fallback local persistence if offline
      const localSubs = JSON.parse(localStorage.getItem('subscribers') || '[]');
      if (!localSubs.includes(email.trim().toLowerCase())) {
        localSubs.push(email.trim().toLowerCase());
        localStorage.setItem('subscribers', JSON.stringify(localSubs));
      }
      setSuccess(true);
      setTimeout(() => {
        handleClose();
      }, 4500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <motion.div
            id="newsletter-popup-modal"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 30 }}
            transition={{ type: 'spring', damping: 25, stiffness: 180 }}
            className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-3xl p-6 sm:p-8 max-w-md w-full relative shadow-2xl overflow-hidden transition-colors"
          >
            {/* Background glowing gradients */}
            <div className="absolute top-0 right-0 h-40 w-40 bg-[#16c47f]/10 dark:bg-[#16c47f]/5 rounded-full blur-3xl pointer-events-none" />

            {/* Close button */}
            <button
              id="newsletter-popup-close"
              onClick={handleClose}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="text-center flex flex-col items-center">
              <div className="h-12 w-12 bg-[#16c47f]/15 dark:bg-[#16c47f]/10 text-[#16c47f] rounded-2xl flex items-center justify-center border border-[#16c47f]/30 mb-5 relative">
                <Mail size={24} />
                <Sparkles size={14} className="absolute -top-1.5 -right-1.5 animate-spin" style={{ animationDuration: '6s' }} />
              </div>

              <h3 className="font-sans font-extrabold text-xl text-zinc-900 dark:text-white tracking-tight">
                Get the Tech Edge
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2.5 max-w-sm leading-relaxed">
                Join our private list representing over 5,000 tech founders and digital managers. Get standard design metrics, full-stack blueprints, and conversion tips absolutely free.
              </p>

              {!success ? (
                <form onSubmit={handleSubmit} className="w-full mt-6">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your personal or business email"
                    required
                    className="w-full px-4 py-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-xl focus:outline-none focus:border-[#16c47f] text-sm text-center font-medium placeholder:font-normal outline-none focus:ring-1 focus:ring-[#16c47f]"
                  />
                  <button
                    id="newsletter-popup-submit"
                    type="submit"
                    disabled={loading || !email}
                    className="w-full py-3 h-11 bg-[#16c47f] hover:bg-[#14b071] text-white font-bold rounded-xl shadow-lg shadow-[#16c47f]/20 transition-all flex items-center justify-center text-sm cursor-pointer disabled:opacity-50 mt-3"
                  >
                    {loading ? (
                      <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Join the Newsletter"
                    )}
                  </button>
                  <span className="block text-[10px] text-zinc-400 mt-3 uppercase tracking-wider font-mono">
                    ✦ Zero Spam. Unsubscribe at any time.
                  </span>
                </form>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 flex flex-col items-center text-emerald-600 dark:text-emerald-400 gap-2.5"
                >
                  <CheckCircle size={44} className="animate-bounce" />
                  <span className="text-sm font-bold">You are in the circle!</span>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
                    Check your inbox for our foundational onboarding toolkit. Closing in a few seconds...
                  </p>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
export {};
