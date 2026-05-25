import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, ArrowRight, Laptop } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: "Hello! I'm your **Kedre Tech AI Consultant**. I can assist you with custom website pricing, tech stack strategies, and onboarding your new design. What can we build for you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    const userMessage = { role: 'user' as const, content: text };
    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [...messages, userMessage]
        })
      });

      const data = await response.json();
      if (response.ok && data.content) {
        setMessages((prev) => [...prev, { role: 'assistant', content: data.content }]);
      } else {
        throw new Error(data.error || "Server issue encountered.");
      }
    } catch (err: any) {
      console.error("AI Assistant response failure:", err);
      // Fallback answers under offline conditions
      let fallbackText = "I apologize, our cloud AI connection is currently updating in the background. Please formulate your project details and send them over to us directly via the **Contact Form** or at **kedretech@gmail.com**! We'll reply within 24 hours.";
      
      const lowerText = text.toLowerCase();
      if (lowerText.includes('cost') || lowerText.includes('price')) {
        fallbackText = "Our custom projects generally conform to standard startup budgets: \n\n- **Custom Landing Pages:** Starting from $1,500. \n- **Silicon Valley Business Websites:** $3,000 - $5,000.\n- **Full-stack Portals & E-Commerce systems:** $5,000 - $8,000.\n\nWould you like me to collect your requirements?";
      } else if (lowerText.includes('service') || lowerText.includes('capabilities') || lowerText.includes('offer')) {
        fallbackText = "We offer premium high-performance **Website Development** (custom React/Next.js), **E-Commerce storefronts**, **UI/UX Design**, **Firebase Database architectures**, **SEO indexing setups**, and **Admin Dashboards**.\n\nYou can view full specifications on our **Services** panel!";
      }
      
      setMessages((prev) => [...prev, { role: 'assistant', content: fallbackText }]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (qn: string) => {
    handleSend(qn);
  };

  const quickPrompts = [
    "How much does a website cost?",
    "Tell me about your tech stack",
    "How can I get started?",
    "Tell me about custom UI/UX"
  ];

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          id="chatbot-launcher-btn"
          onClick={() => setIsOpen(!isOpen)}
          className="h-14 w-14 rounded-full bg-gradient-to-br from-[#16c47f] to-[#0fa468] text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-all duration-300 relative group cursor-pointer border border-[#16c47f]"
          title="Talk with AI Web Consultant"
        >
          {isOpen ? <X size={22} /> : <MessageSquare size={22} />}
          <span className="absolute right-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 text-zinc-800 dark:text-zinc-200 hover:scale-101 border-zinc-200 dark:border-zinc-800 text-xs px-3 py-1.5 rounded-lg shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none font-medium">
            Talk with AI Consultant
          </span>
          <span className="flex h-3 w-3 absolute top-0.5 right-0.5 z-10">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </span>
        </button>
      </div>

      {/* Chat Window Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="chatbot-window-panel"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-24 right-6 w-[92vw] sm:w-[400px] h-[550px] bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden transition-colors"
          >
            {/* Header */}
            <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 p-4 shrink-0 flex items-center justify-between border-b border-zinc-800 text-white">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 bg-[#16c47f]/10 text-[#16c47f] border border-[#16c47f]/20 rounded-xl flex items-center justify-center">
                  <Bot size={20} className="animate-pulse" />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-sm tracking-wide">
                    Kedre Tech AI
                  </h3>
                  <span className="block text-[10px] text-emerald-400 font-mono tracking-wider -mt-0.5">
                    ● ACTIVE SITE CONSULTANT
                  </span>
                </div>
              </div>

              <button
                onSubmit={(e) => e.preventDefault()}
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Conversation Log */}
            <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3.5 bg-zinc-50 dark:bg-zinc-950/20">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex gap-3 max-w-[85%] ${
                    msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`h-7 w-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-semibold ${
                      msg.role === 'user'
                        ? 'bg-[#16c47f] text-white'
                        : 'bg-zinc-900 text-white dark:bg-zinc-200 dark:text-zinc-900'
                    }`}
                  >
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>

                  <div
                    className={`p-3 rounded-2xl text-xs sm:text-xs leading-relaxed shadow-sm block whitespace-pre-line text-left ${
                      msg.role === 'user'
                        ? 'bg-[#16c47f] text-white rounded-tr-none'
                        : 'bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-tl-none [&>p]:mb-2 [&>ul]:list-disc [&>ul]:pl-4 [&>strong]:font-semibold'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex gap-3 max-w-[85%]">
                  <div className="h-7 w-7 rounded-lg shrink-0 flex bg-zinc-900 dark:bg-zinc-200 text-white dark:text-zinc-900 items-center justify-center">
                    <Bot size={14} />
                  </div>
                  <div className="p-3 bg-white dark:bg-zinc-900 text-zinc-500 rounded-2xl rounded-tl-none border border-zinc-200 dark:border-zinc-800 flex items-center gap-1.5 shadow-sm">
                    <span className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="h-1.5 w-1.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts */}
            {messages.length === 1 && (
              <div className="px-4 py-2 shrink-0 border-t border-zinc-100 dark:border-zinc-900/50 bg-white dark:bg-zinc-950 flex flex-col gap-1.5 text-left">
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 tracking-wider font-semibold uppercase block pt-1.5">
                  Frequently Asked
                </span>
                <div className="flex flex-wrap gap-1.5 pb-2">
                  {quickPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleQuickQuestion(p)}
                      className="text-[10px] font-medium text-zinc-650 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 hover:border-[#16c47f] hover:bg-[#16c47f]/5 px-2.5 py-1.5 rounded-full transition-all text-left cursor-pointer"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Bar */}
            <div className="p-3 shrink-0 bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-900 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about website plans..."
                disabled={loading}
                className="flex-1 bg-zinc-50 dark:bg-zinc-900/60 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-805 px-3.5 py-2 rounded-xl text-xs border-zinc-200 dark:border-zinc-800 focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] outline-none disabled:opacity-50"
              />
              <button
                id="chatbot-send-btn"
                onClick={() => handleSend()}
                disabled={loading || !input.trim()}
                className="h-9 w-9 bg-[#16c47f] hover:bg-[#14b071] text-white flex items-center justify-center rounded-xl transition-all shadow-sm shadow-[#16c47f]/20 disabled:scale-100 disabled:opacity-50 cursor-pointer"
              >
                <Send size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
export {};
