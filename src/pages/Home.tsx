import { useState, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, Check, Sparkles, Code, ShoppingBag, Layers, Search, Award, Eye, MessageSquare, ChevronDown, ChevronUp, Clock, Bot, Send, HelpCircle } from 'lucide-react';
import { BlogPost, PortfolioProject } from '../types';
import { motion } from 'motion/react';

interface HomeProps {
  onPageChange: (page: string) => void;
  latestBlogs: BlogPost[];
  latestProjects: PortfolioProject[];
  setSelectedBlog: (blog: BlogPost) => void;
}

export default function Home({
  onPageChange,
  latestBlogs,
  latestProjects,
  setSelectedBlog
}: HomeProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // AI Interactive Q&A station states
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [customPrompt, setCustomPrompt] = useState('');

  const handleAskAI = async (queryText: string) => {
    const text = queryText.trim();
    if (!text) return;
    setAiQuestion(text);
    setAiAnswer('');
    setAiLoading(true);
    setAiError('');

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content: text }]
        })
      });
      const data = await response.json();
      if (response.ok && data.content) {
        setAiAnswer(data.content);
      } else {
        throw new Error(data.error || "Could not retrieve the answer from secure AI server.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Error executing AI request. Please make sure the service is online.');
    } finally {
      setAiLoading(false);
    }
  };

  // Auto rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { value: "48h", suffix: "", label: "First Prototype Delivery" },
    { value: "98%", suffix: "", label: "PageSpeed Index Scores" },
    { value: "50k+", suffix: "", label: "SaaS Users Supported" },
    { value: "40%", suffix: "+", label: "Checkout Conversion Increase" }
  ];

  const valueProps = [
    {
      title: "Apple-Grade Visual Quality",
      desc: "We don't do pre-made templates. Your digital storefront will be designed item-by-item to project premium expertise."
    },
    {
      title: "Blazing Production Speed",
      desc: "Leveraging custom React boilerplate engines and lightweight static caches, our compilations load in less than 0.8 seconds."
    },
    {
      title: "Serverless Database Scalability",
      desc: "Wired up with Firestore, your metrics databases, lead inquiries, and user authentication scale from zero to millions instantly."
    },
    {
      title: "Technically Optimized SEO",
      desc: "Built with rich structured schema markup, clean responsive frameworks, and maps optimization to bring organic, qualified leads."
    }
  ];

  const testimonials = [
    {
      quote: "Kedre Tech engineered our task marketplace dashboard with unmatched design precision. It is incredibly fluid and has completely automated our customer registration flows.",
      author: "Julius Vance",
      role: "CTO, Workflow Capital",
      company: "Linear-Inspired Product",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
    },
    {
      quote: "Their mastery of Modern Databases and Tailwind CSS allowed us to launch a premium subscription e-commerce site within three weeks. Conversations surged by 38% on day one.",
      author: "Helene Du Pont",
      role: "Founder, Verdant Cosmetic Group",
      company: "Verdant Apothecary E-Com",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&q=80"
    },
    {
      quote: "Outstanding developers who actually understand high-end Silicon Valley startup branding. They build fast, secure solutions optimized to drive actual organic leads.",
      author: "Chen Wei-Liang",
      role: "VP Innovation, Apex Securities",
      company: "Apex Dashboard Systems",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
    }
  ];

  const faqs = [
    {
      q: "What is your website design process?",
      a: "Our process is segmented into four fast-paced phases: Content Architecture & Blueprinting, High-Fidelity Design Mockups (Stripe/Apple visual style), React/Vite/Cloud Programming, and complete Technical SEO optimization with final Deployment."
    },
    {
      q: "How long does it typically take to launch a website?",
      a: "Bespoke high-converting landing pages take 1-2 weeks. Standard multi-page corporate websites take 2-4 weeks, while complex full-stack portals and webapps with customized content engines take 4-6 weeks."
    },
    {
      q: "Do you integrate with Custom Cloud Databases and APIs?",
      a: "Absolutely! We specialize in OAuth 2.0 logins, serverless Postgres / Supabase connections, safe Cloud storage bucketing, and secure microservices endpoint designs. We also develop customized dashboard backends so your team can easily manage portfolio projects, inquiries, and blogs."
    },
    {
      q: "Will my website be fully optimized for mobile devices and search engines?",
      a: "Yes. Every single component in our workflow is constructed using responsive Tailwind CSS. We also configure automated sitemap generation, rich microdata schema injections, and aim for 95+ PageSpeed scores to guarantee superior Google Page ranking."
    }
  ];

  const handleVisitBlog = (blog: BlogPost) => {
    setSelectedBlog(blog);
    onPageChange('single-blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div id="home-page-layout" className="relative pt-20 transition-colors duration-305">
      
      {/* 1. Hero Section */}
      <section className="relative px-6 pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden bg-white dark:bg-[#030712] transition-colors">
        {/* Soft floating background light blobs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-80 w-[80vw] bg-emerald-100/40 dark:bg-emerald-950/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center gap-1.5 bg-[#16c47f]/10 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-bold tracking-widest uppercase px-3.5 py-1.5 rounded-full mx-auto w-fit mb-6 border border-[#16c47f]/20"
          >
            <Sparkles size={12} className="animate-pulse" />
            Silicon Valley Grade Web Engineering
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-sans font-extrabold text-4xl sm:text-6xl lg:text-7xl text-zinc-900 dark:text-white leading-[1.1] tracking-tighter max-w-5xl mx-auto"
          >
            We build websites with <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#16c47f] to-emerald-500 font-black">Startup Authority</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto mt-6 leading-relaxed"
          >
            Kedre Tech engineers ultra-modern, lightning-fast digital solutions with custom layouts, custom animations, and automated content engines optimized to convert.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 overflow-hidden"
          >
            <button
              id="hero-cta-btn"
              onClick={() => onPageChange('contact')}
              className="w-full sm:w-auto px-7 py-3.5 bg-zinc-900 hover:bg-zinc-805 text-white dark:bg-white dark:hover:bg-zinc-100 dark:text-zinc-950 font-bold rounded-xl shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center gap-2 cursor-pointer"
            >
              Start Your Website
              <ArrowRight size={16} className="text-[#16c47f]" />
            </button>
            <button
              id="hero-portfolio-btn"
              onClick={() => onPageChange('portfolio')}
              className="w-full sm:w-auto px-7 py-3.5 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100/30 dark:hover:bg-zinc-900/30 text-zinc-750 dark:text-zinc-300 font-semibold rounded-xl transition-all cursor-pointer"
            >
              View Portfolio
            </button>
          </motion.div>

          {/* Floating UI Card Demonstration */}
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative mt-16 max-w-5xl mx-auto rounded-3xl border border-zinc-200/60 dark:border-zinc-800/60 bg-white/50 dark:bg-zinc-950/20 p-2 sm:p-3 shadow-2xl overflow-hidden backdrop-blur-sm"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#16c47f] to-emerald-400" />
            <div className="rounded-[18px] overflow-hidden border border-zinc-200/50 dark:border-zinc-800/50 relative bg-zinc-100 dark:bg-zinc-900 aspect-video flex items-center justify-center">
              {/* Simulated UI dashboard visualization */}
              <div className="absolute inset-0 bg-cover bg-center opacity-70" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80')" }}></div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/40 to-transparent p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-left">
                <div>
                  <span className="text-[10px] font-mono font-bold tracking-wider text-[#16c47f] uppercase block mb-1">FEATURED ENGINE DESIGN</span>
                  <h3 className="font-sans font-extrabold text-[#ffffff] text-lg sm:text-2xl leading-none">Apex High-Frequency Trading Interface</h3>
                </div>
                <button
                  onClick={() => onPageChange('portfolio')}
                  className="bg-white hover:bg-zinc-100 text-zinc-900 shrink-0 font-bold text-xs px-4.5 py-2.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer w-fit"
                >
                  Inspect Architecture
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Trusted By Businesses */}
      <section className="bg-slate-50/50 dark:bg-zinc-950/20 border-y border-slate-200/60 dark:border-zinc-900/60 py-10 transition-colors">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-xs font-mono font-bold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
            COMMITTED TO THE HIGHEST VISUAL STANDARDS • TRUSTED BY FAST SAAS & TECH EXPERT BRANDS
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10 lg:gap-16 mt-6 opacity-65 grayscale dark:invert">
            <span className="font-sans font-black text-xl text-zinc-700 tracking-tighter">LINEAR</span>
            <span className="font-sans font-black text-2xl text-zinc-750 tracking-tighter">stripe</span>
            <span className="font-mono font-bold text-lg text-zinc-700">Verdant.Eco</span>
            <span className="font-sans font-black text-xl text-zinc-850 tracking-wide">APEX.FIN</span>
            <span className="font-mono font-semibold text-lg text-zinc-750">&gt;_ TERMINAL</span>
          </div>
        </div>
      </section>

      {/* 3. Company Introduction & Value Proposition */}
      <section className="py-20 px-6 bg-white dark:bg-[#030712] transition-colors overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-5 text-left">
            <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
              Who We Are
            </span>
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-zinc-900 dark:text-white tracking-tight mt-2.5">
              Refusing boilerplate, we engineer custom-coded brands.
            </h2>
            <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 leading-relaxed mt-5">
              Kedre Tech was established to bridge the gap between heavy, bloated traditional website builders and lightning-fast developer capabilities. We code in modern headless systems to deliver layouts that capture attention instantly.
            </p>
            <div className="mt-8 flex items-center gap-4 border-l-2 border-[#16c47f]/40 pl-5">
              <div>
                <span className="font-sans font-bold text-zinc-900 dark:text-white block text-sm">
                  Maximilian Kedre
                </span>
                <span className="text-xs text-zinc-400 block -mt-1 font-mono uppercase">
                  Lead Engineer & Architect
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1" />

          {/* Grid of key value props */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
            {valueProps.map((p, idx) => (
              <div key={idx} className="p-6 rounded-3xl border border-slate-200/60 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/30 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="h-8 w-8 rounded-lg bg-[#16c47f]/10 dark:bg-[#16c47f]/20 flex items-center justify-center text-[#16c47f]">
                  <Check size={16} />
                </div>
                <h4 className="font-sans font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 mt-4 tracking-tight">
                  {p.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed mt-2">
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Core Services Showcase */}
      <section className="py-20 px-6 bg-slate-50/50 dark:bg-[#030712]/50 transition-colors border-t border-slate-200/60 dark:border-zinc-900/60 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
              Our Capabilities
            </span>
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-zinc-900 dark:text-white tracking-tight mt-2.5">
              High-precision digital solutions.
            </h2>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2.5 max-w-xl mx-auto">
              We design, build, optimize, and support digital assets to ensure complete alignment with professional business goals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 text-left">
            {/* Service 1 */}
            <div className="p-6 bg-white dark:bg-zinc-900/30 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 flex flex-col gap-4 group hover:border-[#16c47f] hover:shadow-lg hover:shadow-slate-100/40 dark:hover:shadow-none transition-all duration-300">
              <div className="h-11 w-11 bg-[#16c47f]/10 text-[#16c47f] border border-[#16c47f]/20 rounded-xl flex items-center justify-center">
                <Code size={20} />
              </div>
              <div>
                <h3 className="font-sans font-bold text-base text-slate-900 dark:text-white tracking-tight">Website Development</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed mt-1.5 font-normal">Custom, component-based frontend engineering coded with high-performance hooks, static generation, and robust server integrations.</p>
              </div>
            </div>

            {/* Service 2 */}
            <div className="p-6 bg-white dark:bg-zinc-900/30 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 flex flex-col gap-4 group hover:border-[#16c47f] hover:shadow-lg hover:shadow-slate-100/40 dark:hover:shadow-none transition-all duration-300">
              <div className="h-11 w-11 bg-[#16c47f]/10 text-[#16c47f] border border-[#16c47f]/20 rounded-xl flex items-center justify-center">
                <ShoppingBag size={20} />
              </div>
              <div>
                <h3 className="font-sans font-bold text-base text-slate-900 dark:text-white tracking-tight">E-Commerce Marketplaces</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed mt-1.5 font-normal">Bespoke storefront shopping carts integrated with Stripe gateways, multi-tiered discount engines, and real-time stock levels.</p>
              </div>
            </div>

            {/* Service 3 */}
            <div className="p-6 bg-white dark:bg-zinc-900/30 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 flex flex-col gap-4 group hover:border-[#16c47f] hover:shadow-lg hover:shadow-slate-100/40 dark:hover:shadow-none transition-all duration-300">
              <div className="h-11 w-11 bg-[#16c47f]/10 text-[#16c47f] border border-[#16c47f]/20 rounded-xl flex items-center justify-center">
                <Layers size={20} />
              </div>
              <div>
                <h3 className="font-sans font-bold text-base text-slate-900 dark:text-white tracking-tight">UI/UX Design Systems</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed mt-1.5 font-normal">Structured visual frameworks following Stripe and Linear guidelines including color scales, typography hierarchies, and components.</p>
              </div>
            </div>
          </div>

          <div className="text-center mt-10">
            <button
              id="all-services-cta-btn"
              onClick={() => onPageChange('services')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16c47f] border border-[#16c47f]/30 hover:bg-[#16c47f]/5 px-5 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Explore All 11 Core Services
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 5. Portfolio Preview Section */}
      <section className="py-20 px-6 bg-white dark:bg-[#030712] transition-colors overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="text-left">
              <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
                Featured Work
              </span>
              <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-zinc-900 dark:text-white tracking-tight mt-2.5">
                Proof in execution.
              </h2>
            </div>
            <button
              id="to-portfolio-preview-btn"
              onClick={() => onPageChange('portfolio')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:text-[#16c47f] shrink-0 cursor-pointer"
            >
              Explore Entire Showcases
              <ArrowRight size={14} className="text-[#16c47f]" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12 text-left">
            {latestProjects.length > 0 ? (
              latestProjects.slice(0, 3).map((proj) => (
                <div key={proj.id} className="group relative bg-white dark:bg-zinc-900/20 rounded-3xl overflow-hidden border border-slate-200/60 dark:border-zinc-800/60 hover:shadow-lg hover:shadow-slate-100/50 dark:hover:shadow-none transition-all duration-300 shadow-sm">
                  <div className="aspect-video overflow-hidden relative bg-zinc-100 dark:bg-zinc-900">
                    <img src={proj.featuredImage} alt={proj.title} className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300" referrerPolicy="no-referrer" />
                    <span className="absolute top-4 left-4 text-[10px] font-mono font-bold tracking-wider text-white bg-zinc-900/80 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-full uppercase">
                      {proj.category}
                    </span>
                  </div>
                  <div className="p-5 flex flex-col gap-2">
                    <h3 className="font-sans font-bold text-sm sm:text-base text-zinc-900 dark:text-white tracking-tight">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal line-clamp-2">
                      {proj.description}
                    </p>
                    <button
                      onClick={() => onPageChange('portfolio')}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16c47f] mt-2.5 cursor-pointer"
                    >
                      Inspect Case Study
                      <ArrowUpRight size={13} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-500 col-span-3 text-center">Loading showcases...</p>
            )}
          </div>
        </div>
      </section>

      {/* 6. Statistics Counter Section */}
      <section className="py-16 px-6 bg-zinc-900 text-white rounded-[40px] max-w-7xl mx-auto shadow-2xl relative overflow-hidden">
        {/* Neon green sphere behind */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-80 w-80 bg-[#16c47f]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center relative z-10">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col gap-1 md:border-r last:border-0 border-zinc-800">
              <span className="font-sans font-black text-3xl sm:text-5xl lg:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-[#16c47f] to-emerald-400">
                {stat.value}{stat.suffix}
              </span>
              <span className="text-[10px] sm:text-xs text-zinc-400 font-mono tracking-wider uppercase mt-1">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Testimonials Section */}
      <section className="py-20 px-6 bg-white dark:bg-[#030712] transition-colors overflow-hidden">
        <div className="max-w-4xl mx-auto text-center">
          <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
            Client Loyalty
          </span>
          <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-zinc-905 dark:text-white text-zinc-900 mt-2.5 tracking-tight">
            Loved by ambitious operators.
          </h2>

          <div className="relative mt-12 bg-slate-50/50 dark:bg-zinc-900/25 border border-slate-200/60 dark:border-zinc-800/80 rounded-3xl p-6 sm:p-10 text-left min-h-[220px] shadow-sm">
            <p className="font-sans italic text-sm sm:text-lg text-slate-800 dark:text-zinc-300 leading-relaxed font-normal">
              "{testimonials[activeTestimonial].quote}"
            </p>

            <div className="flex items-center gap-3.5 mt-8">
              <img src={testimonials[activeTestimonial].avatar} alt={testimonials[activeTestimonial].author} className="h-11 w-11 rounded-full object-cover" />
              <div>
                <span className="font-sans font-bold text-zinc-900 dark:text-white text-sm block">
                  {testimonials[activeTestimonial].author}
                </span>
                <span className="text-xs text-zinc-400 block -mt-1">
                  {testimonials[activeTestimonial].role} · <span className="text-[#16c47f] font-mono uppercase text-[9px]">{testimonials[activeTestimonial].company}</span>
                </span>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1.5 mt-6 sm:mt-0 sm:absolute sm:bottom-10 sm:right-10 shrink-0">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    activeTestimonial === idx ? 'w-6 bg-[#16c47f]' : 'w-2.5 bg-zinc-350 dark:bg-zinc-800'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Daily Blogs Preview */}
      <section className="py-20 px-6 bg-slate-50/50 dark:bg-[#030712]/50 transition-colors border-t border-slate-200/60 dark:border-zinc-900/60 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="text-left">
              <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
                Daily Blog Posts
              </span>
              <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-zinc-900 dark:text-white tracking-tight mt-2.5">
                Layout ideas & startup strategies.
              </h2>
            </div>
            <button
              id="to-blogs-feed-btn"
              onClick={() => onPageChange('blog')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-850 dark:text-zinc-250 hover:text-[#16c47f] cursor-pointer shrink-0"
            >
              Browse Complete Feed
              <ArrowRight size={14} className="text-[#16c47f]" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 text-left">
            {latestBlogs.length > 0 ? (
              latestBlogs.slice(0, 2).map((blog) => (
                <div key={blog.id} className="p-6 bg-white dark:bg-zinc-900/30 rounded-3xl border border-slate-200/60 dark:border-zinc-800/60 hover:border-[#16c47f]/80 hover:shadow-md transition-all flex flex-col sm:flex-row gap-5 duration-300">
                  <div className="aspect-square sm:w-36 h-36 bg-zinc-100 dark:bg-zinc-800 rounded-2xl overflow-hidden shrink-0 relative">
                    <img src={blog.featuredImage} alt={blog.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex flex-col justify-between py-1.5 flex-1 gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 text-[#16c47f] font-mono text-[9px] font-bold uppercase">
                        <Clock size={10} />
                        {blog.readTime} MIN READ · {blog.category}
                      </div>
                      <h3 className="font-sans font-bold text-sm sm:text-base text-zinc-900 dark:text-white tracking-tight mt-2 line-clamp-2">
                        {blog.title}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal line-clamp-2 mt-1.5">
                        {blog.excerpt}
                      </p>
                    </div>

                    <button
                      onClick={() => handleVisitBlog(blog)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16c47f] hover:text-[#109e66] transition-colors cursor-pointer text-left focus:outline-none"
                    >
                      Read Content
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-500 col-span-2 text-center">Loading our bulletin...</p>
            )}
          </div>
        </div>
      </section>

      {/* 9. FAQ Section (Accordion) */}
      <section className="py-20 px-6 bg-white dark:bg-[#030712] transition-colors overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
              Q&A Database
            </span>
            <h2 className="font-sans font-extrabold text-3xl sm:text-4xl text-zinc-909 dark:text-white text-zinc-900 mt-2.5 tracking-tight">
              Frequently asked queries.
            </h2>
          </div>

          <div className="flex flex-col gap-4 text-left">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 bg-slate-50/50 dark:bg-zinc-900/20 transition-all duration-300 overflow-hidden shadow-sm"
              >
                <button
                  id={`faq-btn-${index}`}
                  onClick={() => setActiveFaq(activeFaq === index ? null : index)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left gap-4 font-sans font-bold text-sm sm:text-base text-zinc-900 dark:text-white cursor-pointer hover:bg-zinc-100/20"
                >
                  <span className="font-sans font-extrabold text-sm sm:text-base select-none">{faq.q}</span>
                  {activeFaq === index ? <ChevronUp size={18} className="text-[#16c47f]" /> : <ChevronDown size={18} />}
                </button>

                {activeFaq === index && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed border-t border-zinc-100 dark:border-zinc-900 pt-3.5 transition-all">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Interactive AI Q&A Station */}
          <div className="mt-16 pt-12 border-t border-zinc-100 dark:border-zinc-900">
            <div className="flex items-center gap-3 mb-6">
              <div className="h-8 w-8 rounded-xl bg-[#16c47f]/10 text-[#16c47f] flex items-center justify-center">
                <Bot size={18} className="animate-pulse" />
              </div>
              <div>
                <h3 className="font-sans font-extrabold text-lg text-zinc-900 dark:text-white">
                  ⚡ Interactive AI Q&A Station
                </h3>
                <p className="text-xs text-zinc-400">
                  Select a preset question to receive an absolute real-time analysis by our custom Gemini AI.
                </p>
              </div>
            </div>

            {/* Default Preset Questions Buttons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
              {[
                {
                  id: "faq-ai-1",
                  q: "How much does a customized premium marketing website cost?",
                  tag: "Pricing Models"
                },
                {
                  id: "faq-ai-2",
                  q: "Why is custom React + Vite superior for startup conversion mechanics?",
                  tag: "Architecture"
                },
                {
                  id: "faq-ai-3",
                  q: "What design files, brand styles, or assets do I provide to get started?",
                  tag: "Onboarding"
                },
                {
                  id: "faq-ai-4",
                  q: "How does Kedre Tech help businesses boost SEO scores and organic page reach?",
                  tag: "Visibility Boost"
                }
              ].map((item) => (
                <button
                  key={item.id}
                  id={item.id}
                  onClick={() => handleAskAI(item.q)}
                  disabled={aiLoading}
                  className={`p-4 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between h-28 cursor-pointer disabled:opacity-50 hover:scale-[1.01] ${
                    aiQuestion === item.q
                      ? 'border-[#16c47f] bg-[#16c47f]/5 shadow-sm shadow-[#16c47f]/5'
                      : 'border-slate-200/60 dark:border-zinc-800/60 bg-slate-50/50 dark:bg-zinc-900/10 hover:border-zinc-400 dark:hover:border-zinc-700'
                  }`}
                >
                  <span className="text-[9px] uppercase font-bold tracking-widest text-[#16c47f]">
                    {item.tag}
                  </span>
                  <p className="font-sans font-bold text-xs sm:text-[13px] text-zinc-805 dark:text-zinc-250 leading-snug mt-2 text-zinc-805 dark:text-zinc-200">
                    {item.q}
                  </p>
                </button>
              ))}
            </div>

            {/* Custom Input Query Box */}
            <div className="flex gap-2.5 mb-6">
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && customPrompt.trim()) {
                    handleAskAI(customPrompt);
                    setCustomPrompt('');
                  }
                }}
                placeholder="Or ask anything bespoke (e.g., 'What tech stack do you recommend for SaaS?')..."
                disabled={aiLoading}
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-zinc-900/40 text-sm rounded-xl border border-slate-200 dark:border-zinc-800 focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] text-zinc-800 dark:text-zinc-150 disabled:opacity-60"
              />
              <button
                id="ai-submit-query-btn"
                onClick={() => {
                  if (customPrompt.trim()) {
                    handleAskAI(customPrompt);
                    setCustomPrompt('');
                  }
                }}
                disabled={aiLoading || !customPrompt.trim()}
                className="px-5 bg-[#16c47f] hover:bg-[#14b071] text-white font-bold rounded-xl transition-all shadow-md shadow-[#16c47f]/10 flex items-center gap-2 text-xs cursor-pointer disabled:opacity-50"
              >
                <Send size={13} />
                Ask AI
              </button>
            </div>

            {/* AI Response Display Box */}
            {(aiQuestion || aiLoading) && (
              <div className="p-5 rounded-2xl border border-slate-200/60 dark:border-zinc-800/60 bg-white dark:bg-zinc-905 bg-slate-50/20 dark:bg-zinc-900/20 shadow-sm relative overflow-hidden text-zinc-805 dark:text-zinc-200">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-[#16c47f]" />
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="h-5 w-5 bg-[#16c47f]/10 text-[#16c47f] rounded-md flex items-center justify-center">
                    <Bot size={12} className={aiLoading ? "animate-spin" : ""} />
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 dark:text-zinc-500">
                    {aiLoading ? "AI is formulating answer..." : "Gemini AI Corporate Answer"}
                  </span>
                </div>

                <div className="mb-4">
                  <span className="text-[10px] text-zinc-400 block mb-0.5 mt-1">Question asked:</span>
                  <p className="font-sans font-extrabold text-sm text-zinc-800 dark:text-zinc-100">
                    "{aiQuestion}"
                  </p>
                </div>

                {aiLoading ? (
                  <div className="flex items-center gap-2 text-zinc-400 text-xs py-2">
                    <div className="flex items-center gap-1">
                      <span className="h-1.5 w-1.5 bg-[#16c47f] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="h-1.5 w-1.5 bg-[#16c47f] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="h-1.5 w-1.5 bg-[#16c47f] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="font-mono text-[10px] tracking-wider uppercase text-[#16c47f]">Computing optimized response...</span>
                  </div>
                ) : aiError ? (
                  <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                    {aiError}
                  </div>
                ) : (
                  <div className="text-xs sm:text-sm text-zinc-650 dark:text-zinc-300 leading-relaxed text-left space-y-3 whitespace-pre-wrap select-text markdown-body [&>strong]:font-bold [&>strong]:text-[#16c47f] [&>ul]:list-disc [&>ul]:pl-5">
                    {/* Render content nicely with basic line breaks and stars to bold tags */}
                    {aiAnswer.split('\n').map((line, idx) => {
                      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
                        // Render standard bullet point in visual checklist
                        const cleanLine = line.replace(/^[-*]\s*/, '');
                        return (
                          <li key={idx} className="ml-4 list-disc pl-1 mb-1.5 text-zinc-700 dark:text-zinc-350">
                            {cleanLine.split('**').map((part, pIdx) => 
                              pIdx % 2 === 1 ? <strong key={pIdx} className="font-semibold text-zinc-900 dark:text-white">{part}</strong> : part
                            )}
                          </li>
                        );
                      }
                      return (
                        <p key={idx} className="mb-2 text-zinc-700 dark:text-zinc-350">
                          {line.split('**').map((part, pIdx) => 
                            pIdx % 2 === 1 ? <strong key={pIdx} className="font-semibold text-zinc-900 dark:text-white">{part}</strong> : part
                          )}
                        </p>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. Contact CTA Banner */}
      <section className="py-20 px-6 bg-slate-50/50 dark:bg-[#030712] transition-colors border-t border-slate-200/60 dark:border-zinc-900/60">
        <div className="max-w-5xl mx-auto rounded-[32px] p-8 sm:p-14 bg-gradient-to-br from-zinc-900 to-zinc-950 text-white relative overflow-hidden text-center shadow-2xl">
          {/* Neon green flare */}
          <div className="absolute top-0 right-0 h-40 w-40 bg-[#16c47f]/20 rounded-full blur-3xl pointer-events-none" />

          <h2 className="font-sans font-extrabold text-2xl sm:text-4xl leading-tight max-w-2xl mx-auto tracking-tight relative z-10">
            Let's start your tech storefront and digital conversion mechanics.
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto mt-4 relative z-10 font-normal">
            Kickstart conversation today. We'll consult on features, analyze custom budgets, and prepare your designs.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <button
              id="cta-start-btn"
              onClick={() => onPageChange('contact')}
              className="w-full sm:w-auto px-7 py-3.5 bg-[#16c47f] hover:bg-[#14b071] text-white font-bold rounded-xl transition-all hover:scale-[1.02] cursor-pointer shadow-lg shadow-[#16c47f]/10"
            >
              Consult with us
            </button>
            <a
              id="cta-email-link"
              href="mailto:kedretech@gmail.com"
              className="w-full sm:w-auto px-7 py-3.5 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 font-semibold rounded-xl transition-all"
            >
              Mail us directly
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
export {};
