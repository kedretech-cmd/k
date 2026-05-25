import React, { useState, useEffect } from 'react';
import { ArrowLeft, Clock, Eye, Heart, Share2, MessageSquare, Send, CheckCircle, Copy, Check } from 'lucide-react';
import { BlogPost, BlogComment } from '../types';
import { supabase, isSupabaseConfigured, dbSim, getLocalData, saveLocalData } from '../lib/supabase';

interface SingleBlogProps {
  blog: BlogPost | null;
  onPageChange: (pageId: string) => void;
  allBlogs: BlogPost[];
  onSelectBlog: (blog: BlogPost) => void;
}

export default function SingleBlog({
  blog,
  onPageChange,
  allBlogs,
  onSelectBlog
}: SingleBlogProps) {
  if (!blog) {
    return (
      <div className="pt-32 pb-20 text-center text-zinc-500">
        <p>No article selected.</p>
        <button onClick={() => onPageChange('blog')} className="text-[#16c47f] font-semibold mt-4">
          Return to Blog
        </button>
      </div>
    );
  }

  const [comments, setComments] = useState<BlogComment[]>([]);
  const [name, setName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [banError, setBanError] = useState('');

  // Authentication & Liking States
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [hasLiked, setHasLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(blog.likesCount || 0);

  // Track user login state
  useEffect(() => {
    if (!isSupabaseConfigured) {
      const cached = localStorage.getItem('supabase_simulated_user');
      if (cached) {
        const parsed = JSON.parse(cached);
        setCurrentUser(parsed);
        setName(parsed.user_metadata?.display_name || parsed.email?.split('@')[0] || '');
      } else {
        setCurrentUser(null);
        setName('');
      }
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      const usr = session?.user ?? null;
      setCurrentUser(usr);
      if (usr) {
        setName(usr.user_metadata?.display_name || usr.email || '');
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const usr = session?.user ?? null;
      setCurrentUser(usr);
      if (usr) {
        setName(usr.user_metadata?.display_name || usr.email || '');
      } else {
        setName('');
      }
    });

    return () => subscription.unsubscribe();
  }, [blog]);

  // Sync like status and counters
  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!currentUser || !blog) {
        setHasLiked(false);
        return;
      }
      try {
        const likes = await dbSim.get('likes', []);
        const uid = currentUser.id || currentUser.uid;
        const exists = likes.some(l => l.blogId === blog.id && l.userId === uid);
        setHasLiked(exists);
      } catch (err) {
        console.warn("Failed to check like status:", err);
      }
    };
    checkLikeStatus();
    setLikesCount(blog.likesCount || 0);
  }, [currentUser, blog]);

  const handleToggleLike = async () => {
    if (!currentUser) {
      // Redirect user to the login dashboard
      onPageChange('admin');
      return;
    }

    setBanError('');
    const uid = currentUser.id || currentUser.uid;

    try {
      const usersList = await dbSim.get('users', []);
      const matched = usersList.find(u => u.id === uid);
      if (matched?.banned) {
        setBanError("Your account has been suspended by the administrator. Recommending articles is disabled.");
        return;
      }
    } catch (e) {
      console.warn("Could not check user ban state prior to liking", e);
    }

    const likeId = `${uid}_${blog.id}`;
    const nextLiked = !hasLiked;

    // Optimistic UI updates
    setHasLiked(nextLiked);
    setLikesCount(prev => nextLiked ? prev + 1 : Math.max(0, prev - 1));

    try {
      if (nextLiked) {
        await dbSim.insert('likes', {
          id: likeId,
          userId: uid,
          blogId: blog.id,
          createdAt: new Date().toISOString()
        });

        const nextCount = (blog.likesCount || 0) + 1;
        await dbSim.update('blogs', blog.id, {
          likesCount: nextCount
        });
        blog.likesCount = nextCount;
      } else {
        await dbSim.delete('likes', likeId);

        const nextCount = Math.max(0, (blog.likesCount || 0) - 1);
        await dbSim.update('blogs', blog.id, {
          likesCount: nextCount
        });
        blog.likesCount = nextCount;
      }
    } catch (err) {
      console.error("Liking operation failed, reverting:", err);
      setHasLiked(hasLiked);
      setLikesCount(blog.likesCount || 0);
    }
  };

  // Load comments
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const allComments = await dbSim.get('comments', []);
        const filtered = allComments.filter(c => c.blogId === blog.id);
        const sorted = filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setComments(sorted);
      } catch (e) {
        // Fallback local persistence if offline
        const localComments = JSON.parse(localStorage.getItem(`comments_${blog.id}`) || '[]');
        setComments(localComments);
      }
    };
    fetchComments();
  }, [blog]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !commentText) return;

    setBanError('');
    setLoading(true);
    const commentId = crypto.randomUUID();
    const uid = currentUser?.id || currentUser?.uid || null;
    const email = currentUser?.email || null;

    if (uid) {
      try {
        const usersList = await dbSim.get('users', []);
        const matched = usersList.find(u => u.id === uid);
        if (matched?.banned) {
          setBanError("Your account has been suspended by the administrator. Writing comments is disabled.");
          setLoading(false);
          return;
        }
      } catch (checkErr) {
        console.warn("Could not check status before comment post", checkErr);
      }
    }
    
    const newCommentPayload = {
      id: commentId,
      blogId: blog.id,
      authorName: name.trim(),
      content: commentText.trim(),
      createdAt: new Date().toISOString(),
      userId: uid,
      userEmail: email
    };

    try {
      await dbSim.insert('comments', newCommentPayload);

      // Increment commentsCount on target blog
      try {
        const nextCommentsCount = (blog.commentsCount || 0) + 1;
        await dbSim.update('blogs', blog.id, {
          commentsCount: nextCommentsCount
        });
        blog.commentsCount = nextCommentsCount;
      } catch (countErr) {
        console.warn("Failed to increment commentsCount on blog doc:", countErr);
      }

      setComments((prev) => [newCommentPayload as BlogComment, ...prev]);
      setCommentText('');
    } catch (err) {
      console.warn("Write of comment failed, using local cache:", err);
      // Offline fallback
      const localComments = JSON.parse(localStorage.getItem(`comments_${blog.id}`) || '[]');
      localComments.unshift(newCommentPayload);
      localStorage.setItem(`comments_${blog.id}`, JSON.stringify(localComments));
      setComments((prev) => [newCommentPayload as BlogComment, ...prev]);
      setCommentText('');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyUrl = () => {
    const currentUrl = window.location.href;
    navigator.clipboard.writeText(currentUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Filter 2 related posts matching the category or slice
  const relatedPosts = allBlogs
    .filter((b) => b.id !== blog.id && b.category === blog.category)
    .slice(0, 2);

  const finalRelated = relatedPosts.length > 0 
    ? relatedPosts 
    : allBlogs.filter((b) => b.id !== blog.id).slice(0, 2);

  return (
    <div id="single-blog-page-layout" className="pt-28 pb-20 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-6">
        
        {/* Back navigation */}
        <button
          onClick={() => {
            onPageChange('blog');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-[#16c47f] mb-8 cursor-pointer group"
        >
          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
          Back to Knowledge Channel
        </button>

        {/* Title and metadata */}
        <div className="text-left">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#16c47f]">
            {blog.category} · {blog.readTime} MIN READ
          </span>
          <h1 className="font-sans font-black text-3xl sm:text-5xl text-zinc-900 dark:text-white leading-[1.15] tracking-tight mt-3">
            {blog.title}
          </h1>

          {/* Author info */}
          <div className="flex flex-wrap items-center justify-between border-y border-zinc-150 dark:border-zinc-900/60 py-5 mt-8 gap-4">
            <div className="flex items-center gap-3">
              <img src={blog.authorAvatar} alt={blog.authorName} className="h-10 w-10 rounded-full object-cover" />
              <div>
                <span className="text-xs font-bold text-zinc-900 dark:text-white block">{blog.authorName}</span>
                <span className="text-[10px] text-zinc-400 block -mt-0.5 uppercase tracking-wide">Staff Architect · Kedre Tech</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-zinc-400 text-xs font-mono">
              <span className="flex items-center gap-1" title="Views count"><Eye size={13} />{blog.viewsCount} reads</span>
              <button
                onClick={handleToggleLike}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all duration-300 hover:scale-105 cursor-pointer ${
                  hasLiked
                    ? 'bg-rose-50 border-rose-200 text-rose-500 font-extrabold dark:bg-rose-950/20 dark:border-rose-900/50'
                    : 'bg-zinc-50 dark:bg-zinc-900/30 border-zinc-200 dark:border-zinc-805 text-zinc-500 dark:text-zinc-400 hover:border-rose-300 hover:text-rose-500'
                }`}
                title={hasLiked ? "Liked this post! Click to undo recommendation" : "Click to recommend this build"}
              >
                <Heart size={13} fill={hasLiked ? "currentColor" : "none"} className={hasLiked ? "animate-pulse" : ""} />
                <span>{likesCount} recommends</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main image container */}
        <div className="aspect-video w-full rounded-[32px] overflow-hidden mt-8 bg-zinc-100 dark:bg-zinc-900">
          <img src={blog.featuredImage} alt={blog.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
        </div>

        {/* Content layout with dynamic grid for Table of Contents or Sharing */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-12 text-left">
          
          {/* Social share actions sidebar (Span 2) */}
          <div className="lg:col-span-2 flex lg:flex-col lg:items-start gap-3.5 order-2 lg:order-1 lg:sticky lg:top-36 h-fit pt-2">
            <span className="hidden lg:block text-[9px] font-mono font-bold uppercase tracking-wider text-zinc-400 mb-2">Share Link</span>
            <button
              id="copy-link-btn"
              onClick={handleCopyUrl}
              className="p-3 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900/40 dark:hover:bg-zinc-900 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-[#16c47f] hover:border-[#16c47f] border border-zinc-150 dark:border-zinc-900/60 transition-all flex items-center justify-center cursor-pointer"
              title="Copy URL"
            >
              {copied ? <Check size={16} className="text-emerald-500 animate-pulse" /> : <Copy size={16} />}
            </button>
            <a
              href="https://twitter.com/intent/tweet"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900/40 dark:hover:bg-zinc-905 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-[#16c47f] border border-zinc-150 dark:border-zinc-900/60 transition-all flex items-center justify-center shrink-0"
              title="Share on Twitter"
            >
              <Share2 size={16} />
            </a>
          </div>

          {/* Core Markdown-style content block (Span 10) */}
          <div className="lg:col-span-10 order-1 lg:order-2 flex flex-col gap-6">
            <div className="prose prose-zinc dark:prose-invert max-w-none text-zinc-800 dark:text-zinc-300 leading-relaxed text-sm sm:text-base font-normal">
              {/* Process simple customized markdown markers inside blog.content */}
              {blog.content.split('\n\n').map((paragraph, pIdx) => {
                if (paragraph.startsWith('### ')) {
                  return (
                    <h3 key={pIdx} className="font-sans font-extrabold text-[#111] dark:text-[#fff] text-xl mt-6 mb-2 tracking-tight">
                      {paragraph.replace('### ', '')}
                    </h3>
                  );
                }
                if (paragraph.startsWith('#### ')) {
                  return (
                    <h4 key={pIdx} className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base sm:text-lg mt-4 mb-2 tracking-tight">
                      {paragraph.replace('#### ', '')}
                    </h4>
                  );
                }
                if (paragraph.startsWith('- ')) {
                  return (
                    <ul key={pIdx} className="list-disc pl-5 flex flex-col gap-2.5 my-3">
                      {paragraph.split('\n').map((li, liIdx) => (
                        <li key={liIdx} className="text-sm text-zinc-650 dark:text-zinc-400">
                          {li.replace('- ', '')}
                        </li>
                      ))}
                    </ul>
                  );
                }
                if (paragraph.startsWith('---')) {
                  return <hr key={pIdx} className="border-t border-zinc-200 dark:border-zinc-900 my-6" />;
                }
                return (
                  <p key={pIdx} className="text-sm sm:text-base whitespace-pre-wrap leading-relaxed font-normal mb-3.5">
                    {paragraph}
                  </p>
                );
              })}
            </div>

            {/* In-page Comments Section */}
            <div className="border-t border-zinc-200 dark:border-zinc-900 mt-16 pt-12">
              <div className="flex items-center gap-2 mb-8">
                <MessageSquare size={20} className="text-[#16c47f]" />
                <h3 className="font-sans font-black text-xl text-zinc-900 dark:text-white tracking-tight">
                  Comments Panel ({comments.length})
                </h3>
              </div>

              {/* Add comment Form */}
              {banError && (
                <div className="p-4 mb-4 bg-rose-500/10 border border-rose-500/20 text-rose-450 rounded-xl text-xs font-semibold text-left">
                  ⚠️ {banError}
                </div>
              )}
              <form onSubmit={handlePostComment} className="bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-900/50 rounded-2xl p-5 flex flex-col gap-4 mb-8 text-left">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Add to the dialogue</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {currentUser ? (
                    <div className="bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-805 text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                      Posting as account: <span className="text-[#16c47f] font-bold">{name || currentUser.email}</span>
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      required
                      className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-805 text-xs focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] outline-none"
                    />
                  )}
                </div>
                <textarea
                  rows={4}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Formulate your advice or query..."
                  required
                  className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-805 text-xs focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f] outline-none"
                />

                <button
                  id="post-comment-btn"
                  type="submit"
                  disabled={loading}
                  className="bg-[#16c47f] hover:bg-[#14b071] h-10 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs w-fit px-5 mr-auto"
                >
                  {loading ? (
                    <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      Post Comment
                      <Send size={12} />
                    </>
                  )}
                </button>
              </form>

              {/* List of comment entries */}
              <div className="flex flex-col gap-4">
                {comments.length > 0 ? (
                  comments.map((cmt) => (
                    <div key={cmt.id} className="p-4 rounded-2xl border border-zinc-150 dark:border-zinc-900/50 bg-white dark:bg-zinc-900/10 hover:border-zinc-200 transition-colors">
                      <div className="flex items-center gap-2">
                        <div className="h-6 w-6 bg-zinc-900 text-white dark:bg-zinc-200 dark:text-zinc-900 flex items-center justify-center text-[10px] font-black rounded-md">
                          {cmt.authorName.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-xs font-bold text-zinc-900 dark:text-white">{cmt.authorName}</span>
                        <span className="text-[10px] text-zinc-400 ml-auto font-mono">
                          {cmt.createdAt ? new Date(cmt.createdAt).toLocaleDateString() : 'Just now'}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-2.5 leading-relaxed">
                        {cmt.content}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500 font-medium py-3">No thoughts posted yet. Be the first to add to the conversation!</p>
                )}
              </div>
            </div>

            {/* Related Posts Section */}
            <div className="border-t border-zinc-200 dark:border-zinc-900 mt-16 pt-12">
              <h3 className="font-sans font-black text-lg text-zinc-900 dark:text-white tracking-tight text-left mb-6">
                Related Bulletins
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {finalRelated.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => {
                      onSelectBlog(rel);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="p-4 bg-zinc-50/50 dark:bg-zinc-900/10 hover:bg-white border border-zinc-150 dark:border-zinc-900 rounded-2xl cursor-pointer transition-all text-left flex flex-col gap-3.5"
                  >
                    <div className="aspect-video w-full rounded-xl overflow-hidden bg-zinc-150">
                      <img src={rel.featuredImage} alt={rel.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div>
                      <span className="text-[9px] font-mono font-black text-[#16c47f] uppercase">{rel.category}</span>
                      <h4 className="font-sans font-extrabold text-sm text-zinc-900 dark:text-white mt-1 line-clamp-1">
                        {rel.title}
                      </h4>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
export {};
