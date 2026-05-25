import { useState, useEffect } from 'react';
import { Shield, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function CookiePopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      const timer = setTimeout(() => {
        setVisible(true);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setVisible(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookieConsent', 'declined');
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          id="cookie-consent-popup"
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="fixed bottom-6 left-6 z-40 max-w-sm w-[90vw] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-2xl shadow-2xl p-4 transition-colors"
        >
          <div className="flex gap-3">
            <div className="h-10 w-10 shrink-0 bg-[#16c47f]/10 text-[#16c47f] rounded-xl flex items-center justify-center border border-[#16c47f]/20">
              <Shield size={20} />
            </div>

            <div className="flex-1 text-left">
              <div className="flex items-center justify-between">
                <h4 className="font-sans font-bold text-sm text-zinc-900 dark:text-white">
                  Cookie Preferences
                </h4>
                <button
                  id="cookie-close-btn"
                  onClick={handleDecline}
                  className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>

              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mt-1.5">
                We utilize essential analytics cookies to optimize performance, measure site metrics, and deliver a frictionless reading experience.
              </p>

              <div className="flex items-center gap-2.5 mt-4">
                <button
                  id="cookie-decline-btn"
                  onClick={handleDecline}
                  className="text-xs font-semibold text-zinc-650 dark:text-zinc-450 hover:text-zinc-900 dark:hover:text-white cursor-pointer px-1 py-1"
                >
                  Decline
                </button>
                <button
                  id="cookie-accept-btn"
                  onClick={handleAccept}
                  className="text-xs bg-[#16c47f] hover:bg-[#14b071] text-white font-semibold px-4 py-2 rounded-xl transition-colors shadow-sm cursor-pointer ml-auto"
                >
                  Accept All
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
