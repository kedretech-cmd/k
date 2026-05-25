import { ShieldCheck } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div id="privacy-policy-layout" className="pt-28 pb-20 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-3xl mx-auto px-6 text-left">
        
        <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[#16c47f] mb-4">
          <ShieldCheck size={14} />
          Compliant Security Operations
        </div>
        
        <h1 className="font-sans font-black text-3xl sm:text-5xl text-zinc-900 dark:text-white tracking-tight leading-none">
          Privacy Policy
        </h1>
        <p className="text-[11px] font-mono text-zinc-400 mt-2">
          UPDATED ON MAY 23, 2026 • GENERAL DATA PROTECTION COMPLIANT
        </p>

        <div className="mt-10 prose prose-zinc dark:prose-invert text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed space-y-6 font-normal">
          <p>
            At Kedre Tech, accessible from kedretech.com, one of our main priorities is the privacy of our visitors and clients. This Privacy Policy document contains types of information that is collected and recorded by Kedre Tech and how we use it.
          </p>

          <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base sm:text-lg pt-4 tracking-tight">
            1. Information We Collect
          </h3>
          <p>
            The personal information that you are asked to provide, and the reasons why you are asked to provide it, will be made clear to you at the point we ask you to provide your personal information.
          </p>
          <p>
            If you contact us directly via our <strong>Contact Onboarding Form</strong> or <strong>Newsletter Subscriptions</strong>, we register your Name, Email Address, Phone (if provided), and project layout specifications inside our secure database and cloud server engines.
          </p>

          <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base sm:text-lg pt-4 tracking-tight">
            2. How We Use Your Information
          </h3>
          <p>
            We use the information we collect in various ways, including to:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Provide, operate, and maintain our digital storefront website</li>
            <li>Analyze project budget scopes and respond to customized client specs</li>
            <li>Send tech bulletins, newsletter digests, and progress audits (which you can unsubscribe from at any time)</li>
            <li>Generate sitemaps, indexing structures, and combat unauthorized database write operations</li>
          </ul>

          <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base sm:text-lg pt-4 tracking-tight">
            3. Data Protection Rights
          </h3>
          <p>
            We would like to make sure you are fully aware of all of your data protection rights. Every user is entitled to the following:
          </p>
          <p>
            The right to access, rectify, or request erasure of your registered inquiries/comments database entries. To assert these rights, contact us at <strong>kedretech@gmail.com</strong>.
          </p>
        </div>

      </div>
    </div>
  );
}
