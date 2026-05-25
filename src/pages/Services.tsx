import { Code, ShoppingBag, Layers, Globe, Compass, Cpu, Search, Map, Shield, Server, Laptop, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface ServicesProps {
  onPageChange: (pageId: string) => void;
}

export default function Services({ onPageChange }: ServicesProps) {
  const serviceList = [
    {
      title: "Website Development",
      icon: <Code size={22} />,
      desc: "High-performance React, Vite, and Next.js applications custom-engineered for maximum loading velocity, zero-bloat state systems, and clean codebases.",
      details: ["Tailwind CSS & Framer Motion", "Component-driven layouts", "W3C valid clean typography", "Typescript and ES6 architecture"]
    },
    {
      title: "E-Commerce Store Development",
      icon: <ShoppingBag size={22} />,
      desc: "Custom storefront marketplace environments complete with interactive shopping carts, checkout logic, and Stripe/PayPal integrations.",
      details: ["Bespoke checkout pages", "Stripe payment integration", "Inventory management sync", "Discount/Coupon engine setup"]
    },
    {
      title: "UI/UX Design Systems",
      icon: <Layers size={22} />,
      desc: "Premium, Apple-inspired interface systems focused on high contrast, logical spacing, fluid alignment, and engaging responsive touchpads.",
      details: ["Stripe / Linear visual style", "Color palette scale engineering", "High-fidelity clickable mockups", "Fully documented design systems"]
    },
    {
      title: "Business Websites",
      icon: <Globe size={22} />,
      desc: "Authoritative digital environments programmed for fast-rising scaling companies seeking to establish corporate authority and attract enterprise clients.",
      details: ["Corporate landing frameworks", "Multi-page information grids", "CMS content integrations", "Form lead captures"]
    },
    {
      title: "Portfolio Websites",
      icon: <Compass size={22} />,
      desc: "Aesthetic spaces styled uniquely for designers, architects, developers, and creatives seeking to showcase achievements with clean animations.",
      details: ["Media grid collections", "Animated cases study blocks", "Integrated client reviews", "WhatsApp short dialogues"]
    },
    {
      title: "Landing Pages",
      icon: <Cpu size={22} />,
      desc: "Highly tailored single-page promotional funnels designed from the typography up for absolute lead capturing and maximum campaign conversion.",
      details: ["Single view optimization", "Scroll triggers and sliders", "Pixel-perfect visual accents", "Direct CRM/Email sync hook"]
    },
    {
      title: "SEO Optimization",
      icon: <Search size={22} />,
      desc: "Comprehensive technical search engine optimization focused on indexing hierarchy, sitemap generation, meta layouts, and high audit scores.",
      details: ["Dynamic robots.xml and sitemaps", "Rich JSON-LD schema microdata", "Core Web Vitals acceleration", "Technical keyphrase mapping"]
    },
    {
      title: "Google Business Setup",
      icon: <Map size={22} />,
      desc: "Setting up, optimizing, and claiming Google Business profile registrations to attract immediate physical maps traffic and customer reviews.",
      details: ["Technical profile configuration", "Keywords local injection", "Reviews acquisition blueprint", "Local search citations"]
    },
    {
      title: "Website Maintenance",
      icon: <Shield size={22} />,
      desc: "Ongoing structural support, security patch implementations, packages auditing, server hosting alignment, and regular offline data back-ups.",
      details: ["Weekly dependency checks", "Continuous database backing", "Security rule hardening", "Urgent bug resolution support"]
    },
    {
      title: "Serverless Cloud hosting",
      icon: <Server size={22} />,
      desc: "Wired-up cloud hosting backends supplying persistent cloud storage, secure authorization rulesets, user tracking, and serverless server scaling.",
      details: ["Secure federated registration", "Real-time state and database listeners", "Zero-trust privacy and access logic", "Cloud assets & CDN configurations"]
    },
    {
      title: "Admin Dashboard Systems",
      icon: <Laptop size={22} />,
      desc: "Tailored metrics portals allowing operators to easily monitor incoming customer lead inquiries, publish blogs, and add showcase projects.",
      details: ["Google account restriction", "D3 tracking metrics graphs", "Wysiwyg layout blog editors", "Real-time contact notifications"]
    }
  ];

  return (
    <div id="services-page-layout" className="pt-28 pb-20 bg-[#f8fafc] dark:bg-[#030712] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header Title */}
        <div className="text-left max-w-3xl">
          <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
            Core Competencies
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl text-zinc-900 dark:text-white tracking-tight mt-3">
            Elite digital catalog.
          </h1>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mt-5 leading-relaxed">
            Every code-block we deliver is built to premium benchmarks. Select any of our 11 modular solutions below and let's craft a beautiful product.
          </p>
        </div>

        {/* Grid of 11 Services */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16 text-left">
          {serviceList.map((srv, idx) => (
            <div
              key={idx}
              className="p-6 bg-white dark:bg-zinc-900/20 border border-slate-200/60 dark:border-zinc-800/60 hover:border-[#16c47f] hover:shadow-lg hover:shadow-slate-100/40 dark:hover:shadow-none rounded-[28px] transition-all duration-300 flex flex-col justify-between group h-full shadow-sm"
            >
              <div>
                {/* Icon wrapper */}
                <div className="h-11 w-11 rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200/60 dark:border-zinc-800/80 text-[#16c47f] flex items-center justify-center shadow-sm">
                  {srv.icon}
                </div>

                <h3 className="font-sans font-extrabold text-sm sm:text-base text-zinc-900 dark:text-white tracking-tight mt-5">
                  {srv.title}
                </h3>

                <p className="text-xs sm:text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mt-2 font-normal">
                  {srv.desc}
                </p>

                {/* Sub features list */}
                <ul className="flex flex-col gap-1.5 mt-5">
                  {srv.details.map((item, idy) => (
                    <li key={idy} className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-650 dark:text-zinc-455 text-zinc-650 dark:text-zinc-400">
                      <span className="h-1 w-1 rounded-full bg-[#16c47f]" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Inquire link */}
              <button
                onClick={() => {
                  onPageChange('contact');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16c47f] mt-6 hover:text-[#109e66] transition-colors text-left font-sans cursor-pointer pt-2 group-hover:translate-x-1"
              >
                Inquire For Pricing
                <ArrowRight size={12} />
              </button>
            </div>
          ))}
        </div>

        {/* Closing CTA */}
        <section className="bg-white dark:bg-zinc-900/25 border border-slate-200/60 dark:border-zinc-800/60 p-8 sm:p-12 rounded-[32px] mt-20 text-center relative overflow-hidden shadow-sm">
          <div className="max-w-2xl mx-auto">
            <h3 className="font-sans font-extrabold text-xl sm:text-2xl text-zinc-909 dark:text-white text-zinc-900 tracking-tight">
              Unsure which layout strategy matches your timeline?
            </h3>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-2.5 max-w-md mx-auto leading-relaxed">
              Have our senior web architect evaluate your design specifications, map out an interactive flow, and provide a full estimate.
            </p>
            <button
              id="services-pricing-cta-btn"
              onClick={() => onPageChange('contact')}
              className="mt-6 inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-bold px-5 py-3 rounded-xl text-xs transition-all shadow-md cursor-pointer"
            >
              Get Free Blueprint Audit
              <ArrowRight size={13} className="text-[#16c47f]" />
            </button>
          </div>
        </section>

      </div>
    </div>
  );
}
