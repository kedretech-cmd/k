import { MessageSquareCode } from 'lucide-react';

export default function WhatsAppButton() {
  const whatsappNumber = "84908195656"; // Vietnam sales number
  const message = "Hello Kedre Tech, I would like to build a premium custom website. Let's start!";
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <a
      id="whatsapp-chat-float-link"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-24 right-6 mb-16 h-12 w-12 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-2xl hover:bg-emerald-600 hover:scale-105 transition-all duration-300 z-50 group border border-emerald-400"
      title="Chat with Us on WhatsApp"
    >
      <MessageSquareCode size={20} />
      <span className="absolute right-14 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs px-2.5 py-1 rounded-lg shadow-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none font-medium">
        WhatsApp Chat
      </span>
    </a>
  );
}
