import { Award, Shield, Sparkles, TrendingUp, Cpu, Heart, Code } from 'lucide-react';
import { motion } from 'motion/react';

export default function AboutUs() {
  const values = [
    {
      title: "Boilerplate-Free Standards",
      icon: <Code size={20} />,
      desc: "We build everything custom to match Stripe-grade standards. We never trade performance for shortcut builders."
    },
    {
      title: "Hardened Security Rules",
      icon: <Shield size={20} />,
      desc: "Our Firestore database rulesets and backend proxies completely protect against illegal mutations or reading operations."
    },
    {
      title: "Extreme Optimization",
      icon: <Cpu size={20} />,
      desc: "We optimize all media buckets, bundle script splits, and cached layouts to keep loading times well under 1 second."
    },
    {
      title: "Accountable Transparency",
      icon: <TrendingUp size={20} />,
      desc: "We provide detailed design blueprints and clear, precise pricing guidelines. Zero hidden setup fees."
    }
  ];

  const milestones = [
    { year: "2023", title: "Founding Project Blocks", desc: "Kedre Tech launched to convert beautiful designs directly into robust headless platforms." },
    { year: "2024", title: "Enterprise Database Solutions", desc: "Created high-fidelity database blueprints and API architectures serving digital agencies and international e-commerce sites." },
    { year: "2025", title: "Expanding Silicon Valley Aesthetics", desc: "Grew into a professional web solutions brand beloved by tech startup founders." }
  ];

  return (
    <div id="about-page-layout" className="pt-28 pb-20 bg-[#f8fafc] dark:bg-[#030712] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Banner */}
        <div className="max-w-2xl text-left">
          <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
            Corporate DNA
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl text-zinc-900 dark:text-white tracking-tight mt-3">
            Bespoke codebase.
          </h1>
          <p className="text-sm sm:text-base text-zinc-505 dark:text-zinc-400 text-zinc-500 mt-5 leading-relaxed">
            Kedre Tech establishes elite online systems. Guided by Silicon Valley's aesthetic parameters, we eliminate WordPress bloated themes in favor of pure component engineering.
          </p>
        </div>

        {/* Narrative columns Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-16 items-center text-left">
          <div className="flex flex-col gap-6">
            <h2 className="font-sans font-black text-2xl sm:text-3xl text-zinc-909 dark:text-white text-zinc-900 tracking-tight">
              Bridging design precision with lightweight serverless functions.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
              Most web dev projects are delayed or suffer from poor styling. We set out to reform this by creating a fast, ultra-reliable onboarding cycle that guarantees high visual layouts immediately.
            </p>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
              Every card, checkbox, button, and slider in our inventory has been carefully compiled using responsive Tailwind utilities. We connect actual cloud storage so your digital brand scales effortlessly.
            </p>
          </div>

          <div className="aspect-video w-full rounded-3xl overflow-hidden relative bg-zinc-100 dark:bg-zinc-90 w-full bg-zinc-100 dark:bg-zinc-900">
            <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80" alt="Kedre Tech Strategy Space" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
          </div>
        </div>

        {/* Value metrics Grid */}
        <div className="mt-24">
          <div className="text-center mb-16">
            <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
              Operational Mandates
            </span>
            <h2 className="font-sans font-extrabold text-2xl sm:text-3xl text-zinc-909 dark:text-white text-zinc-900 mt-2 tracking-tight">
              Under what values we engineer products.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
            {values.map((val, idx) => (
              <div key={idx} className="p-6 bg-white dark:bg-zinc-900/20 border border-slate-200/60 dark:border-zinc-800/60 hover:border-[#16c47f] hover:shadow-lg hover:shadow-slate-100/40 dark:hover:shadow-none transition-all rounded-[28px] shadow-sm duration-300">
                <div className="h-10 w-10 bg-[#16c47f]/10 text-[#16c47f] border border-[#16c47f]/20 rounded-xl flex items-center justify-center shadow-sm">
                  {val.icon}
                </div>
                <h4 className="font-sans font-extrabold text-sm sm:text-base text-zinc-903 dark:text-white block mt-6 text-zinc-900 leading-tight">
                  {val.title}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-440 text-zinc-500 leading-relaxed mt-2.5 font-normal">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic milestones timeline list */}
        <div className="mt-28 p-8 sm:p-12 bg-white dark:bg-zinc-900/20 border border-slate-200/60 dark:border-zinc-800/80 rounded-[36px] text-left shadow-sm">
          <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase block">Track Record</span>
          <h3 className="font-sans font-black text-xl sm:text-2xl text-zinc-900 dark:text-white mt-1.5 mb-10">Our Milestones</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {milestones.map((mil, idx) => (
              <div key={idx} className="flex flex-col gap-3 border-l-2 border-[#16c47f]/30 pl-5">
                <span className="text-2xl font-black font-sans text-[#16c47f]">
                  {mil.year}
                </span>
                <h4 className="font-sans font-bold text-sm sm:text-base text-zinc-900 dark:text-white tracking-tight -mt-1">
                  {mil.title}
                </h4>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
                  {mil.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
export {};
