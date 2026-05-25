import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckSquare, Send, CheckCircle, HelpCircle } from 'lucide-react';
import { dbSim } from '../lib/supabase';
import { motion } from 'motion/react';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [budget, setBudget] = useState('$3,000 - $5,000');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const budgetOptions = [
    "Under $1,500",
    "$1,500 - $3,000",
    "$3,000 - $5,000",
    "$5,000 - $8,000",
    "$8,000+"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setError('');
    setLoading(true);

    const inquiryPayload = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || 'Not specified',
      budget,
      message: message.trim(),
      status: 'new' as const,
      createdAt: new Date().toISOString()
    };

    try {
      await dbSim.insert('inquiries', inquiryPayload);
      setSuccess(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch {
      // Fallback local persistence if offline
      try {
        const localInq = JSON.parse(localStorage.getItem('inquiries') || '[]');
        localInq.push(inquiryPayload);
        localStorage.setItem('inquiries', JSON.stringify(localInq));
        setSuccess(true);
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      } catch {
        setError("Failed to register inquiry at the moment.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="contact-page-layout" className="pt-28 pb-20 bg-[#f8fafc] dark:bg-[#030712] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Banner header */}
        <div className="text-left max-w-2xl">
          <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
            Client Onboarding
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl text-zinc-900 dark:text-white tracking-tight mt-3">
            Start project.
          </h1>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mt-5 leading-relaxed">
            Let's evaluate your interface components, schedule a brief walkthrough, and draft an estimated framework budget. Send details below!
          </p>
        </div>

        {/* Content Box Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mt-16 text-left">
          
          {/* Contact coordinates column (Span 4) */}
          <div className="lg:col-span-5 flex flex-col gap-8">
            <div className="flex flex-col gap-6">
              <h2 className="font-sans font-black text-xl sm:text-2xl text-zinc-900 dark:text-white tracking-tight">
                Quick Coordinates
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
                Prefer mail desk over forms? Send us direct project details or schedule a live video consultation using these credentials:
              </p>
            </div>

            <div className="flex flex-col gap-5 text-sm sm:text-sm">
              <div className="flex items-center gap-3.5 p-4 border border-slate-200/60 dark:border-zinc-805/60 rounded-2xl bg-white dark:bg-zinc-900/20 shadow-sm">
                <div className="h-9 w-9 bg-[#16c47f]/10 text-[#16c47f] rounded-lg flex items-center justify-center">
                  <Mail size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono block uppercase">Client Desk</span>
                  <a href="mailto:kedretech@gmail.com" className="font-semibold text-zinc-900 dark:text-white hover:text-[#16c47f] transition-colors">
                    kedretech@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 border border-slate-200/60 dark:border-zinc-805/60 rounded-2xl bg-white dark:bg-zinc-900/20 shadow-sm">
                <div className="h-9 w-9 bg-[#16c47f]/10 text-[#16c47f] rounded-lg flex items-center justify-center">
                  <Phone size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono block uppercase">Sales Representative</span>
                  <a href="https://wa.me/84908195656" target="_blank" rel="noopener noreferrer" className="font-semibold text-zinc-900 dark:text-white hover:text-[#16c47f] transition-colors">
                    0908195656
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-4 border border-slate-200/60 dark:border-zinc-805/60 rounded-2xl bg-white dark:bg-zinc-900/20 shadow-sm">
                <div className="h-9 w-9 bg-[#16c47f]/10 text-[#16c47f] rounded-lg flex items-center justify-center">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono block uppercase">Location</span>
                  <span className="font-semibold text-zinc-900 dark:text-white">
                    Amsterdam Center Studio, NL
                  </span>
                </div>
              </div>
            </div>

            {/* Embedded Google Maps locator */}
            <div className="aspect-[16/10] w-full rounded-[24px] overflow-hidden border border-zinc-200 dark:border-zinc-900/60 bg-zinc-100 dark:bg-zinc-90 w-full bg-zinc-100 dark:bg-zinc-900">
              <iframe
                title="Kedre Tech Amsterdam Space"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d77983.3320297495!2d4.821101968603413!3d52.37021600870375!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47c63fb5949a7755%3A0x6600fd4cb7c0245d!2sAmsterdam!5e0!3m2!1sen!2snl!4v1716300000000!5m2!1sen!2snl"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="lg:col-span-1" />

          {/* Form Onboarding (Span 6) */}
          <div className="lg:col-span-6 bg-white dark:bg-zinc-900/20 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-8 shadow-sm">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-405 text-zinc-400 block mb-6">Onboarding Specifications</span>
            
            {!success ? (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-504 text-zinc-650 dark:text-zinc-400 uppercase tracking-wide">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="e.g. Warren Buffett"
                    className="w-full bg-white dark:bg-zinc-90 px-4 py-3 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 uppercase tracking-wide">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="business@corp.com"
                      className="w-full bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-4 py-3 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 uppercase tracking-wide">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-4 py-3 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] outline-none"
                    />
                  </div>
                </div>

                {/* Budget selector */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 uppercase tracking-wide">
                    Estimated Project Budget *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {budgetOptions.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setBudget(opt)}
                        className={`py-3 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          budget === opt
                            ? 'bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-950'
                            : 'bg-white dark:bg-zinc-950 text-zinc-500 border-zinc-200 dark:border-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-zinc-650 dark:text-zinc-400 uppercase tracking-wide">
                    Let us know what you want to build *
                  </label>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    placeholder="Describe your design inspirations (e.g. Stripe, Linear), target audience, and must-have features..."
                    className="w-full bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-4 py-3 border border-zinc-200 dark:border-zinc-855 rounded-xl text-xs focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] outline-none"
                  />
                </div>

                {error && (
                  <p className="text-rose-500 text-xs font-semibold">{error}</p>
                )}

                <button
                  id="submit-inquiry-btn"
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-[#16c47f] hover:bg-[#14b071] text-white font-bold rounded-xl transition-all shadow-lg shadow-[#16c47f]/15 flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  {loading ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Submit Specifications
                      <Send size={13} />
                    </>
                  )}
                </button>
              </form>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-10 gap-4 text-center text-emerald-600 dark:text-emerald-400"
              >
                <CheckCircle size={48} className="animate-bounce" />
                <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-xl">Specifications registered!</h3>
                <p className="text-xs text-zinc-505 dark:text-zinc-455 text-zinc-500 leading-relaxed font-normal max-w-sm">
                  We have cataloged your credentials inside our secure database. Our senior engineer will analyze your request and send a detailed design draft within 24 hours.
                </p>
                <button
                  id="reset-form-btn"
                  onClick={() => setSuccess(false)}
                  className="mt-4 text-xs font-mono font-bold uppercase tracking-wider text-[#16c47f]"
                >
                  Post another request
                </button>
              </motion.div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
export {};
