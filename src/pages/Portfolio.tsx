import { useState } from 'react';
import { ArrowUpRight, X, Sparkles, Check, CheckCircle, Quote } from 'lucide-react';
import { PortfolioProject } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PortfolioProps {
  projects: PortfolioProject[];
}

export default function Portfolio({ projects }: PortfolioProps) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);

  const categories = ['All', 'Website Development', 'E-Commerce', 'Admin Dashboards'];

  const filteredProjects = activeCategory === 'All'
    ? projects
    : projects.filter(p => p.category.toLowerCase() === activeCategory.toLowerCase());

  return (
    <div id="portfolio-page-layout" className="pt-28 pb-20 bg-[#f8fafc] dark:bg-[#030712] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Header block */}
        <div className="text-left max-w-2xl">
          <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
            Product Showcase
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl text-zinc-900 dark:text-white tracking-tight mt-3">
            Elite engineering.
          </h1>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mt-5 leading-relaxed">
            Discover real, live projects we have constructed from the ground up. Each site leverages optimized content engines, zero-trust security rules, and sleek visual animations.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 mt-12 pb-4 border-b border-zinc-150 dark:border-zinc-900 text-left">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                activeCategory === cat
                  ? 'bg-zinc-900 border border-zinc-900 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-500 dark:text-zinc-400 border border-transparent hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12 text-left">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((p) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                key={p.id}
                onClick={() => setSelectedProject(p)}
                className="group cursor-pointer bg-white dark:bg-zinc-900/20 rounded-3xl overflow-hidden border border-slate-200/60 dark:border-zinc-800/60 hover:border-[#16c47f] hover:bg-white dark:hover:bg-zinc-900/30 transition-all shadow-sm duration-300 hover:shadow-lg hover:shadow-slate-100/40 dark:hover:shadow-none"
              >
                {/* Image panel */}
                <div className="aspect-[4/3] overflow-hidden relative bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-900">
                  <img src={p.featuredImage} alt={p.title} className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300" referrerPolicy="no-referrer" />
                  <span className="absolute top-4 left-4 text-[10px] font-mono font-bold tracking-wider text-white bg-zinc-950/80 backdrop-blur-md px-2.5 py-1 rounded-full uppercase">
                    {p.category}
                  </span>
                </div>

                {/* Body panel */}
                <div className="p-6">
                  <h3 className="font-sans font-extrabold text-sm sm:text-base text-zinc-900 dark:text-white tracking-tight line-clamp-1">
                    {p.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mt-2 line-clamp-2">
                    {p.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-900 mt-6 pt-4">
                    <span className="text-[10px] font-mono text-zinc-400 dark:text-zinc-505 uppercase">
                      Client: {p.clientName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16c47f] group-hover:text-[#109e66]">
                      Inspect case study
                      <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Case Study Details Modal */}
        <AnimatePresence>
          {selectedProject && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-6 sm:p-10">
              <motion.div
                id="case-study-modal"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-[#090d16] border border-slate-200/80 dark:border-zinc-800/80 rounded-[32px] max-w-4xl w-full max-h-[90vh] overflow-y-auto relative p-6 sm:p-10 text-left transition-colors shadow-2xl"
              >
                {/* Close modal */}
                <button
                  id="cs-close-btn"
                  onClick={() => setSelectedProject(null)}
                  className="absolute top-6 right-6 p-2 rounded-full border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-502 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                >
                  <X size={18} />
                </button>

                {/* Modal Title Block */}
                <div className="flex items-center gap-2 text-[#16c47f] font-mono text-xs font-bold uppercase">
                  <Sparkles size={14} />
                  {selectedProject.category} Case Project
                </div>
                <h2 className="font-sans font-black text-2xl sm:text-4xl text-zinc-900 dark:text-white tracking-tight mt-2 max-w-xl leading-snug">
                  {selectedProject.title}
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
                  
                  {/* Left media and feedback (Span 7) */}
                  <div className="lg:col-span-7 flex flex-col gap-6">
                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                      <img src={selectedProject.featuredImage} alt={selectedProject.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </div>

                    {/* Screenshot carousel columns */}
                    {selectedProject.screenshots && selectedProject.screenshots.length > 0 && (
                      <div>
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 block mb-3">System Interface Layouts</span>
                        <div className="grid grid-cols-2 gap-4">
                          {selectedProject.screenshots.map((snap, idx) => (
                            <img key={idx} src={snap} alt={`Snapshot ${idx}`} className="rounded-xl object-cover bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-900 aspect-video w-full" referrerPolicy="no-referrer" />
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Feedback block */}
                    {selectedProject.clientFeedback && (
                      <div className="bg-slate-50/50 dark:bg-zinc-900/40 border border-slate-200/60 dark:border-zinc-805/60 rounded-2xl p-5 relative shadow-sm">
                        <Quote size={32} className="text-[#16c47f]/20 absolute top-4 right-4" />
                        <p className="font-sans italic text-sm text-zinc-650 dark:text-zinc-300 leading-relaxed font-normal">
                          "{selectedProject.clientFeedback}"
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                          <CheckCircle size={14} className="text-[#16c47f]" />
                          <span className="text-xs font-bold font-sans text-zinc-900 dark:text-white">
                            {selectedProject.clientName}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right specs and cta (Span 5) */}
                  <div className="lg:col-span-5 flex flex-col gap-6 lg:border-l lg:border-zinc-200/60 lg:dark:border-zinc-900/60 lg:pl-8">
                    <div>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 block">Scope & Engineering Details</span>
                      <p className="text-xs sm:text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed mt-3 whitespace-pre-line font-normal">
                        {selectedProject.description}
                      </p>
                    </div>

                    <div className="border-t border-zinc-200 dark:border-zinc-900 pt-5">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 block mb-3">Guaranteed Benchmarks Met</span>
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          <Check size={14} className="text-[#16c47f]" />
                          Mobile Responsive Touch Optimization
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          <Check size={14} className="text-[#16c47f]" />
                          Google Core Web Vitals (95+ Score)
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                          <Check size={14} className="text-[#16c47f]" />
                          Database Entity validation & secure rules
                        </div>
                      </div>
                    </div>

                    <a
                      id="cs-demo-btn"
                      href={selectedProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full mt-auto bg-[#16c47f] hover:bg-[#14b071] text-white font-bold py-3.5 rounded-xl text-center flex items-center justify-center gap-2 shadow-lg shadow-[#16c47f]/20 transition-all cursor-pointer text-xs"
                    >
                      Visit Production Applet
                      <ArrowUpRight size={14} />
                    </a>
                  </div>

                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
export {};
