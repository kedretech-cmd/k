import { ShieldCheck } from 'lucide-react';

export default function TermsConditions() {
  return (
    <div id="terms-conditions-layout" className="pt-28 pb-20 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-6 text-left">
        
        <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#16c47f] mb-4">
          <ShieldCheck size={14} />
          Compliant Security Operations
        </div>
        
        <h1 className="font-sans font-black text-3xl sm:text-5xl text-zinc-900 dark:text-white tracking-tight leading-none">
          Terms & Conditions
        </h1>
        <p className="text-[11px] font-mono text-zinc-400 mt-2">
          EFFECTIVE AS OF MAY 23, 2026 • KEDRE TECH DIGITAL SERVICE PARITY
        </p>

        <div className="mt-10 prose prose-zinc dark:prose-invert text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed space-y-6 font-normal">
          <p>
            Welcome to Kedre Tech! These terms and conditions outline the rules and regulations for the use of Kedre Tech's Website, located at kedretech.com.
          </p>

          <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base sm:text-lg pt-4 tracking-tight">
            1. Digital Service Delivery
          </h3>
          <p>
            By submitting our onboarding contact sheets, you authorize Kedre Tech to analyze your data, formulate responsive design presets, and correspond with you regarding your website specifications.
          </p>
          <p>
            All first prototypes delivered within 48 hours represent high-fidelity layout concepts. Full operational releases are executed only upon complete signoff and server authorization synchronization.
          </p>

          <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base sm:text-lg pt-4 tracking-tight">
            2. Intellectual Property Rights
          </h3>
          <p>
            Other than the content you own, under these Terms, Kedre Tech and/or its licensors own all the intellectual property rights and materials contained in this Website. You are granted a limited license only for purposes of viewing the material contained on this Website.
          </p>

          <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base sm:text-lg pt-4 tracking-tight">
            3. Disclaimer & Database Limitation
          </h3>
          <p>
            This Website compiles mock and start-up showcase elements connected to localized caches. In no event shall Kedre Tech, nor any of its officers, directors, and employees, be held liable for anything arising out of or in any way connected with your use of this Website or the cloud database connections.
          </p>
        </div>

      </div>
    </div>
  );
}
