import React, { useState, useEffect, FormEvent } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  Mail, 
  Search, 
  Send, 
  RefreshCw, 
  Trash2, 
  Reply, 
  Inbox, 
  Star, 
  CornerUpLeft, 
  ChevronRight, 
  X, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  User, 
  FileText, 
  Sparkles,
  ExternalLink,
  ChevronLeft
} from 'lucide-react';

interface GmailMessage {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  snippet: string;
  body: string;
  isUnread: boolean;
  rawResponse: any;
}

export default function GmailInbox() {
  const [token, setToken] = useState<string | null>(() => {
    // In-memory sessions can temporarily cache inside state, let's keep it strictly in-memory
    return null;
  });
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  
  // Gmail items state
  const [emails, setEmails] = useState<GmailMessage[]>([]);
  const [selectedMail, setSelectedMail] = useState<GmailMessage | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'INBOX' | 'UNREAD' | 'SENT' | 'DRAFT'>('INBOX');
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  
  // Compose states
  const [isComposing, setIsComposing] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [sendLoading, setSendLoading] = useState(false);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);

  // Reply state
  const [isReplying, setIsReplying] = useState(false);
  const [replyBody, setReplyBody] = useState('');

  // Handle Google authentication popup to get fresh workspace tokens
  const handleConnectGmail = async () => {
    setConnecting(true);
    setErrorStatus(null);
    try {
      if (!isSupabaseConfigured) {
        setToken("simulated-gmail-token");
        triggerToast("Workspace Gmail access session (Simulated) authenticated!");
        return;
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          scopes: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.modify',
          redirectTo: window.location.origin + '/admin'
        }
      });
      if (error) throw error;
    } catch (err: any) {
      console.error("Gmail authorization failure:", err);
      setErrorStatus(err.message || "Failed to secure access credentials from account login.");
    } finally {
      setConnecting(false);
    }
  };

  // Helper inside workspace list to trigger action success notes
  const [successNote, setSuccessNote] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setSuccessNote(msg);
    setTimeout(() => {
      setSuccessNote(null);
    }, 4000);
  };

  // Fetch emails list
  const fetchEmails = async () => {
    if (!token) return;
    setLoading(true);
    setErrorStatus(null);
    try {
      if (token === "simulated-gmail-token") {
        let cached = localStorage.getItem('supabase_simulated_gmail');
        if (!cached) {
          const defaults = [
            {
              id: "msg-1",
              threadId: "thread-1",
              subject: "Inquiry: Custom AI Chatbot Development",
              from: "John Carter <john@spacex.com>",
              to: "kedretech@gmail.com",
              date: new Date(Date.now() - 3600000).toLocaleString(),
              snippet: "Hello! I saw your recent portfolio about automated SaaS pipelines and custom chatbot development. We would love to build...",
              body: "Hello Team,\n\nI saw your recent portfolio project about automated SaaS pipelines and custom chatbot development.\n\nWe are looking to develop an automated support agent that syncs directly with our internal knowledge base.\n\nCould we hop on an exploration call on Tuesday next week?\n\nBest,\nJohn Carter\nVP of Operations",
              isUnread: true,
              folder: "INBOX"
            },
            {
              id: "msg-2",
              threadId: "thread-2",
              subject: "Partnership Proposal: KedreTech Network Integration",
              from: "Sarah Jenkins <sarah@stripe.com>",
              to: "kedretech@gmail.com",
              date: new Date(Date.now() - 86400000).toLocaleString(),
              snippet: "Hi Kedre, We are looking to enlist verified technology leaders into our startup integration program. We noticed your agency's template...",
              body: "Hi there,\n\nI'm Sarah from the integrations ecosystem team. We are enlisting high-performing digital agencies into our verified startup enablement alliance.\n\nGiven your exceptional tech bulletins and tailored orders system, we want to fast-track your invitation.\n\nLet me know if this sounds interesting!\n\nSarah Jenkins",
              isUnread: false,
              folder: "INBOX"
            }
          ];
          localStorage.setItem('supabase_simulated_gmail', JSON.stringify(defaults));
          cached = JSON.stringify(defaults);
        }

        let parsedList: any[] = JSON.parse(cached);

        // Filter mapping
        if (activeFilter === 'UNREAD') {
          parsedList = parsedList.filter(m => m.isUnread && m.folder === 'INBOX');
        } else if (activeFilter === 'SENT') {
          parsedList = parsedList.filter(m => m.folder === 'SENT');
        } else if (activeFilter === 'DRAFT') {
          parsedList = parsedList.filter(m => m.folder === 'DRAFT');
        } else {
          parsedList = parsedList.filter(m => m.folder === 'INBOX');
        }

        if (searchQuery.trim()) {
          parsedList = parsedList.filter(m => 
            m.subject.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
            m.from.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
            m.snippet.toLowerCase().includes(searchQuery.trim().toLowerCase())
          );
        }

        setEmails(parsedList);
        setLoading(false);
        return;
      }

      // Gmail filters mapping
      let q = '';
      if (activeFilter === 'UNREAD') q = 'label:UNREAD label:INBOX';
      else if (activeFilter === 'SENT') q = 'label:SENT';
      else if (activeFilter === 'DRAFT') q = 'label:DRAFT';
      else q = 'label:INBOX'; // Default INBOX

      if (searchQuery.trim()) {
        q = `${q} ${searchQuery.trim()}`;
      }

      const listUrl = `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=12${q ? `&q=${encodeURIComponent(q)}` : ''}`;
      
      const res = await fetch(listUrl, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        if (res.status === 401) {
          setToken(null); // Force re-auth on credentials expire
          throw new Error("Session expired. Please re-authenticate your Gmail connection.");
        }
        throw new Error(`Gmail API failure: Code ${res.status}`);
      }

      const listData = await res.json();
      
      if (!listData.messages || listData.messages.length === 0) {
        setEmails([]);
        setLoading(false);
        return;
      }

      // Concurrently fetch headers and snippets for each message
      const detailPromises = listData.messages.map(async (msgSummary: any) => {
        const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msgSummary.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!detailRes.ok) return null;
        return detailRes.json();
      });

      const rawDetails = await Promise.all(detailPromises);
      const parsedMails: GmailMessage[] = rawDetails
        .filter(item => item !== null)
        .map((meta: any) => {
          const headers = meta.payload?.headers || [];
          const getHeader = (name: string) => {
            const h = headers.find((header: any) => header.name.toLowerCase() === name.toLowerCase());
            return h ? h.value : '';
          };

          const isUnread = meta.labelIds ? meta.labelIds.includes('UNREAD') : false;
          
          // Parse Body
          const bodyContent = extractBodyText(meta.payload);

          return {
            id: meta.id,
            threadId: meta.threadId,
            subject: getHeader('Subject') || '(No Subject)',
            from: getHeader('From') || 'Unknown Sender',
            to: getHeader('To') || 'Me',
            date: getHeader('Date') || new Date().toLocaleString(),
            snippet: meta.snippet || '',
            body: bodyContent,
            isUnread,
            rawResponse: meta
          };
        });

      setEmails(parsedMails);
    } catch (err: any) {
      console.error("Gmail messages fetch failure:", err);
      setErrorStatus(err.message || "Failed to load messages list from Google servers.");
    } finally {
      setLoading(false);
    }
  };

  // Helper function to extract email text recursively
  const extractBodyText = (payload: any): string => {
    if (!payload) return '';
    
    // Check if body content holds data directly
    if (payload.body && payload.body.data) {
      return decodeBase64Safe(payload.body.data);
    }

    // Traverse parts for multi-column or multi-mime types
    if (payload.parts && payload.parts.length > 0) {
      // Seek HTML first
      const htmlPart = payload.parts.find((p: any) => p.mimeType === 'text/html');
      if (htmlPart && htmlPart.body && htmlPart.body.data) {
        return decodeBase64Safe(htmlPart.body.data);
      }
      
      // Let's fallback to plain text if HTML doesn't exist
      const textPart = payload.parts.find((p: any) => p.mimeType === 'text/plain');
      if (textPart && textPart.body && textPart.body.data) {
        return decodeBase64Safe(textPart.body.data);
      }

      // Check deeply if multipart is nested
      for (const p of payload.parts) {
        const deepContent = extractBodyText(p);
        if (deepContent) return deepContent;
      }
    }
    return '';
  };

  // Safe decode of base64url standard
  const decodeBase64Safe = (input: string): string => {
    try {
      const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
      const binStr = atob(b64);
      // Decode unicode string properly
      return decodeURIComponent(escape(binStr));
    } catch {
      try {
        const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
        // Fallback for non-escaped strings
        return atob(b64);
      } catch (e) {
        return 'Unable to decode raw email content format.';
      }
    }
  };

  useEffect(() => {
    if (token) {
      fetchEmails();
    }
  }, [token, activeFilter]);

  // Handle Send Gmail Message
  const handleSendEmail = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !composeTo.trim()) return;

    setSendLoading(true);
    setErrorStatus(null);
    setSendSuccess(null);

    try {
      if (token === "simulated-gmail-token") {
        const cached = localStorage.getItem('supabase_simulated_gmail') || '[]';
        const parsedList = JSON.parse(cached);
        const newMailItem = {
          id: `msg-${Date.now()}`,
          threadId: `thread-${Date.now()}`,
          subject: composeSubject.trim() || 'No Subject',
          from: 'Me <kedretech@gmail.com>',
          to: composeTo.trim(),
          date: new Date().toLocaleString(),
          snippet: composeBody.substring(0, 100) + (composeBody.length > 100 ? '...' : ''),
          body: composeBody,
          isUnread: false,
          folder: "SENT"
        };
        parsedList.push(newMailItem);
        localStorage.setItem('supabase_simulated_gmail', JSON.stringify(parsedList));
        triggerToast("Email dispatched successfully through Gmail!");
        setSendSuccess("Your message has been dispatched successfully.");
        
        // Clear fields
        setComposeTo('');
        setComposeSubject('');
        setComposeBody('');
        
        // Delay closing panel slightly for pleasant feedback
        setTimeout(() => {
          setIsComposing(false);
          setSendSuccess(null);
          fetchEmails();
        }, 1500);
        return;
      }

      const emailRawBase64 = encodeRawMail(
        composeTo.trim(), 
        composeSubject.trim() || 'No Subject', 
        composeBody
      );

      const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          raw: emailRawBase64
        })
      });

      if (!response.ok) {
        throw new Error(`Gmail Send API error: Status code ${response.status}`);
      }

      triggerToast("Email dispatched successfully through Gmail!");
      setSendSuccess("Your message has been dispatched successfully.");
      
      // Clear fields
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      
      // Delay closing panel slightly for pleasant feedback
      setTimeout(() => {
        setIsComposing(false);
        setSendSuccess(null);
        fetchEmails();
      }, 1500);

    } catch (err: any) {
      console.error("Gmail dispatch failed:", err);
      setErrorStatus(err.message || "Failed to deliver email through SMTP server gateway.");
    } finally {
      setSendLoading(false);
    }
  };

  // Handle sending email replies (MANDATORY User Confirmation is checked here too, and safe reply structure is used)
  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || !selectedMail || !replyBody.trim()) return;

    // MANDATORY Confirmation prior to sending email on behalf of user
    const confirmed = window.confirm(
      `Confirm sending this reply to "${selectedMail.from}"?`
    );
    if (!confirmed) return;

    setSendLoading(true);
    setErrorStatus(null);

    try {
      if (token === "simulated-gmail-token") {
        const cached = localStorage.getItem('supabase_simulated_gmail') || '[]';
        const parsedList = JSON.parse(cached);
        const targetSubject = selectedMail.subject.startsWith('Re:') 
          ? selectedMail.subject 
          : `Re: ${selectedMail.subject}`;
        const newReplyItem = {
          id: `msg-${Date.now()}`,
          threadId: selectedMail.threadId,
          subject: targetSubject,
          from: 'Me <kedretech@gmail.com>',
          to: selectedMail.from,
          date: new Date().toLocaleString(),
          snippet: replyBody.substring(0, 100) + (replyBody.length > 100 ? '...' : ''),
          body: replyBody,
          isUnread: false,
          folder: "SENT"
        };
        parsedList.push(newReplyItem);
        localStorage.setItem('supabase_simulated_gmail', JSON.stringify(parsedList));
        triggerToast("Reply dispatched successfully!");
        setReplyBody('');
        setIsReplying(false);
        setTimeout(() => {
          fetchEmails();
        }, 1000);
        return;
      }

      // Find message-id header for proper thread threading context
      const headers = selectedMail.rawResponse.payload?.headers || [];
      const msgIdHeader = headers.find((h: any) => h.name.toLowerCase() === 'message-id');
      const replyMsgId = msgIdHeader ? msgIdHeader.value : '';

      const targetTo = selectedMail.from;
      const targetSubject = selectedMail.subject.startsWith('Re:') 
        ? selectedMail.subject 
        : `Re: ${selectedMail.subject}`;

      const emailRawBase64 = encodeRawMail(
        targetTo,
        targetSubject,
        replyBody,
        selectedMail.threadId,
        replyMsgId
      );

      const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          raw: emailRawBase64,
          threadId: selectedMail.threadId
        })
      });

      if (!response.ok) {
        throw new Error(`Gmail Reply API error: Status code ${response.status}`);
      }

      triggerToast("Reply dispatched successfully!");
      setReplyBody('');
      setIsReplying(false);
      
      // Refresh details or list
      setTimeout(() => {
        fetchEmails();
      }, 1000);

    } catch (err: any) {
      console.error("Gmail reply delivery failed:", err);
      setErrorStatus(err.message || "Failed to deliver thread reply message.");
    } finally {
      setSendLoading(false);
    }
  };

  // Construct raw email payload in RFC 2822
  const encodeRawMail = (to: string, subject: string, bodyHtml: string, threadId?: string, replyMsgId?: string) => {
    const parts = [];
    parts.push(`To: ${to}`);
    if (replyMsgId) {
      parts.push(`In-Reply-To: ${replyMsgId}`);
      parts.push(`References: ${replyMsgId}`);
    }
    // Encode Subject in Safe UTF-8 Base64 block format to prevent header escape issues
    const utf8Subject = `=?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`;
    parts.push(`Subject: ${utf8Subject}`);
    parts.push("MIME-Version: 1.0");
    parts.push("Content-Type: text/html; charset=utf-8");
    parts.push("Content-Transfer-Encoding: 7bit");
    parts.push("");
    
    // Structure body text nicely with breaks
    const styledBody = bodyHtml.replace(/\n/g, '<br/>');
    parts.push(`
      <div style="font-family: system-ui, sans-serif; max-width: 600px; color: #1f2937; line-height: 1.6;">
        <div style="padding-bottom: 20px;">
          ${styledBody}
        </div>
        <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
        <div style="font-size: 11px; color: #9ca3af; font-family: monospace;">
          Sent securely via the Kedre Tech Webmailer Portal.
        </div>
      </div>
    `);

    const rawEmailString = parts.join("\r\n");
    return btoa(unescape(encodeURIComponent(rawEmailString)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  };

  // Delete message with MANDATORY User Confirmation layout
  const handleDeleteMail = async (id: string) => {
    if (!token) return;

    // MANDATORY confirmation dialog
    const confirmed = window.confirm("Are you sure you want to move this email to trash? This can be undone from your Google Account Trash folder.");
    if (!confirmed) return;

    setLoading(true);
    setErrorStatus(null);
    try {
      if (token === "simulated-gmail-token") {
        const cached = localStorage.getItem('supabase_simulated_gmail') || '[]';
        let parsedList = JSON.parse(cached);
        parsedList = parsedList.map((m: any) => m.id === id ? { ...m, folder: "TRASH" } : m);
        localStorage.setItem('supabase_simulated_gmail', JSON.stringify(parsedList));
        triggerToast("Message discarded successfully to Gmail Trash folder.");
        setSelectedMail(null);
        fetchEmails();
        return;
      }

      // Moves message to TRASH rather than deleting permanently (safer and standard for Gmail trash flow)
      const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}/trash`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        throw new Error(`Trash action failed: ${res.status}`);
      }

      triggerToast("Message discarded successfully to Gmail Trash folder.");
      setSelectedMail(null);
      fetchEmails();
    } catch (err: any) {
      console.error("Trash action failed:", err);
      setErrorStatus(err.message || "Failed to discard selected message.");
      setLoading(false);
    }
  };

  // Mark as Read/Unread
  const handleToggleUnread = async (mail: GmailMessage) => {
    if (!token) return;

    try {
      if (token === "simulated-gmail-token") {
        const cached = localStorage.getItem('supabase_simulated_gmail') || '[]';
        let parsedList = JSON.parse(cached);
        const nextUnread = !mail.isUnread;
        parsedList = parsedList.map((m: any) => m.id === mail.id ? { ...m, isUnread: nextUnread } : m);
        localStorage.setItem('supabase_simulated_gmail', JSON.stringify(parsedList));
        
        if (selectedMail?.id === mail.id) {
          setSelectedMail(prev => prev ? { ...prev, isUnread: nextUnread } : null);
        }
        setEmails(prev => prev.map(m => m.id === mail.id ? { ...m, isUnread: nextUnread } : m));
        triggerToast(nextUnread ? "Marked unread." : "Marked read.");
        return;
      }

      const addLabelIds = mail.isUnread ? [] : ['UNREAD'];
      const removeLabelIds = mail.isUnread ? ['UNREAD'] : [];

      const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${mail.id}/modify`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          addLabelIds,
          removeLabelIds
        })
      });

      if (!res.ok) {
        throw new Error(`Failed to update modification: Code ${res.status}`);
      }

      // Update state in selected & list
      const nextUnread = !mail.isUnread;
      if (selectedMail?.id === mail.id) {
        setSelectedMail(prev => prev ? { ...prev, isUnread: nextUnread } : null);
      }
      setEmails(prev => prev.map(m => m.id === mail.id ? { ...m, isUnread: nextUnread } : m));
      triggerToast(nextUnread ? "Market unread." : "Marked read.");

    } catch (err: any) {
      console.error("Gmail modify label error:", err);
    }
  };

  return (
    <div id="gmail-workspace-container" className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm transition-colors duration-300">
      
      {/* SUCCESS TOAST MESSAGE */}
      {successNote && (
        <div className="fixed bottom-6 right-6 bg-[#16c47f] text-white py-3.5 px-6 rounded-2xl shadow-xl z-50 flex items-center gap-2 text-xs font-semibold animate-bounce">
          <CheckCircle size={16} />
          <span>{successNote}</span>
        </div>
      )}

      {/* 1. DISCONNECTED STATE */}
      {!token ? (
        <div className="p-8 sm:p-12 text-center md:max-w-xl mx-auto py-16">
          <div className="h-16 w-16 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-2xl flex items-center justify-center border border-red-200/50 dark:border-red-900 mx-auto mb-6">
            <Mail size={32} />
          </div>

          <h3 className="font-sans font-black text-xl text-zinc-900 dark:text-white tracking-tight">
            Connect Secure Google Workspace Mail
          </h3>
          <p className="text-xs text-zinc-500 max-w-sm mt-2 mb-8 mx-auto leading-relaxed">
            Link and access your official corporate Gmail account with permission of the user. Read client inquiries, research incoming briefs, and reply securely using OAuth Single Sign-On credentials.
          </p>

          {errorStatus && (
            <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 text-xs p-3.5 rounded-2xl border border-rose-200 dark:border-rose-900 mb-6 font-mono text-left break-all gap-1 flex items-start">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{errorStatus}</span>
            </div>
          )}

          <button
            id="authenticate-gmail-btn"
            onClick={handleConnectGmail}
            disabled={connecting}
            className="w-full sm:w-auto px-8 py-4 bg-[#16c47f] hover:bg-[#14b071] text-white font-bold rounded-2xl transition-all shadow-md flex items-center justify-center gap-3 text-xs cursor-pointer mx-auto"
          >
            {connecting ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
                  <path fillRule="evenodd" clipRule="evenodd" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="white"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="white"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.08H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.92l3.66-2.82z" fill="white"/>
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.08l3.66 2.82c.87-2.6 3.3-4.52 6.16-4.52z" fill="white"/>
                </svg>
                <span>Wired with Gmail OAuth SSO</span>
              </>
            )}
          </button>
        </div>
      ) : (
        
        /* 2. CONNECTED MAIL VIEWER INNER */
        <div className="flex flex-col md:flex-row min-h-[680px]">
          
          {/* Sub Navigation Sidebar */}
          <div className="w-full md:w-56 bg-zinc-50/50 dark:bg-zinc-900 border-b md:border-b-0 md:border-r border-zinc-200 dark:border-zinc-805 p-4 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              
              <button
                id="gmail-compose-trigger"
                onClick={() => {
                  setIsComposing(true);
                  setSelectedMail(null);
                }}
                className="w-full font-bold py-3 bg-[#16c47f] hover:bg-[#14b071] text-white text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mb-4 cursor-pointer"
              >
                <Send size={13} />
                Compose Message
              </button>

              <button
                id="gmail-tab-inbox"
                onClick={() => {
                  setActiveFilter('INBOX');
                  setSelectedMail(null);
                }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                  activeFilter === 'INBOX' 
                    ? 'bg-[#16c47f]/10 text-[#16c47f]' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Inbox size={14} />
                  <span>Inbox</span>
                </div>
              </button>

              <button
                id="gmail-tab-unread"
                onClick={() => {
                  setActiveFilter('UNREAD');
                  setSelectedMail(null);
                }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                  activeFilter === 'UNREAD' 
                    ? 'bg-[#16c47f]/10 text-[#16c47f]' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Star size={14} />
                  <span>Unread</span>
                </div>
              </button>

              <button
                id="gmail-tab-sent"
                onClick={() => {
                  setActiveFilter('SENT');
                  setSelectedMail(null);
                }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                  activeFilter === 'SENT' 
                    ? 'bg-[#16c47f]/10 text-[#16c47f]' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CornerUpLeft size={14} />
                  <span>Sent Outbox</span>
                </div>
              </button>

              <button
                id="gmail-tab-draft"
                onClick={() => {
                  setActiveFilter('DRAFT');
                  setSelectedMail(null);
                }}
                className={`w-full py-2.5 px-3 rounded-lg text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                  activeFilter === 'DRAFT' 
                    ? 'bg-[#16c47f]/10 text-[#16c47f]' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText size={14} />
                  <span>Draft Notes</span>
                </div>
              </button>
            </div>

            <div className="border-t border-zinc-200 dark:border-zinc-800 pt-3 flex flex-col gap-1.5 text-[10px] text-zinc-450 text-zinc-400 dark:text-zinc-500 font-mono">
              <span className="uppercase font-bold text-[8.5px] tracking-wider block mb-1">Authenticated</span>
              <div className="flex items-center gap-1">
                <div className="h-1.5 w-1.5 rounded-full bg-[#16c47f] animate-ping" />
                <span className="truncate">{token === 'simulated-gmail-token' ? 'kedretech@gmail.com' : 'Corporate API'}</span>
              </div>
              <button 
                id="logout-gmail-session-btn"
                onClick={() => setToken(null)}
                className="text-rose-500 hover:text-rose-600 transition-colors font-bold mt-2 text-left text-[9px] uppercase cursor-pointer"
              >
                Disconnect Session
              </button>
            </div>
          </div>

          {/* Core lists container */}
          <div className="flex-1 flex flex-col min-w-0">
            
            {/* Context Heading Search bar */}
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-805 flex flex-col sm:flex-row items-center gap-2 justify-between">
              
              <div className="flex items-center gap-2 w-full sm:max-w-md">
                <div className="relative w-full">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && fetchEmails()}
                    placeholder="Search active mailbox (Press Enter)..."
                    className="w-full bg-zinc-5 w-full bg-zinc-100/50 dark:bg-zinc-950/40 text-zinc-800 dark:text-zinc-100 pl-9 pr-4 py-2 text-xs rounded-xl outline-none border border-transparent focus:border-[#16c47f] focus:bg-white"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => {
                        setSearchQuery('');
                        setTimeout(() => fetchEmails(), 100);
                      }} 
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-100"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
                
                <button
                  id="search-gmail-action"
                  onClick={fetchEmails}
                  className="px-3.5 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-zinc-800 dark:text-zinc-100 rounded-xl text-xs transition-colors cursor-pointer shrink-0"
                >
                  Find
                </button>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto uppercase font-mono text-[10px]">
                <button
                  id="refresh-gmail-action"
                  onClick={fetchEmails}
                  disabled={loading}
                  className="p-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-350 rounded-lg transition-colors cursor-pointer"
                  title="Force Fetch Mailbox"
                >
                  <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
                </button>
                <span className="text-zinc-400">{emails.length} Messages found</span>
              </div>
            </div>

            {/* ERROR SUMMARY PANEL */}
            {errorStatus && (
              <div className="m-4 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 p-3.5 rounded-2xl border border-rose-200 dark:border-rose-900 font-mono text-xs flex items-start gap-2 max-w-2xl">
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <span>{errorStatus}</span>
              </div>
            )}

            {/* Lists grid output */}
            <div className="flex-1 flex flex-col justify-start relative">
              
              {loading ? (
                <div className="absolute inset-0 bg-white/60 dark:bg-zinc-900/60 z-10 flex flex-col items-center justify-center gap-2">
                  <LoaderIcon size={22} className="animate-spin text-[#16c47f]" />
                  <span className="text-[10px] font-mono text-zinc-400 uppercase">Synchronizing with Gmail...</span>
                </div>
              ) : null}

              {/* TWO COLUMN MASTER DETAIL PANEL */}
              <div className="flex-1 flex flex-col lg:flex-row min-h-0 min-w-0">
                
                {/* Email rows list */}
                <div className={`flex-1 min-w-0 border-r border-zinc-200 dark:border-zinc-805 overflow-y-auto max-h-[580px] p-2 ${selectedMail || isComposing ? 'hidden lg:block lg:max-w-md' : 'block'}`}>
                  {emails.length === 0 ? (
                    <div className="text-center py-20 px-4">
                      <Inbox size={28} className="text-zinc-300 dark:text-zinc-700 mx-auto mb-2" />
                      <p className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">No emails match filter view</p>
                      <p className="text-xs text-zinc-400 max-w-xs mx-auto mt-1">Try typing another core search phrase or checking your Spam tag directories.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      {emails.map((mail) => (
                        <div
                          key={mail.id}
                          onClick={() => {
                            setSelectedMail(mail);
                            setIsComposing(false);
                            // Mark read automatically if unread
                            if (mail.isUnread) {
                              handleToggleUnread(mail);
                            }
                          }}
                          className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all duration-200 ${
                            selectedMail?.id === mail.id
                              ? 'bg-[#16c47f]/10 border-[#16c47f]/40 dark:border-[#16c47f]/30'
                              : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-850 hover:bg-zinc-50 dark:hover:bg-zinc-800/60'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1.5">
                            <span className={`text-xs truncate max-w-[180px] font-medium ${mail.isUnread ? 'text-zinc-950 dark:text-white font-heavy' : 'text-zinc-650 text-zinc-500'}`}>
                              {mail.from.split('<')[0] || mail.from}
                            </span>
                            <span className="text-[9px] font-mono text-zinc-400 shrink-0">
                              {new Date(mail.date).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </span>
                          </div>

                          <h4 className={`text-xs leading-snug line-clamp-1 mb-1 ${mail.isUnread ? 'text-zinc-950 dark:text-white font-black' : 'text-zinc-700 dark:text-zinc-200'}`}>
                            {mail.subject}
                          </h4>

                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                            {mail.snippet}
                          </p>
                          
                          <div className="flex items-center gap-1.5 mt-2">
                            {mail.isUnread && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#16c47f] inline-block shrink-0" />
                            )}
                            <span className="text-[8.5px] uppercase font-mono tracking-wider text-zinc-400 dark:text-zinc-550">
                              ID: {mail.id.substring(0, 8)}...
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* EMAIL DETAILS VIEWER OR COMPOSE PANEL */}
                <div className="flex-1 min-w-0 flex flex-col justify-start overflow-y-auto max-h-[580px]">
                  
                  {isComposing ? (
                    
                    /* COMPOSE EMAIL VIEW */
                    <div className="p-5 flex flex-col gap-4">
                      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                        <div className="flex items-center gap-2">
                          <PlusIcon className="text-[#16c47f]" size={16} />
                          <h3 className="font-sans font-black text-sm text-zinc-900 dark:text-white uppercase tracking-wider">New Email Draft</h3>
                        </div>
                        <button 
                          onClick={() => setIsComposing(false)}
                          className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-805 rounded-xl text-zinc-400"
                        >
                          <X size={15} />
                        </button>
                      </div>

                      <form onSubmit={handleSendEmail} className="flex flex-col gap-3.5">
                        <div className="flex flex-col gap-1 bg-zinc-50/50 dark:bg-zinc-950/20 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-850">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold">Recipient Email *</label>
                          <input
                            type="email"
                            required
                            value={composeTo}
                            onChange={(e) => setComposeTo(e.target.value)}
                            placeholder="client@company.host"
                            className="bg-transparent text-xs text-zinc-900 dark:text-white outline-none w-full"
                          />
                        </div>

                        <div className="flex flex-col gap-1 bg-zinc-50/50 dark:bg-zinc-950/20 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-850">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold">Mail Subject *</label>
                          <input
                            type="text"
                            required
                            value={composeSubject}
                            onChange={(e) => setComposeSubject(e.target.value)}
                            placeholder="Inquiry followup briefing note..."
                            className="bg-transparent text-xs text-zinc-900 dark:text-white outline-none w-full"
                          />
                        </div>

                        <div className="flex flex-col gap-1 bg-zinc-50/50 dark:bg-zinc-950/20 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-850">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase font-bold">Message Content (Rich text format HTML enabled) *</label>
                          <textarea
                            required
                            rows={10}
                            value={composeBody}
                            onChange={(e) => setComposeBody(e.target.value)}
                            placeholder="Dear Client, thank you for reaching out to Kedre Tech. Here are..."
                            className="bg-transparent text-xs text-zinc-900 dark:text-white outline-none w-full resize-none min-h-[160px]"
                          />
                        </div>

                        {sendSuccess && (
                          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900 text-xs rounded-2xl font-semibold flex items-center gap-2">
                            <CheckCircle size={14} />
                            <span>{sendSuccess}</span>
                          </div>
                        )}

                        <div className="flex justify-between items-center gap-2 mt-2">
                          <span className="text-[10px] text-zinc-400 leading-normal max-w-xs font-mono">
                            ⚠️ This email will be sent directly through SMTP endpoints on behalf of your Google Account.
                          </span>
                          <button
                            id="submit-send-gmail-btn"
                            type="submit"
                            disabled={sendLoading || !composeTo}
                            className="px-6 py-3.5 bg-[#16c47f] hover:bg-[#14b071] disabled:bg-zinc-250 disabled:dark:bg-zinc-800 disabled:text-zinc-400 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md cursor-pointer shrink-0"
                          >
                            {sendLoading ? (
                              <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <>
                                <Send size={13} />
                                <span>Dispatch Email</span>
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>

                  ) : selectedMail ? (
                    
                    /* EMAIL DETAILED VIEWER SCREEN */
                    <div className="flex flex-col h-full">
                      
                      {/* Top Options Bar */}
                      <div className="bg-zinc-50/50 dark:bg-zinc-900/60 p-4 border-b border-zinc-200 dark:border-zinc-805 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedMail(null)}
                          className="lg:hidden p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-850 rounded-lg text-zinc-450 text-zinc-500"
                        >
                          <ChevronLeft size={16} />
                        </button>

                        <div className="flex items-center gap-2.5">
                          <button
                            id="gmail-mark-unread-action"
                            onClick={() => handleToggleUnread(selectedMail)}
                            className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-450 hover:text-zinc-800 dark:hover:text-white flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800 p-2 rounded-xl transition-colors cursor-pointer"
                          >
                            <Mail size={12} />
                            <span>{selectedMail.isUnread ? 'Read' : 'Unread'}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setIsReplying(prev => !prev)}
                            className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                            title="Reply Email"
                          >
                            <Reply size={13} className="text-[#16c47f]" />
                            Reply
                          </button>
                          
                          <button
                            id="gmail-delete-action"
                            onClick={() => handleDeleteMail(selectedMail.id)}
                            className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 rounded-lg transition-colors cursor-pointer"
                            title="Move to Trash"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Header block info */}
                      <div className="p-5 border-b border-zinc-200 dark:border-zinc-850 bg-zinc-50/20">
                        <h2 className="text-sm font-black text-zinc-900 dark:text-white leading-normal mb-3">
                          {selectedMail.subject}
                        </h2>

                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 bg-zinc-100 dark:bg-zinc-800 text-[#16c47f] font-bold rounded-xl flex items-center justify-center border border-zinc-200 dark:border-zinc-700">
                              <User size={15} />
                            </div>
                            <div className="text-left">
                              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 leading-tight">
                                {selectedMail.from}
                              </p>
                              <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                                To: {selectedMail.to}
                              </p>
                            </div>
                          </div>
                          
                          <span className="text-[10px] font-mono text-zinc-450 text-zinc-400 shrink-0">
                            {new Date(selectedMail.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                          </span>
                        </div>
                      </div>

                      {/* Body section: rendered inside secure Sandboxed iframe to prevent CSS polluting main document */}
                      <div className="p-5 flex-1 min-h-[220px]">
                        {selectedMail.body ? (
                          <iframe
                            id="gmail-display-viewport"
                            title="Email safe viewport"
                            sandbox="allow-same-origin"
                            srcDoc={`
                              <html>
                                <head>
                                  <style>
                                    body { 
                                      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; 
                                      font-size: 13px; 
                                      line-height: 1.6; 
                                      color: #27272a; 
                                      margin: 0;
                                      word-break: break-all;
                                    }
                                    a { color: #16c47f; text-decoration: none; }
                                    a:hover { text-decoration: underline; }
                                    p { margin-top: 0; margin-bottom: 12px; }
                                    hr { border: 0; border-top: 1px dashed #e4e4e7; margin: 15px 0; }
                                    @media (prefers-color-scheme: dark) {
                                      body { color: #e4e4e7; background-color: #0c0a09; }
                                      hr { border-top-color: #27272a; }
                                    }
                                  </style>
                                </head>
                                <body>
                                  ${selectedMail.body.includes('<') && selectedMail.body.includes('>') 
                                    ? selectedMail.body 
                                    : selectedMail.body.replace(/\n/g, '<br />')}
                                </body>
                              </html>
                            `}
                            className="w-full h-[320px] bg-transparent border-0 outline-none"
                          />
                        ) : (
                          <div className="py-12 text-center text-zinc-450 italic text-xs">
                            No body format provided for query response summary snippet.
                          </div>
                        )}
                      </div>

                      {/* REPLY FORM DRAWER */}
                      {isReplying && (
                        <div className="m-5 mt-0 border border-[#16c47f]/25 bg-zinc-50/60 dark:bg-zinc-950/20 p-4 rounded-2xl">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] text-zinc-400 uppercase font-mono font-bold block">
                              Draft Quick-Reply Response (HTML Enabled)
                            </span>
                            <button onClick={() => setIsReplying(false)} className="text-zinc-400 hover:text-zinc-100">
                              <X size={13} />
                            </button>
                          </div>
                          <form onSubmit={handleSendReply}>
                            <textarea
                              rows={5}
                              required
                              value={replyBody}
                              onChange={(e) => setReplyBody(e.target.value)}
                              placeholder={`Dear ${selectedMail.from.split('<')[0].trim() || 'Client'},\n\nThank you for mailing us. We will analyze your brief...`}
                              className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs p-3.5 rounded-xl outline-none focus:border-[#16c47f] resize-none"
                            />
                            
                            <div className="flex justify-between items-center mt-2">
                              <span className="text-[10px] text-zinc-400 leading-normal max-w-sm">
                                🔒 Confirmed delivery proxy to {selectedMail.from}.
                              </span>
                              <button
                                id="gmail-reply-dispatch"
                                type="submit"
                                disabled={sendLoading || !replyBody.trim()}
                                className="px-5 py-3 bg-[#16c47f] hover:bg-[#14b071] disabled:bg-zinc-800 disabled:text-zinc-100 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                              >
                                {sendLoading ? (
                                  <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <>
                                    <Send size={12} />
                                    <span>Send Reply</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </form>
                        </div>
                      )}

                    </div>
                  ) : (
                    <div className="text-center py-28 px-4">
                      <Mail size={36} className="text-zinc-200 dark:text-zinc-700 mx-auto mb-3" />
                      <h4 className="font-sans font-black text-sm text-zinc-800 dark:text-zinc-200 tracking-tight">No message preview active</h4>
                      <p className="text-xs text-zinc-400 max-w-xs mx-auto mt-1">Select an email to fetch metadata threads, read communication content, and draft followup replies perfectly.</p>
                    </div>
                  )}

                </div>
              </div>

            </div>
          </div>

        </div>
      )}
    </div>
  );
}

// Quick component helper inside React 19
function LoaderIcon({ className, size }: { className?: string, size?: number }) {
  return (
    <svg className={`animate-spin ${className}`} style={{ width: size, height: size }} fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

function PlusIcon({ className, size }: { className?: string, size?: number }) {
  return (
    <svg className={className} style={{ width: size, height: size }} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}
