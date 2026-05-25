import React, { useState, useMemo } from 'react';
import { Search, Clock, ArrowRight, Eye, Heart, TrendingUp } from 'lucide-react';
import { BlogPost } from '../types';
import { dbSim } from '../lib/supabase';

interface BlogProps {
  blogs: BlogPost[];
  onPageChange: (pageId: string) => void;
  setSelectedBlog: (blog: BlogPost) => void;
}

export default function Blog({ blogs, onPageChange, setSelectedBlog }: BlogProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  // Increment likes locally and in database
  const handleLike = async (id: string, currentLikes: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await dbSim.update('blogs', id, {
        likesCount: currentLikes + 1
      });
    } catch {
      // Offline fallback & tracking
      const likedBlogs = JSON.parse(localStorage.getItem('likedBlogs') || '[]');
      if (!likedBlogs.includes(id)) {
        likedBlogs.push(id);
        localStorage.setItem('likedBlogs', JSON.stringify(likedBlogs));
      }
    }
  };

  const handleReadBlog = async (blog: BlogPost) => {
    // Attempt to increment view count
    try {
      await dbSim.update('blogs', blog.id, {
        viewsCount: (blog.viewsCount || 0) + 1
      });
    } catch (e) {
      console.warn("Could not increment view count", e);
    }
    
    setSelectedBlog({
      ...blog,
      viewsCount: (blog.viewsCount || 0) + 1
    });
    onPageChange('single-blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = ['All', 'UI/UX Design', 'Cloud Services', 'Web Development', 'SEO Setup'];

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesSearch = blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = activeCategory === 'All' || blog.category.toLowerCase() === activeCategory.toLowerCase();
      
      return matchesSearch && matchesCategory;
    });
  }, [blogs, searchQuery, activeCategory]);

  const trendingBlog = useMemo(() => {
    return blogs.find(b => b.trending) || blogs[0];
  }, [blogs]);

  return (
    <div id="blog-feed-page-layout" className="pt-28 pb-20 bg-white dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Title Block */}
        <div className="text-left max-w-2xl">
          <span className="font-mono text-xs font-semibold text-[#16c47f] tracking-wide uppercase">
            Knowledge Channel
          </span>
          <h1 className="font-sans font-extrabold text-4xl sm:text-6xl text-zinc-900 dark:text-white tracking-tight mt-3">
            Design & Code.
          </h1>
          <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mt-5 leading-relaxed">
            Read daily logs compiled by our development teams covering fluid performance, Stripe checkout designs, cloud database security hardening, and Google local listings.
          </p>
        </div>

        {/* Featured / Trending Post Column */}
        {trendingBlog && !searchQuery && activeCategory === 'All' && (
          <div
            onClick={() => handleReadBlog(trendingBlog)}
            className="mt-12 p-6 sm:p-8 bg-zinc-50/50 dark:bg-zinc-900/10 border border-zinc-200/60 dark:border-zinc-900/60 hover:border-[#16c47f] hover:bg-white dark:hover:bg-zinc-900/20 rounded-[32px] cursor-pointer transition-all flex flex-col lg:flex-row gap-8 text-left"
          >
            <div className="aspect-[16/10] lg:w-[48%] bg-zinc-100 dark:bg-zinc-900 rounded-2xl overflow-hidden relative shrink-0">
              <img src={trendingBlog.featuredImage} alt={trendingBlog.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
              <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase text-[#16c47f] bg-zinc-950/80 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10">
                <TrendingUp size={10} />
                Trending Block
              </div>
            </div>

            <div className="flex flex-col justify-between py-2 flex-1 gap-4">
              <div className="flex flex-col gap-3">
                <span className="text-[#16c47f] font-mono text-[10px] font-bold uppercase tracking-wider block">
                  {trendingBlog.category} · {trendingBlog.readTime} MIN READ
                </span>
                <h3 className="font-sans font-black text-xl sm:text-3xl text-zinc-900 dark:text-white leading-tight tracking-tight">
                  {trendingBlog.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal">
                  {trendingBlog.excerpt}
                </p>
              </div>

              {/* Author and stats block */}
              <div className="flex flex-wrap items-center justify-between border-t border-zinc-150 dark:border-zinc-900/60 pt-5 gap-3">
                <div className="flex items-center gap-3">
                  <img src={trendingBlog.authorAvatar} alt={trendingBlog.authorName} className="h-9 w-9 rounded-full object-cover" />
                  <div>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white block">{trendingBlog.authorName}</span>
                    <span className="text-[10px] text-zinc-400 block -mt-0.5 uppercase tracking-wide">Staff Author</span>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 text-zinc-400 text-xs font-mono select-none">
                  <span className="flex items-center gap-1"><Eye size={14} />{trendingBlog.viewsCount}</span>
                  <span className="flex items-center gap-1"><Heart size={14} />{trendingBlog.likesCount}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters and Search Bar Container */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-16 pb-4 border-b border-zinc-150 dark:border-zinc-900 text-left">
          {/* Categories list */}
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                  activeCategory === cat
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input bar */}
          <div className="relative w-full sm:w-64 shrink-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search layout blueprints..."
              className="w-full bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white pl-9 pr-3 py-2 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs focus:outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
            />
          </div>
        </div>

        {/* Grid matching selected filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-12 text-left">
          {filteredBlogs.length > 0 ? (
            filteredBlogs.map((blog) => (
              <div
                key={blog.id}
                onClick={() => handleReadBlog(blog)}
                className="group cursor-pointer bg-zinc-50/20 hover:bg-white dark:bg-zinc-900/10 dark:hover:dark:bg-zinc-900/20 border border-zinc-150 dark:border-zinc-900 hover:border-[#16c47f] rounded-3xl overflow-hidden transition-all shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden relative bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-900">
                    <img src={blog.featuredImage} alt={blog.title} className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-300" referrerPolicy="no-referrer" />
                    <span className="absolute top-4 left-4 text-[9px] font-mono font-bold tracking-wider text-white bg-zinc-950/80 backdrop-blur-md px-2 py-1 rounded-full uppercase">
                      {blog.category}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-1 text-[#16c47f] font-mono text-[9px] font-bold uppercase select-none">
                      <Clock size={10} />
                      {blog.readTime} MIN READ
                    </div>
                    <h3 className="font-sans font-extrabold text-sm sm:text-base text-zinc-900 dark:text-white tracking-tight mt-2 line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed font-normal mt-2 line-clamp-2">
                      {blog.excerpt}
                    </p>
                  </div>
                </div>

                {/* Bottom metadata */}
                <div className="p-5 border-t border-zinc-100 dark:border-zinc-900 pr-4 pl-4 flex items-center justify-between text-zinc-400 font-mono text-[10px]">
                  <span className="font-sans font-bold text-zinc-800 dark:text-zinc-200">
                    By {blog.authorName.split(' ')[0]}
                  </span>
                  <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-0.5"><Eye size={11} />{blog.viewsCount}</span>
                    <button
                      onClick={(e) => handleLike(blog.id, blog.likesCount, e)}
                      className="flex items-center gap-0.5 hover:text-[#16c47f] focus:outline-none cursor-pointer"
                    >
                      <Heart size={11} />{blog.likesCount}
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-zinc-500 col-span-3 text-center py-10">
              No blogs found matching "{searchQuery}" or category.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
export {};
