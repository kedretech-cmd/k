import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, dbSim, getLocalData, saveLocalData } from '../lib/supabase';
import { BlogPost, PortfolioProject, Inquiry, Subscriber } from '../types';
import {
  Lock,
  LogOut,
  Mail,
  Folder,
  BookOpen,
  Users,
  PlusCircle,
  Trash2,
  CheckCircle,
  Clock,
  ExternalLink,
  Loader,
  TrendingUp,
  Award,
  AlertCircle,
  Edit,
  X,
  Save,
  Eye,
  Calendar,
  DollarSign,
  Phone,
  ShoppingBag,
  Heart,
  MessageSquare,
  User,
  ChevronRight,
  UserCheck,
  HardDrive
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import GmailInbox from './GmailInbox';
import GoogleDrive from './GoogleDrive';
import ImageGallerySelector from '../components/ImageGallerySelector';

interface AdminDashboardProps {
  onRefreshData: () => void;
  onPageChange?: (pageId: string) => void;
  setSelectedBlog?: (blog: BlogPost) => void;
  allBlogs?: BlogPost[];
}

export default function AdminDashboard({
  onRefreshData,
  onPageChange,
  setSelectedBlog,
  allBlogs
}: AdminDashboardProps) {
  const [user, setUser] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Authentication inputs & tabs ('signin' | 'signup')
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [signupName, setSignupName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [verificationSentEmail, setVerificationSentEmail] = useState<string | null>(null);
  const [simulatedRegisteredUser, setSimulatedRegisteredUser] = useState<any | null>(null);

  // Standard User active states
  const [userActiveTab, setUserActiveTab] = useState<'profile' | 'orders' | 'likes' | 'comments' | 'drive'>('orders');
  const [allOrders, setAllOrders] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allLikes, setAllLikes] = useState<any[]>([]);
  const [allComments, setAllComments] = useState<any[]>([]);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [myLikes, setMyLikes] = useState<any[]>([]);
  const [myComments, setMyComments] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);

  // Quote / Order Builder States
  const [orderServiceName, setOrderServiceName] = useState('High-Conversion SaaS Landing Page');
  const [orderDescription, setOrderDescription] = useState('');
  const [orderPrice, setOrderPrice] = useState(1200);
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);

  // Admin section tabs: 'inquiries' | 'blogs' | 'projects' | 'subscribers' | 'gmail' | 'orders' | 'users' | 'drive'
  const [activeTab, setActiveTab] = useState<'inquiries' | 'blogs' | 'projects' | 'subscribers' | 'gmail' | 'orders' | 'users' | 'drive'>('inquiries');

  // Database lists
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [listLoading, setListLoading] = useState(false);

  // Form states: New Blog
  const [newBlogTitle, setNewBlogTitle] = useState('');
  const [newBlogCategory, setNewBlogCategory] = useState('Web Development');
  const [newBlogReadTime, setNewBlogReadTime] = useState(5);
  const [newBlogExcerpt, setNewBlogExcerpt] = useState('');
  const [newBlogContent, setNewBlogContent] = useState('');
  const [newBlogImage, setNewBlogImage] = useState('https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=500&q=80');

  // Form states: New Project
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjCategory, setNewProjCategory] = useState('Website Development');
  const [newProjDescription, setNewProjDescription] = useState('');
  const [newProjClient, setNewProjClient] = useState('');
  const [newProjFeedback, setNewProjFeedback] = useState('');
  const [newProjImage, setNewProjImage] = useState('https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=500&q=80');
  const [newProjDemoUrl, setNewProjDemoUrl] = useState('#');

  // Custom inline deletion tracking state
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // State monitoring
  const [actionSuccess, setActionSuccess] = useState('');

  // Alert system (can display both Success and Error)
  interface AlertToast {
    message: string;
    type: 'success' | 'error';
  }
  const [alertToast, setAlertToast] = useState<AlertToast | null>(null);

  const triggerAlert = (message: string, type: 'success' | 'error' = 'success') => {
    setAlertToast({ message, type });
    setTimeout(() => {
      setAlertToast(null);
    }, 5500);
  };



  // Edit mode states
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);

  // Edit functions
  const handleStartEditBlog = (b: BlogPost) => {
    setEditingBlog(b);
    setNewBlogTitle(b.title);
    setNewBlogCategory(b.category);
    setNewBlogReadTime(b.readTime);
    setNewBlogExcerpt(b.excerpt);
    setNewBlogContent(b.content);
    setNewBlogImage(b.featuredImage);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleCancelEditBlog = () => {
    setEditingBlog(null);
    setNewBlogTitle('');
    setNewBlogCategory('Web Development');
    setNewBlogReadTime(5);
    setNewBlogExcerpt('');
    setNewBlogContent('');
    setNewBlogImage('https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=500&q=80');
  };

  const handleStartEditProject = (p: PortfolioProject) => {
    setEditingProject(p);
    setNewProjTitle(p.title);
    setNewProjCategory(p.category);
    setNewProjDescription(p.description);
    setNewProjClient(p.clientName);
    setNewProjFeedback(p.clientFeedback);
    setNewProjImage(p.featuredImage);
    setNewProjDemoUrl(p.demoUrl);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleCancelEditProject = () => {
    setEditingProject(null);
    setNewProjTitle('');
    setNewProjCategory('Website Development');
    setNewProjDescription('');
    setNewProjClient('');
    setNewProjFeedback('');
    setNewProjImage('https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=500&q=80');
    setNewProjDemoUrl('#');
  };

  // Track auth state
  useEffect(() => {
    if (!isSupabaseConfigured) {
      const cached = localStorage.getItem('supabase_simulated_user');
      setUser(cached ? JSON.parse(cached) : null);
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch lists based on role once user has logged in
  useEffect(() => {
    if (user) {
      const emailLower = (user.email || '').toLowerCase();
      const isAdminEmail = emailLower === 'kedretech@gmail.com' || emailLower.includes('kedretech') || emailLower.startsWith('admin');
      const isAdminUid = user.id === '9373e2b6-cc7e-4a77-a60e-917344411678' || user.uid === '9373e2b6-cc7e-4a77-a60e-917344411678';
      const isSystemAdmin = isAdminEmail || isAdminUid;

      if (isSystemAdmin) {
        fetchAdminAndStatsData();
      } else {
        fetchUserData();
      }
    }
  }, [user]);

  const fetchAdminAndStatsData = async () => {
    setListLoading(true);
    try {
      await fetchAdminData();

      // Load all system orders
      const ords = await dbSim.get('orders', []);
      setAllOrders(ords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // Load all client users directory
      const usrs = await dbSim.get('users', []);
      setAllUsers(usrs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // Load all system likes for profile stats calculation
      const likesList = await dbSim.get('likes', []);
      setAllLikes(likesList);

      // Load all system comments for profile stats calculation
      const commentsList = await dbSim.get('comments', []);
      setAllComments(commentsList);

    } catch (e: any) {
      console.warn("Extended admin metadata loading restricted:", e.message);
    } finally {
      setListLoading(false);
    }
  };

  const fetchUserData = async () => {
    if (!user) return;
    const currUser = user;
    const uid = currUser.id || currUser.uid;
    setListLoading(true);
    try {
      // 1. Fetch/Sync client profile document in 'users' table
      const usersList = await dbSim.get('users', []);
      let pData = usersList.find(u => u.id === uid);

      if (!pData) {
        const initialProfile = {
          id: uid,
          email: currUser.email || '',
          displayName: currUser.user_metadata?.display_name || currUser.displayName || currUser.email?.split('@')[0] || 'Member',
          role: 'user',
          createdAt: new Date().toISOString()
        };
        await dbSim.insert('users', initialProfile);
        pData = initialProfile;
      }
      setUserProfile(pData);

      // 2. Load my personal tracked website orders (filtered by userId)
      const allOrdersList = await dbSim.get('orders', []);
      const ords = allOrdersList.filter(o => o.userId === uid);
      setMyOrders(ords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // 3. Load my favorites / liked bulletin posts
      const allLikesList = await dbSim.get('likes', []);
      const lks = allLikesList.filter(l => l.userId === uid);
      setMyLikes(lks);

      // 4. Load my comments
      const allCommentsList = await dbSim.get('comments', []);
      const cmts = allCommentsList.filter(c => c.userId === uid);
      setMyComments(cmts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

    } catch (e: any) {
      console.warn("User data sync connection output:", e.message);
    } finally {
      setListLoading(false);
    }
  };

  const fetchAdminData = async () => {
    setListLoading(true);
    try {
      // 1. Inquiries
      const inqs = await dbSim.get('inquiries', []);
      setInquiries(inqs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // 2. Blogs
      const blgs = await dbSim.get('blogs', allBlogs || []);
      setBlogs(blgs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // 3. Projects
      const projs = await dbSim.get('projects', []);
      setProjects(projs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // 4. Subscribers
      const subs = await dbSim.get('subscribers', []);
      setSubscribers(subs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (e) {
      console.error("Inquiry/admin data sync failure:", e);
    } finally {
      setListLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const emailLower = email.trim().toLowerCase();
      if (!isSupabaseConfigured) {
        // Fetch all users to see if email is already taken
        const usersList = await dbSim.get('users', []);
        const alreadyExists = usersList.some(u => u.email.toLowerCase() === emailLower);
        if (alreadyExists) {
          throw new Error("An account with this email address has already been registered in the simulation db.");
        }

        const isAdminEmail = emailLower === 'kedretech@gmail.com' || emailLower.startsWith('admin') || emailLower.includes('kedretech');
        const simulatedUserId = isAdminEmail ? '9373e2b6-cc7e-4a77-a60e-917344411678' : 'usr_' + Math.floor(Math.random() * 899999 + 100000);
        
        const simulatedUser = {
          id: simulatedUserId,
          email: emailLower,
          user_metadata: { display_name: signupName.trim() || (isAdminEmail ? 'Admin Builder' : 'Client Member') },
          role: 'authenticated'
        };
        
        // Add profile row
        await dbSim.insert('users', {
          id: simulatedUser.id,
          email: simulatedUser.email,
          displayName: signupName.trim() || (isAdminEmail ? 'Admin Builder' : 'Client Member'),
          role: isAdminEmail ? 'admin' : 'user',
          banned: false,
          createdAt: new Date().toISOString()
        });

        setSimulatedRegisteredUser(simulatedUser);
        setVerificationSentEmail(emailLower);
        triggerAlert("Simulated verification link triggered successfully!", "success");
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: signupName.trim() || 'Member'
          }
        }
      });

      if (error) throw error;
      const registeredUser = data.user;

      if (registeredUser) {
        // Automatically register profile doc in table 'users'
        await dbSim.insert('users', {
          id: registeredUser.id,
          email: registeredUser.email || '',
          displayName: signupName.trim() || registeredUser.user_metadata?.display_name || registeredUser.email?.split('@')[0] || 'Member',
          role: 'user',
          createdAt: new Date().toISOString()
        });
      }

      setVerificationSentEmail(email.trim());
      triggerAlert("Verification email dispatched. Please verify to sign in.", "success");
    } catch (err: any) {
      console.warn("Registration failure:", err);
      setLoginError(err.message || 'Creation failed. Verify credentials schema.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      const emailLower = email.trim().toLowerCase();
      if (!isSupabaseConfigured) {
        const usersList = await dbSim.get('users', []);
        const existing = usersList.find(u => u.email.toLowerCase() === emailLower);

        if (existing) {
          if (existing.banned) {
            throw new Error("This profile is currently suspended/banned by the developer administrator.");
          }
          
          const simulatedUser = {
            id: existing.id,
            email: existing.email,
            user_metadata: { display_name: existing.displayName },
            role: 'authenticated'
          };
          
          localStorage.setItem('supabase_simulated_user', JSON.stringify(simulatedUser));
          setUser(simulatedUser);
          triggerAlert("Logged in successfully!", "success");
          return;
        } else {
          // Auto create user if they didn't register yet (fallback for testing ease)
          const isAdminEmail = emailLower === 'kedretech@gmail.com' || emailLower.startsWith('admin') || emailLower.includes('kedretech');
          const simulatedUserId = isAdminEmail ? '9373e2b6-cc7e-4a77-a60e-917344411678' : 'usr_' + Math.floor(Math.random() * 899999 + 100000);
          
          const simulatedUser = {
            id: simulatedUserId,
            email: emailLower,
            user_metadata: { display_name: isAdminEmail ? 'Admin Builder' : 'Client Member' },
            role: 'authenticated'
          };

          await dbSim.insert('users', {
            id: simulatedUser.id,
            email: simulatedUser.email,
            displayName: isAdminEmail ? 'Admin Builder' : 'Client Member',
            role: isAdminEmail ? 'admin' : 'user',
            banned: false,
            createdAt: new Date().toISOString()
          });

          localStorage.setItem('supabase_simulated_user', JSON.stringify(simulatedUser));
          setUser(simulatedUser);
          triggerAlert("Auto-generated new simulated profile and logged in!", "success");
          return;
        }
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;

    } catch (err: any) {
      console.warn("Auth failure:", err);
      setLoginError(err.message || 'Access denied. Please check your credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoginError('');
    setLoginLoading(true);
    try {
      if (!isSupabaseConfigured) {
        const simulatedUser = {
          id: '9373e2b6-cc7e-4a77-a60e-917344411678',
          email: 'kedretech@gmail.com',
          user_metadata: { display_name: 'KedreTech Admin' },
          role: 'authenticated'
        };
        localStorage.setItem('supabase_simulated_user', JSON.stringify(simulatedUser));
        setUser(simulatedUser);
        return;
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google'
      });
      if (error) throw error;
    } catch (err: any) {
      console.warn("Google Auth failure:", err);
      setLoginError(err.message || 'Google authentication connection aborted.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem('supabase_simulated_user');
      setUser(null);
      return;
    }
    await supabase.auth.signOut();
  };

  const triggerSuccessMessage = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => {
      setActionSuccess('');
    }, 4500);
  };

  // 1. Toggle inquiry contacted status
  const handleToggleInquiryStatus = async (id: string, currentStatus: 'new' | 'contacted') => {
    try {
      const nextStatus = currentStatus === 'new' ? 'contacted' : 'new';
      await dbSim.update('inquiries', id, {
        status: nextStatus
      });
      triggerAlert("Logged inquiry status change successfully!", "success");
      
      // Update selected inquiry state if currently showing
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry(prev => prev ? { ...prev, status: nextStatus } : null);
      }
      
      fetchAdminData();
      onRefreshData();
    } catch (e: any) {
      console.error("Failed to toggle status:", e);
    }
  };

  // 2. Delete operations with custom notification alert
  const handleDeleteItem = async (collectionName: string, id: string) => {
    if (deleteConfirmId !== id) {
      setDeleteConfirmId(id);
      return;
    }

    try {
      await dbSim.delete(collectionName, id);
      triggerAlert(`Entry removed from ${collectionName} collection successfully.`, "success");
      setDeleteConfirmId(null);
      
      // Clear selected inquiry if it has been deleted
      if (collectionName === 'inquiries' && selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry(null);
      }
      
      fetchAdminData();
      onRefreshData();
    } catch (e: any) {
      console.error("Failed to delete item:", e);
    }
  };

  // 3. Add Blog Article with correct Slug & commentsCount payload
  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlogTitle || !newBlogExcerpt || !newBlogContent) return;

    try {
      const generatedSlug = newBlogTitle
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

      await dbSim.insert('blogs', {
        id: crypto.randomUUID(),
        title: newBlogTitle,
        slug: generatedSlug,
        category: newBlogCategory,
        readTime: newBlogReadTime,
        excerpt: newBlogExcerpt,
        content: newBlogContent,
        featuredImage: newBlogImage,
        createdAt: new Date().toISOString(),
        authorName: "Kedre Tech",
        authorAvatar: "https://images.unsplash.com/photo-1544026894-40c9d57a83ef?auto=format&fit=crop&w=150&q=80",
        viewsCount: 0,
        likesCount: 0,
        commentsCount: 0,
        trending: false
      });

      triggerAlert("Blog article published live successfully!", "success");
      // Reset
      setNewBlogTitle('');
      setNewBlogExcerpt('');
      setNewBlogContent('');
      
      fetchAdminData();
      onRefreshData();
    } catch (err: any) {
      console.error("Failed to make blog", err);
    }
  };

  // 4. Update Blog Article (Edit functionality)
  const handleUpdateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;
    if (!newBlogTitle || !newBlogExcerpt || !newBlogContent) return;

    try {
      const generatedSlug = newBlogTitle
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

      await dbSim.update('blogs', editingBlog.id, {
        title: newBlogTitle,
        slug: generatedSlug,
        category: newBlogCategory,
        readTime: newBlogReadTime,
        excerpt: newBlogExcerpt,
        content: newBlogContent,
        featuredImage: newBlogImage,
        createdAt: editingBlog.createdAt,
        updatedAt: new Date().toISOString(),
        authorName: editingBlog.authorName || "Kedre Tech",
        authorAvatar: editingBlog.authorAvatar || "https://images.unsplash.com/photo-1544026894-40c9d57a83ef?auto=format&fit=crop&w=150&q=80",
        viewsCount: editingBlog.viewsCount || 0,
        likesCount: editingBlog.likesCount || 0,
        commentsCount: editingBlog.commentsCount || 0,
        trending: editingBlog.trending || false
      });

      triggerAlert("Blog article updated live successfully!", "success");
      handleCancelEditBlog();
      fetchAdminData();
      onRefreshData();
    } catch (err: any) {
      console.error("Failed to update blog", err);
    }
  };

  // 5. Add Portfolio Project
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjTitle || !newProjDescription || !newProjClient) return;

    try {
      await dbSim.insert('projects', {
        id: crypto.randomUUID(),
        title: newProjTitle,
        category: newProjCategory,
        description: newProjDescription,
        clientName: newProjClient,
        clientFeedback: newProjFeedback,
        featuredImage: newProjImage,
        screenshots: [newProjImage],
        demoUrl: newProjDemoUrl || "#",
        createdAt: new Date().toISOString()
      });

      triggerAlert("Showcase project published live successfully!", "success");
      setNewProjTitle('');
      setNewProjDescription('');
      setNewProjClient('');
      setNewProjFeedback('');

      fetchAdminData();
      onRefreshData();
    } catch (err: any) {
      console.error("Failed to create project", err);
    }
  };

  // 6. Update Portfolio Project (Edit functionality)
  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (!newProjTitle || !newProjDescription || !newProjClient) return;

    try {
      await dbSim.update('projects', editingProject.id, {
        title: newProjTitle,
        category: newProjCategory,
        description: newProjDescription,
        clientName: newProjClient,
        clientFeedback: newProjFeedback,
        featuredImage: newProjImage,
        screenshots: [newProjImage],
        demoUrl: newProjDemoUrl || "#",
        createdAt: editingProject.createdAt
      });

      triggerAlert("Showcase project updated live successfully!", "success");
      handleCancelEditProject();
      fetchAdminData();
      onRefreshData();
    } catch (err: any) {
      console.error("Failed to update project:", err);
    }
  };

  if (authLoading) {
    return (
      <div className="pt-40 pb-20 text-center flex items-center justify-center gap-2">
        <Loader size={20} className="animate-spin text-[#16c47f]" />
        <span className="text-zinc-500 font-mono text-xs">Authenticating Workspace...</span>
      </div>
    );
  }

  // LOGIN SCREEN
  if (!user) {
    return (
      <div id="admin-login-layout" className="pt-28 pb-20 bg-white dark:bg-zinc-950 min-h-[80vh] flex items-center justify-center transition-colors">
        <div className="max-w-md w-[92vw] bg-zinc-50/50 dark:bg-zinc-900/15 border border-zinc-200 dark:border-zinc-900 rounded-3xl p-6 sm:p-8 text-left shadow-xl relative overflow-hidden">
          
          <div className="absolute top-0 right-0 h-40 w-40 bg-[#16c47f]/10 rounded-full blur-2xl pointer-events-none" />

          {/* Icon */}
          <div className="h-11 w-11 bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 rounded-2xl flex items-center justify-center border border-[#16c47f]/30 mb-6">
            <Lock size={20} />
          </div>

          <h2 className="font-sans font-black text-xl sm:text-2xl text-zinc-900 dark:text-white tracking-tight">
            Client & Staff Portal
          </h2>
          <p className="text-xs text-zinc-500 max-w-sm mt-1 mb-6 leading-relaxed">
            Create an account to trace custom development orders, recommend tech bulletins, contribute active reviews, or sign in as staff.
          </p>

          {/* Tab switches */}
          <div className="flex border-b border-zinc-200 dark:border-zinc-800 mb-6 font-semibold">
            <button
              type="button"
              onClick={() => { setAuthMode('signin'); setLoginError(''); }}
              className={`flex-grow pb-2.5 text-center text-xs uppercase tracking-wider transition-all cursor-pointer ${
                authMode === 'signin'
                  ? 'border-b-2 border-[#16c47f] text-[#16c47f] font-black'
                  : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('signup'); setLoginError(''); }}
              className={`flex-grow pb-2.5 text-center text-xs uppercase tracking-wider transition-all cursor-pointer ${
                authMode === 'signup'
                  ? 'border-b-2 border-[#16c47f] text-[#16c47f] font-black'
                  : 'text-zinc-400 hover:text-zinc-650'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={authMode === 'signin' ? handleLogin : handleSignUp} className="flex flex-col gap-4">
            {authMode === 'signup' && (
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  required
                  placeholder="Jane Doe"
                  className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
                />
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="yourname@gmail.com"
                className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                Password *
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••••••"
                className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
              />
            </div>

            {loginError && (
              <p className="text-rose-500 font-semibold text-xs leading-relaxed max-w-sm">
                ❌ {loginError}
              </p>
            )}

            <button
              id="submit-login-btn"
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 bg-[#16c47f] hover:bg-[#14b071] text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center text-xs cursor-pointer mt-2.5"
            >
              {loginLoading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                authMode === 'signin' ? "Authorize Account Session" : "Create My Customer Account"
              )}
            </button>
          </form>

          <div className="relative my-4 flex items-center justify-center">
            <span className="absolute bg-[#fdfdfd] dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-2.5 text-[9px] uppercase font-bold text-zinc-400">OR</span>
            <div className="w-full border-t border-zinc-200 dark:border-zinc-850" />
          </div>

          <button
            id="google-login-btn"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loginLoading}
            className="w-full py-3.5 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-900 font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
              <path fillRule="evenodd" clipRule="evenodd" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.08H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.92l3.66-2.82z" fill="#FBBC05"/>
              <path fillRule="evenodd" clipRule="evenodd" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.08l3.66 2.82c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Sign In with Google SSO
          </button>

          {/* Quick instructions panel */}
          <div className="mt-8 border-t border-zinc-200 dark:border-zinc-850 pt-5 flex items-center gap-2 text-[10px] text-zinc-400 uppercase tracking-wider font-mono">
            <CheckCircle size={12} className="text-[#16c47f]" />
            <span>Secure Client Session Engine</span>
          </div>
        </div>
      </div>
    );
  }

  const emailLower = (user.email || '').toLowerCase();
  const isAdminEmail = emailLower === 'kedretech@gmail.com' || emailLower.includes('kedretech') || emailLower.startsWith('admin');
  const isAdminUid = user.id === '9373e2b6-cc7e-4a77-a60e-917344411678' || user.uid === '9373e2b6-cc7e-4a77-a60e-917344411678';
  const isAdmin = isAdminEmail || isAdminUid;

  // CUSTOMER DASHBOARD (For standard authenticated users)
  if (!isAdmin) {
    if (userProfile?.banned) {
      return (
        <div id="customer-dashboard-banned" className="pt-28 pb-20 bg-white dark:bg-zinc-950 min-h-[90vh] flex items-center justify-center transition-colors duration-300">
          <div className="max-w-md w-full mx-auto px-6 text-center">
            <div className="h-16 w-16 bg-rose-500/10 text-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <AlertCircle size={32} />
            </div>
            <h1 className="font-sans font-black text-2xl text-zinc-900 dark:text-white tracking-tight">
              Customer Account Suspended
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-3 leading-relaxed">
              Your KedreTech client profile has been suspended by the developer administrator. 
              As a result, your access to request projects, track ongoing blueprints, like articles, and submit comments has been revoked.
            </p>
            <div className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 p-4 rounded-xl text-xs font-mono text-zinc-550 dark:text-zinc-405 mt-6 select-all text-left">
              <span className="text-[10px] text-zinc-400 dark:text-zinc-550 block mb-1 font-bold">SUSPENSION METADATA:</span>
              - User ID: {userProfile.id}
              <br />- Account Email: {userProfile.email}
              <br />- Status Code: REJECTED_SUSPENDED
            </div>
            <div className="flex flex-col gap-3 mt-8">
              <button
                onClick={() => onPageChange && onPageChange('contact')}
                className="w-full py-3 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 hover:bg-zinc-800"
              >
                Contact Support / Appeal
              </button>
              <button
                onClick={handleLogout}
                className="w-full py-3 border border-zinc-200 dark:border-zinc-800 font-extrabold text-xs rounded-xl text-zinc-650 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900/40 transition-all cursor-pointer"
              >
                Logout of Session
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div id="customer-dashboard-layout" className="pt-28 pb-20 bg-white dark:bg-zinc-950 min-h-[90vh] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          
          {/* Welcome User Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-150 dark:border-zinc-900 pb-8 text-left">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#16c47f] uppercase">
                <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
                Customer Account Portal
              </div>
              <h1 className="font-sans font-black text-3xl text-zinc-900 dark:text-white mt-1.5 tracking-tight">
                Welcome, {userProfile?.displayName || user.displayName || user.email?.split('@')[0]}
              </h1>
              <p className="text-xs text-zinc-500 mt-1">
                Order custom sites, track your projects, and look over recommended articles or feedback.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 mt-2 md:mt-0">
              <span className="font-mono text-[10px] bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-850">
                Logged as: <strong className="font-semibold text-zinc-900 dark:text-white">{user.email}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-rose-50 text-rose-500 border border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/50 hover:bg-rose-100 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <LogOut size={13} />
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mt-10">
            {/* Left Rail Nav */}
            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => setUserActiveTab('orders')}
                className={`w-full px-4 py-3.5 rounded-2xl font-bold text-xs text-left transition-all flex items-center gap-3 cursor-pointer border ${
                  userActiveTab === 'orders'
                    ? 'bg-[#16c47f]/10 border-[#16c47f]/40 text-[#16c47f]'
                    : 'bg-zinc-50/50 hover:bg-zinc-100/50 border-zinc-200/50 dark:bg-zinc-900/20 dark:hover:bg-zinc-900/40 dark:border-zinc-900/50 text-zinc-650 dark:text-zinc-400'
                }`}
              >
                <ShoppingBag size={15} />
                <span>My Service Orders & Tracking</span>
                <span className="ml-auto bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 px-2 py-0.5 rounded-full text-[10px] font-black">
                  {myOrders.length}
                </span>
              </button>

              <button
                onClick={() => setUserActiveTab('likes')}
                className={`w-full px-4 py-3.5 rounded-2xl font-bold text-xs text-left transition-all flex items-center gap-3 cursor-pointer border ${
                  userActiveTab === 'likes'
                    ? 'bg-[#16c47f]/10 border-[#16c47f]/40 text-[#16c47f]'
                    : 'bg-zinc-50/50 hover:bg-zinc-100/50 border-zinc-200/50 dark:bg-zinc-900/20 dark:hover:bg-zinc-900/40 dark:border-zinc-900/50 text-zinc-650 dark:text-zinc-400'
                }`}
              >
                <Heart size={15} />
                <span>My Recommended Articles</span>
                <span className="ml-auto bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 px-2 py-0.5 rounded-full text-[10px] font-black">
                  {myLikes.length}
                </span>
              </button>

              <button
                onClick={() => setUserActiveTab('comments')}
                className={`w-full px-4 py-3.5 rounded-2xl font-bold text-xs text-left transition-all flex items-center gap-3 cursor-pointer border ${
                  userActiveTab === 'comments'
                    ? 'bg-[#16c47f]/10 border-[#16c47f]/40 text-[#16c47f]'
                    : 'bg-zinc-50/50 hover:bg-zinc-100/50 border-zinc-200/50 dark:bg-zinc-900/20 dark:hover:bg-zinc-900/40 dark:border-zinc-900/50 text-zinc-650 dark:text-zinc-400'
                }`}
              >
                <MessageSquare size={15} />
                <span>My Active Comments</span>
                <span className="ml-auto bg-zinc-200/60 dark:bg-zinc-800 text-zinc-650 px-2 py-0.5 rounded-full text-[10px] font-black">
                  {myComments.length}
                </span>
              </button>

              <button
                onClick={() => setUserActiveTab('profile')}
                className={`w-full px-4 py-3.5 rounded-2xl font-bold text-xs text-left transition-all flex items-center gap-3 cursor-pointer border ${
                  userActiveTab === 'profile'
                    ? 'bg-[#16c47f]/10 border-[#16c47f]/40 text-[#16c47f]'
                    : 'bg-zinc-50/50 hover:bg-zinc-100/50 border-zinc-200/50 dark:bg-zinc-900/20 dark:hover:bg-zinc-900/40 dark:border-zinc-900/50 text-zinc-650 dark:text-zinc-400'
                }`}
              >
                <User size={15} />
                <span>Account Profile Settings</span>
              </button>

              <button
                onClick={() => setUserActiveTab('drive')}
                className={`w-full px-4 py-3.5 rounded-2xl font-bold text-xs text-left transition-all flex items-center gap-3 cursor-pointer border ${
                  userActiveTab === 'drive'
                    ? 'bg-[#16c47f]/10 border-[#16c47f]/40 text-[#16c47f]'
                    : 'bg-zinc-50/50 hover:bg-zinc-100/50 border-zinc-200/50 dark:bg-zinc-900/20 dark:hover:bg-zinc-900/40 dark:border-zinc-900/50 text-zinc-650 dark:text-zinc-400'
                }`}
              >
                <HardDrive size={15} />
                <span>My Project Drive Files</span>
              </button>
            </div>

            {/* Right Main Panel Content */}
            <div className="lg:col-span-3 text-left">
              {userActiveTab === 'orders' && (
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-50 dark:bg-zinc-900/20 border border-zinc-200/50 dark:border-zinc-900/50 rounded-3xl p-6">
                    <div>
                      <h3 className="font-sans font-black text-lg text-zinc-900 dark:text-white">Order Professional Web Development</h3>
                      <p className="text-xs text-zinc-500 mt-1">Get custom enterprise-grade UI designs, high performance layouts, and custom database integrations.</p>
                    </div>
                    <button
                      onClick={() => {
                        setOrderServiceName('High-Conversion SaaS Landing Page');
                        setOrderPrice(1200);
                        setOrderDescription('');
                        setShowOrderModal(true);
                      }}
                      className="px-5 py-3 bg-[#16c47f] hover:bg-[#14b071] text-white font-extrabold text-xs rounded-2xl shadow-md transition-all shrink-0 cursor-pointer flex items-center gap-1.5"
                    >
                      <PlusCircle size={14} />
                      Order New Web Build
                    </button>
                  </div>

                  <div>
                    <h4 className="font-sans font-black text-sm text-zinc-950 dark:text-white uppercase tracking-wider mb-4 font-mono">
                      Orders Pipeline ({myOrders.length})
                    </h4>

                    {listLoading ? (
                      <div className="py-20 text-center text-zinc-500">
                        <Loader className="animate-spin inline-block mr-2" size={16} /> Retrieving billing ledger...
                      </div>
                    ) : myOrders.length === 0 ? (
                      <div className="border border-zinc-150 dark:border-zinc-900 rounded-3xl p-10 text-center text-zinc-500 w-full">
                        <ShoppingBag size={36} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-3" />
                        <p className="text-sm font-semibold text-zinc-900 dark:text-white">No Web Orders Placed Yet</p>
                        <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">Configure a professional website snapshot or custom portal and our senior architects will build it.</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        {myOrders.map((ord) => {
                          const statusColors = {
                            pending: 'bg-amber-105 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/50',
                            processing: 'bg-blue-105 text-blue-800 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/50',
                            shipped: 'bg-emerald-105 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50',
                            completed: 'bg-emerald-105 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50',
                            cancelled: 'bg-zinc-100 text-zinc-850 border-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:border-zinc-800'
                          };

                          const steps = ['pending', 'processing', 'completed'];
                          const currentStepIdx = steps.indexOf(ord.status === 'cancelled' ? 'cancelled' : ord.status === 'shipped' ? 'completed' : ord.status);

                          return (
                            <div key={ord.id} className="border border-zinc-200/60 dark:border-zinc-900 rounded-3xl p-6 bg-white dark:bg-zinc-950 hover:shadow-lg transition-all">
                              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                                <div>
                                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">{ord.id}</span>
                                  <h5 className="font-sans font-black text-zinc-900 dark:text-white text-base mt-0.5">{ord.serviceName}</h5>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-sm font-black font-mono text-[#16c47f]">${ord.price}</span>
                                  <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase border ${statusColors[ord.status as keyof typeof statusColors] || ''}`}>
                                    {ord.status}
                                  </span>
                                </div>
                              </div>

                              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mb-6 whitespace-pre-line bg-zinc-50 dark:bg-zinc-900/40 p-3.5 rounded-xl border border-zinc-150/40 dark:border-zinc-900/30">
                                {ord.description}
                              </p>

                              {/* Progress Tracker Stepper */}
                              {ord.status !== 'cancelled' && (
                                <div className="relative pt-3 pb-2 select-none">
                                  <div className="absolute top-[23px] left-3.5 right-3.5 h-0.5 bg-zinc-200 dark:bg-zinc-800 -z-0" />
                                  
                                  {/* Progress highlight line */}
                                  <div 
                                    className="absolute top-[23px] left-3.5 h-0.5 bg-emerald-500 transition-all duration-500 -z-0"
                                    style={{ width: `${currentStepIdx === 0 ? '0%' : currentStepIdx === 1 ? '50%' : '100%'}` }}
                                  />

                                  <div className="flex justify-between relative -z-0">
                                    <div className="flex flex-col items-center">
                                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black border-2 ${
                                        currentStepIdx >= 0 ? 'bg-emerald-500 border-emerald-500 text-white animate-pulse' : 'bg-white text-zinc-400 border-zinc-300'
                                      }`}>
                                        1
                                      </div>
                                      <span className="text-[10px] font-mono font-bold uppercase mt-1.5 text-zinc-500">Ordered</span>
                                    </div>

                                    <div className="flex flex-col items-center">
                                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black border-2 ${
                                        currentStepIdx >= 1 ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-zinc-100 text-zinc-400 border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800'
                                      }`}>
                                        2
                                      </div>
                                      <span className="text-[10px] font-mono font-bold uppercase mt-1.5 text-zinc-500">In Production</span>
                                    </div>

                                    <div className="flex flex-col items-center">
                                      <div className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-black border-2 ${
                                        currentStepIdx >= 2 ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-zinc-100 text-zinc-400 border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800'
                                      }`}>
                                        3
                                      </div>
                                      <span className="text-[10px] font-mono font-bold uppercase mt-1.5 text-zinc-500">Delivered</span>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {ord.status === 'pending' && (
                                <button
                                  onClick={async () => {
                                    if (window.confirm("Are you sure you want to cancel this service request order?")) {
                                      try {
                                        await dbSim.update('orders', ord.id, {
                                          status: 'cancelled',
                                          updatedAt: new Date().toISOString()
                                        });
                                        triggerAlert("Order cancelled successfully.", "success");
                                        fetchUserData();
                                      } catch (cancelErr: any) {
                                        console.error("Cancel order err:", cancelErr);
                                      }
                                    }
                                  }}
                                  className="mt-6 text-xs text-rose-500 hover:text-rose-600 font-bold transition-colors block cursor-pointer"
                                >
                                  Cancel Order Request
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {userActiveTab === 'likes' && (
                <div>
                  <h3 className="font-sans font-black text-xl text-zinc-950 dark:text-white tracking-tight mb-1">
                    Bookmarked Articles
                  </h3>
                  <p className="text-xs text-zinc-500 mb-6">List of daily bulletins and architectural write-ups you have recommended.</p>

                  {myLikes.length === 0 ? (
                    <div className="border border-zinc-150 dark:border-zinc-900 rounded-3xl p-12 text-center text-zinc-500 w-full">
                      <Heart size={36} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-3" />
                      <p className="text-sm font-semibold text-zinc-905 dark:text-white">No Likes Recorded Yet</p>
                      <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">Explore the tech bulletins and click the heart icon to recommend them here.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {myLikes.map((lk) => {
                        const targetBlog = allBlogs?.find(b => b.id === lk.blogId);
                        if (!targetBlog) return null;
                        return (
                          <div 
                            key={lk.id}
                            onClick={() => {
                              if (onPageChange && setSelectedBlog) {
                                setSelectedBlog(targetBlog);
                                onPageChange('single-blog');
                              }
                            }}
                            className="p-4 bg-zinc-50 hover:bg-zinc-100/50 dark:bg-zinc-900/10 dark:hover:bg-zinc-900/30 border border-zinc-150 dark:border-zinc-900 rounded-2xl cursor-pointer transition-all flex flex-col gap-3.5 text-left group"
                          >
                            <div className="aspect-video w-full rounded-xl overflow-hidden bg-zinc-200">
                              <img src={targetBlog.featuredImage} alt={targetBlog.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                            </div>
                            <div>
                              <span className="text-[9px] font-mono font-black text-[#16c47f] uppercase tracking-wider">{targetBlog.category}</span>
                              <h4 className="font-sans font-extrabold text-xs text-zinc-900 dark:text-white mt-1 group-hover:text-[#16c47f] transition-all line-clamp-1">{targetBlog.title}</h4>
                              <span className="text-[10px] text-zinc-400 mt-2 block font-mono">Liked: {new Date(lk.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {userActiveTab === 'comments' && (
                <div>
                  <h3 className="font-sans font-black text-xl text-zinc-950 dark:text-white tracking-tight mb-1">
                    My Comment Thread
                  </h3>
                  <p className="text-xs text-zinc-500 mb-6">Historic dialogues and technology reviews you contributed to across the blog network.</p>

                  {myComments.length === 0 ? (
                    <div className="border border-zinc-150 dark:border-zinc-900 rounded-3xl p-12 text-center text-zinc-500 w-full">
                      <MessageSquare size={36} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-3" />
                      <p className="text-sm font-semibold text-zinc-900 dark:text-white">No Dynamic Comments Posted</p>
                      <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">Publish constructive reviews on daily tech tutorials to populate your historic thread.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4">
                      {myComments.map((cmt) => {
                        const blogRefObj = allBlogs?.find(b => b.id === cmt.blogId);
                        return (
                          <div 
                            key={cmt.id}
                            className="bg-zinc-50/50 dark:bg-zinc-900/10 border border-zinc-150 dark:border-zinc-900 rounded-2xl p-5 hover:border-zinc-250 transition-colors text-left"
                          >
                            <div className="flex items-center justify-between gap-4 mb-2">
                              {blogRefObj ? (
                                <button
                                  onClick={() => {
                                    if (onPageChange && setSelectedBlog) {
                                      setSelectedBlog(blogRefObj);
                                      onPageChange('single-blog');
                                    }
                                  }}
                                  className="text-[10px] font-mono font-bold text-[#16c47f] uppercase text-left hover:underline cursor-pointer"
                                >
                                  Read Under: {blogRefObj.title}
                                </button>
                              ) : (
                                <span className="text-[10px] font-mono font-bold text-zinc-400 uppercase">Archived Bulletin Post</span>
                              )}
                              <span className="text-[9px] font-mono text-zinc-400">{new Date(cmt.createdAt).toLocaleDateString()}</span>
                            </div>
                            <p className="text-xs text-zinc-700 dark:text-zinc-350 leading-relaxed italic block">
                              "{cmt.content}"
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {userActiveTab === 'profile' && userProfile && (
                <div className="bg-zinc-50 dark:bg-zinc-900/10 border border-zinc-150 dark:border-zinc-900 rounded-3xl p-6 sm:p-8">
                  <h3 className="font-sans font-black text-xl text-zinc-950 dark:text-white tracking-tight mb-2">
                    Profile Dashboard Settings
                  </h3>
                  <p className="text-xs text-[#16c47f] mb-6 font-mono uppercase tracking-wider">Registered Client Role</p>
                  
                  <form 
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setListLoading(true);
                      try {
                        const uid = user.id || user.uid;
                        await dbSim.update('users', uid, {
                          displayName: userProfile.displayName
                        });
                        triggerAlert("DisplayName custom labels synchronized successfully!", "success");
                        fetchUserData();
                      } catch (profileErr: any) {
                        console.error("Profile save error:", profileErr);
                      } finally {
                        setListLoading(false);
                      }
                    }}
                    className="flex flex-col gap-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                          My User Profile ID
                        </label>
                        <input
                          type="text"
                          disabled
                          value={userProfile.id}
                          className="bg-zinc-100 dark:bg-zinc-950 text-zinc-400 select-none px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 text-xs font-mono outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-450 dark:text-zinc-400">
                          Profile Role Clearance
                        </label>
                        <input
                          type="text"
                          disabled
                          value={userProfile.role}
                          className="bg-zinc-100 dark:bg-zinc-950 text-zinc-400 select-none px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 text-xs font-mono outline-none uppercase font-bold tracking-widest text-[#16c47f]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                          Primary Email Address
                        </label>
                        <input
                          type="email"
                          disabled
                          value={userProfile.email}
                          className="bg-zinc-100 dark:bg-zinc-950 text-zinc-400 select-none px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 text-xs outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                          Your Public Display Name
                        </label>
                        <input
                          type="text"
                          value={userProfile.displayName || ''}
                          onChange={(e) => setUserProfile({ ...userProfile, displayName: e.target.value })}
                          required
                          className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-805 text-xs outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={listLoading}
                      className="px-5 py-3 bg-[#16c47f] hover:bg-[#14b071] h-10 text-white font-extrabold text-xs rounded-xl shadow-md cursor-pointer transition-all flex items-center justify-center gap-1.5 w-fit mr-auto"
                    >
                      {listLoading ? <Loader className="animate-spin" size={13} /> : <Save size={13} />}
                      Save Profile Snapshot
                    </button>
                  </form>
                </div>
              )}

              {userActiveTab === 'drive' && (
                <div className="bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-900 rounded-3xl p-6 shadow-sm">
                  <GoogleDrive />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ORDER MODAL FOR ORDER PLACEMENT */}
        <AnimatePresence>
          {showOrderModal && (
            <div className="fixed inset-0 bg-zinc-950/40 dark:bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-left shadow-2xl relative"
              >
                <button
                  onClick={() => setShowOrderModal(false)}
                  className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-600 cursor-pointer"
                >
                  <X size={18} />
                </button>

                <span className="text-[9px] font-mono font-black text-[#16c47f] uppercase tracking-wider block mb-1">Architecture Quote</span>
                <h3 className="font-sans font-black text-xl text-zinc-900 dark:text-white mb-6">
                  Select Design & Development Service
                </h3>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setOrderSubmitting(true);
                    try {
                      const newOrderId = `ORD-${Date.now().toString().slice(-6)}`;
                      const newOrder = {
                        id: newOrderId,
                        userId: user.id || user.uid,
                        userEmail: user.email || '',
                        serviceName: orderServiceName,
                        description: orderDescription.trim(),
                        price: orderPrice,
                        status: 'pending',
                        createdAt: new Date().toISOString()
                      };

                      await dbSim.insert('orders', newOrder);
                      triggerAlert(`Your customized service request ${newOrderId} has been logged!`, "success");
                      setShowOrderModal(false);
                      fetchUserData();
                    } catch (orderErr: any) {
                      console.error("Order submit error:", orderErr);
                    } finally {
                      setOrderSubmitting(false);
                    }
                  }}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                      Standard Service Package
                    </label>
                    <select
                      value={orderServiceName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOrderServiceName(val);
                        if (val === 'High-Conversion SaaS Landing Page') setOrderPrice(1200);
                        else if (val === 'Premium Multi-Page Corporate Site') setOrderPrice(2850);
                        else setOrderPrice(4900);
                      }}
                      className="bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-855 rounded-xl text-xs outline-none focus:border-[#16c47f]"
                    >
                      <option value="High-Conversion SaaS Landing Page">High-Conversion SaaS Landing Page ($1,200)</option>
                      <option value="Premium Multi-Page Corporate Site">Premium Multi-Page Corporate Site ($2,850)</option>
                      <option value="Scalable Full-Stack E-Commerce Platform">Scalable Full-Stack E-Commerce Platform ($4,900)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                      Requirement Details & Features *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={orderDescription}
                      onChange={(e) => setOrderDescription(e.target.value)}
                      placeholder="Outline your target features, user portal requirements, timeline, styling palette, and design parameters..."
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
                    />
                  </div>

                  <div className="bg-zinc-50 dark:bg-zinc-950 p-4 rounded-2xl flex items-center justify-between border border-zinc-150 dark:border-zinc-850 mt-2 select-none">
                    <span className="text-xs font-bold text-zinc-500">Quoted Investment:</span>
                    <span className="text-lg font-black font-mono text-[#16c47f]">${orderPrice} USD</span>
                  </div>

                  <button
                    type="submit"
                    disabled={orderSubmitting}
                    className="w-full h-11 bg-[#16c47f] hover:bg-[#14b071] text-white font-extrabold rounded-xl text-xs shadow-lg flex items-center justify-center gap-1.5 transition-all mt-4 cursor-pointer"
                  >
                    {orderSubmitting ? <Loader className="animate-spin" size={14} /> : <ShoppingBag size={14} />}
                    Submit Project Reservation
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ACCESS DENIED FOR NON-ADMIN USERS (NOT NEEDED - HANDLED BY ABOVE BRANCH)

  // AUTHENTICATED PANEL VIEW
  return (
    <div id="admin-panel-layout" className="pt-28 pb-20 bg-white dark:bg-zinc-950 min-h-[90vh] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Welcome dashboard header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-zinc-150 dark:border-zinc-900 pb-8 text-left">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#16c47f] uppercase">
              <Award size={14} className="animate-spin" style={{ animationDuration: '10s' }} />
              Active Administrator Session Page
            </div>
            <h1 className="font-sans font-black text-3xl sm:text-5xl text-zinc-900 dark:text-white tracking-tight mt-1">
              Kedre Back-office.
            </h1>
            <p className="text-xs text-zinc-400 mt-1 font-mono uppercase tracking-wide">
              Authenticated user: <span className="text-[#16c47f] font-sans font-bold">{user.email}</span>
            </p>
          </div>

          <button
            id="admin-logout-btn"
            onClick={handleLogout}
            className="px-5 py-2.5 border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-650 dark:text-zinc-300 hover:text-rose-500 font-bold rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shrink-0"
          >
            Logout
            <LogOut size={14} />
          </button>
        </div>

        {/* Action feedback message */}
        {actionSuccess && (
          <div className="mt-6 p-4 rounded-xl bg-emerald-100/50 dark:bg-emerald-950/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center gap-2.5 text-xs font-medium text-left">
            <CheckCircle size={16} />
            {actionSuccess}
          </div>
        )}

        {/* Dashboard Tabs */}
        <div className="flex flex-wrap items-center gap-2.5 mt-8 border-b border-zinc-150 dark:border-zinc-900 pb-3 text-left">
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'inquiries' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <Mail size={14} />
            Inquiries ({inquiries.length})
          </button>

          <button
            onClick={() => setActiveTab('blogs')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'blogs' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <BookOpen size={14} />
            Blogs / Articles ({blogs.length})
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'projects' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <Folder size={14} />
            Portfolio Projects ({projects.length})
          </button>

          <button
            onClick={() => setActiveTab('subscribers')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'subscribers' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-505 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <Users size={14} />
            Bulletin Subscribers ({subscribers.length})
          </button>

           <button
            id="admin-tab-gmail"
            onClick={() => setActiveTab('gmail')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'gmail' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <Mail size={14} className="text-red-500 dark:text-red-450" />
            Corporate Gmail Client
          </button>

          <button
            id="admin-tab-orders"
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'orders' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <ShoppingBag size={14} className="text-emerald-500" />
            Client Orders ({allOrders.length})
          </button>

          <button
            id="admin-tab-users"
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'users' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <UserCheck size={14} className="text-blue-500" />
            Client Profiles ({allUsers.length})
          </button>

          <button
            id="admin-tab-drive"
            onClick={() => setActiveTab('drive')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'drive' ? 'bg-[#16c47f] text-white shadow-md' : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900'
            }`}
          >
            <HardDrive size={14} className="text-[#16c47f]" />
            Workspace Drive Files
          </button>
        </div>

        {/* Loading state indicator */}
        {listLoading && (
          <div className="py-12 text-center text-zinc-405 flex items-center justify-center gap-2">
            <Loader size={16} className="animate-spin text-[#16c47f]" />
            <span className="text-xs font-mono">Syncing database collections...</span>
          </div>
        )}

        {/* Tab contents grid views */}
        <div className="mt-8 text-left">
          
          {/* TAB: INQUIRIES LIST */}
          {activeTab === 'inquiries' && !listLoading && (
            <div className="flex flex-col gap-4">
              {inquiries.length > 0 ? (
                inquiries.map((inq) => (
                  <div
                    key={inq.id}
                    onClick={() => setSelectedInquiry(inq)}
                    className={`p-5 rounded-3xl border bg-zinc-50/50 dark:bg-zinc-900/10 hover:border-[#16c47f]/40 dark:hover:border-[#16c47f]/40 hover:bg-zinc-100/30 dark:hover:bg-zinc-900/15 transition-all duration-300 flex flex-col md:flex-row md:items-start justify-between gap-6 cursor-pointer group shadow-sm hover:shadow-md relative overflow-hidden ${
                      inq.status === 'new' ? 'border-[#16c47f]/40 bg-[#16c47f]/10 dark:bg-[#16c47f]/5' : 'border-zinc-200 dark:border-zinc-900'
                    }`}
                  >
                    {/* Visual top indicator line for new inquiries */}
                    {inq.status === 'new' && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-[#16c47f]" />
                    )}

                    <div className="flex-1 flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-sans font-extrabold text-[#111] dark:text-[#fffa] text-base leading-none group-hover:text-[#16c47f] transition-colors">
                          {inq.name}
                        </h3>
                        <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          inq.status === 'new' ? 'bg-[#16c47f] text-white animate-pulse' : 'bg-zinc-200/50 dark:bg-zinc-800 text-zinc-500'
                        }`}>
                          {inq.status}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {new Date(inq.createdAt).toLocaleString()}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                        <span onClick={(e) => e.stopPropagation()}>
                          Email: <a href={`mailto:${inq.email}`} className="text-[#16c47f] hover:text-[#16c47f]/85 underline font-semibold font-mono">{inq.email}</a>
                        </span>
                        <span>Phone: <span className="text-zinc-900 dark:text-white font-mono">{inq.phone}</span></span>
                        <span>Estimated Budget: <span className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800/80 rounded-lg text-emerald-600 dark:text-emerald-400 font-bold text-[10px] font-mono">{inq.budget}</span></span>
                      </div>

                      <p className="text-xs sm:text-xs text-zinc-650 dark:text-zinc-350 leading-relaxed font-normal bg-white dark:bg-zinc-950/40 p-3.5 rounded-xl border border-zinc-100 dark:border-zinc-900 mt-2 line-clamp-2 text-ellipsis overflow-hidden">
                        {inq.message}
                      </p>
                      
                      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold flex items-center gap-1.5 mt-1 hover:text-[#16c47f] transition-colors leading-none">
                        <Eye size={11} className="text-[#16c47f]" />
                        Click to view full inquiry breakdown & send replies
                      </span>
                    </div>

                    {/* Inquiry actions */}
                    <div className="flex md:flex-col items-stretch md:items-end gap-2 shrink-0 md:self-stretch justify-end mt-2 md:mt-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedInquiry(inq)}
                        className="px-3 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-805 text-zinc-700 dark:text-zinc-200 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5 justify-center"
                        title="Display full message detail modal view"
                      >
                        <Eye size={12} className="text-[#16c47f]" />
                        View Detail
                      </button>

                      <button
                        onClick={() => handleToggleInquiryStatus(inq.id, inq.status)}
                        className="px-3 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold rounded-xl text-xs hover:opacity-85 transition-opacity cursor-pointer flex items-center gap-1.5 justify-center"
                      >
                        <CheckCircle size={12} className="text-emerald-500" />
                        {inq.status === 'new' ? 'Mark Contacted' : 'Mark New'}
                      </button>
                      
                      {deleteConfirmId === inq.id ? (
                        <div className="flex sm:flex-row md:flex-col items-center gap-1.5 shrink-0 w-full">
                          <button
                            onClick={() => handleDeleteItem('inquiries', inq.id)}
                            className="bg-rose-550 hover:bg-rose-600 text-white font-bold px-3 py-2 rounded-xl text-[10px] cursor-pointer transition-all shrink-0 w-full text-center"
                          >
                            Confirm Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 px-2.5 py-2 rounded-xl text-[10px] cursor-pointer transition-all shrink-0 w-full text-center"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleDeleteItem('inquiries', inq.id)}
                          className="p-2.5 border border-zinc-200 dark:border-zinc-805 hover:border-rose-400 text-zinc-400 hover:text-rose-500 rounded-xl transition-all cursor-pointer shrink-0 flex items-center justify-center self-end md:self-auto"
                          title="Delete inquiry"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>

                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-555 text-center py-6">No prospect leads recorded yet in inquiries database.</p>
              )}
            </div>
          )}

          {/* TAB: BLOG ARTICLES */}
          {activeTab === 'blogs' && !listLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Add form (Span 7) */}
              <div className="lg:col-span-7 bg-zinc-50/50 dark:bg-zinc-900/10 border border-zinc-150 dark:border-zinc-900 rounded-2xl p-5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#16c47f] block mb-5">
                  {editingBlog ? "Edit Tech News Article" : "Publish Tech News"}
                </span>
                <form onSubmit={editingBlog ? handleUpdateBlog : handleCreateBlog} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Article Title *</label>
                    <input
                      type="text"
                      value={newBlogTitle}
                      onChange={(e) => setNewBlogTitle(e.target.value)}
                      required
                      placeholder="e.g. HARDENING DATA ACCESS: SECURING FIRESTORE BLUEPRINTS"
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1.5 col-span-2">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Category *</label>
                      <select
                        value={newBlogCategory}
                        onChange={(e) => setNewBlogCategory(e.target.value)}
                        className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f]"
                      >
                        <option value="Web Development">Web Development</option>
                        <option value="UI/UX Design">UI/UX Design</option>
                        <option value="Cloud Services">Cloud Services</option>
                        <option value="SEO Setup">SEO Setup</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Read Time (Min) *</label>
                      <input
                        type="number"
                        min={1}
                        value={newBlogReadTime}
                        onChange={(e) => setNewBlogReadTime(Number(e.target.value))}
                        required
                        className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f]"
                      />
                    </div>
                  </div>

                  <ImageGallerySelector
                    value={newBlogImage}
                    onChange={(url) => setNewBlogImage(url)}
                    label="Blog Featured Image (Upload, Gallery, or URL Link)"
                    required
                  />

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Short Excerpt (Sentence to preview in grid) *</label>
                    <input
                      type="text"
                      value={newBlogExcerpt}
                      onChange={(e) => setNewBlogExcerpt(e.target.value)}
                      required
                      placeholder="e.g. A deep dive into structuring secure rules for enterprise Firebase portals."
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-[#e15] dark:text-[#f88] uppercase tracking-wide">
                      Content Body * (supports ### Title, #### Subtitle, and - bullets)
                    </label>
                    <textarea
                      rows={10}
                      value={newBlogContent}
                      onChange={(e) => setNewBlogContent(e.target.value)}
                      required
                      placeholder="Use double spaces for paragraphs. Add lists with - prefixes."
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-3 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f] font-normal"
                    />
                  </div>

                  {editingBlog ? (
                    <div className="flex gap-2.5 w-full">
                      <button
                        id="submit-blog-to-db"
                        type="submit"
                        className="flex-1 bg-amber-500 hover:bg-amber-600 h-10 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                      >
                        <Save size={14} />
                        Save Changes Live
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEditBlog}
                        className="px-4 border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl text-xs font-bold text-zinc-650 dark:text-zinc-300 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      id="submit-blog-to-db"
                      type="submit"
                      className="w-full bg-[#16c47f] hover:bg-[#14b071] h-10 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md"
                    >
                      <PlusCircle size={14} />
                      Publish Article Live to Firestore
                    </button>
                  )}
                </form>
              </div>

              {/* Live list (Span 5) */}
              <div className="lg:col-span-5 flex flex-col gap-3.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Live Articles database</span>
                {blogs.map((b) => (
                  <div key={b.id} className="p-3.5 bg-white dark:bg-zinc-900/40 rounded-xl border border-zinc-150 dark:border-zinc-900/60 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img src={b.featuredImage} alt="" className="h-10 w-10 object-cover rounded-md bg-zinc-100" referrerPolicy="no-referrer" />
                      <div className="overflow-hidden">
                        <span className="text-[9px] font-mono text-[#16c47f] uppercase">{b.category}</span>
                        <h4 className="text-xs font-bold font-sans text-zinc-900 dark:text-white truncate -mt-0.5">{b.title}</h4>
                      </div>
                    </div>
                    
                     <div className="flex items-center gap-1 shrink-0">
                      {deleteConfirmId === b.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDeleteItem('blogs', b.id)}
                            className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-2.5 py-1.5 rounded-lg text-[10px] cursor-pointer transition-all"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 px-2 py-1.5 rounded-lg text-[10px] cursor-pointer transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEditBlog(b)}
                            className={`p-2 border rounded-lg transition-colors cursor-pointer ${
                              editingBlog?.id === b.id 
                                ? 'border-amber-400 bg-amber-50 text-amber-600 dark:bg-amber-950/20' 
                                : 'border-transparent text-zinc-400 hover:text-emerald-500 hover:border-emerald-500/30'
                            }`}
                            title="Edit post"
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('blogs', b.id)}
                            className="p-2 hover:border-rose-455 border border-transparent text-zinc-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                            title="Remove post"
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB: WORK SHOWCASES */}
          {activeTab === 'projects' && !listLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Form creation (Span 7) */}
              <div className="lg:col-span-7 bg-zinc-50/50 dark:bg-zinc-900/10 border border-zinc-150 dark:border-zinc-900 rounded-2xl p-5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#16c47f] block mb-5 font-bold">
                  {editingProject ? "Edit Showcase Case-Study" : "Publish Showcase case-study"}
                </span>
                <form onSubmit={editingProject ? handleUpdateProject : handleCreateProject} className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Project Title *</label>
                    <input
                      type="text"
                      value={newProjTitle}
                      onChange={(e) => setNewProjTitle(e.target.value)}
                      required
                      placeholder="e.g. Apex High-Frequency Trading Interface"
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Category *</label>
                      <select
                        value={newProjCategory}
                        onChange={(e) => setNewProjCategory(e.target.value)}
                        className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs outline-none focus:border-[#16c47f]"
                      >
                        <option value="Website Development">Website Development</option>
                        <option value="E-Commerce">E-Commerce Store</option>
                        <option value="Admin Dashboards">Admin Dashboard</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Client Operator Name *</label>
                      <input
                        type="text"
                        value={newProjClient}
                        onChange={(e) => setNewProjClient(e.target.value)}
                        required
                        placeholder="e.g. Chen Wei-Liang, VP Apex"
                        className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Demo URL Route</label>
                    <input
                      type="text"
                      value={newProjDemoUrl}
                      onChange={(e) => setNewProjDemoUrl(e.target.value)}
                      placeholder="e.g. /demo/app or https://..."
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs font-mono"
                    />
                  </div>

                  <ImageGallerySelector
                    value={newProjImage}
                    onChange={(url) => setNewProjImage(url)}
                    label="Project Featured Image"
                    required
                  />

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Project Scope Description *</label>
                    <textarea
                      rows={4}
                      value={newProjDescription}
                      onChange={(e) => setNewProjDescription(e.target.value)}
                      required
                      placeholder="Explain features, page speeds, database setups, and custom visual elements."
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-3 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs focus:border-[#16c47f]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Client Review (Optional)</label>
                    <textarea
                      rows={3}
                      value={newProjFeedback}
                      onChange={(e) => setNewProjFeedback(e.target.value)}
                      placeholder="e.g. 'Kedre Tech built our dashboard with elite animations...'"
                      className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-3 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs focus:border-[#16c47f]"
                    />
                  </div>

                  {editingProject ? (
                    <div className="flex gap-2.5 w-full">
                      <button
                        id="submit-project-to-db"
                        type="submit"
                        className="flex-1 bg-amber-500 hover:bg-amber-600 h-10 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                      >
                        <Save size={14} />
                        Save Changes Live
                      </button>
                      <button
                        type="button"
                        onClick={handleCancelEditProject}
                        className="px-4 border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl text-xs font-bold text-zinc-650 dark:text-zinc-300 transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      id="submit-project-to-db"
                      type="submit"
                      className="w-full bg-[#16c47f] hover:bg-[#14b071] h-10 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md"
                    >
                      <PlusCircle size={14} />
                      Publish Project Showcase Live
                    </button>
                  )}
                </form>
              </div>

              {/* Live list (Span 5) */}
              <div className="lg:col-span-5 flex flex-col gap-3.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">Live Showcases database</span>
                {projects.map((p) => (
                  <div key={p.id} className="p-3.5 bg-white dark:bg-zinc-900/40 rounded-xl border border-zinc-150 dark:border-zinc-900/60 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <img src={p.featuredImage} alt="" className="h-10 w-10 object-cover rounded-md bg-zinc-100" referrerPolicy="no-referrer" />
                      <div className="overflow-hidden">
                        <span className="text-[9px] font-mono text-[#16c47f] uppercase">{p.category}</span>
                        <h4 className="text-xs font-bold font-sans text-zinc-900 dark:text-white truncate -mt-0.5">{p.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {deleteConfirmId === p.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('projects', p.id)}
                            className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-2.5 py-1.5 rounded-lg text-[10px] cursor-pointer transition-all"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(null)}
                            className="border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 px-2 py-1.5 rounded-lg text-[10px] cursor-pointer transition-all"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStartEditProject(p)}
                            className={`p-2 border rounded-lg transition-colors cursor-pointer ${
                              editingProject?.id === p.id 
                                ? 'border-amber-400 bg-amber-50 text-amber-600 dark:bg-amber-950/20' 
                                : 'border-transparent text-zinc-400 hover:text-emerald-500 hover:border-emerald-500/30'
                            }`}
                            title="Edit project"
                          >
                            <Edit size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('projects', p.id)}
                            className="p-2 hover:border-rose-450 border border-transparent text-zinc-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer shrink-0"
                            title="Remove project"
                          >
                            <Trash2 size={13} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB: SUBSCRIBERS */}
          {activeTab === 'subscribers' && !listLoading && (
            <div className="max-w-2xl bg-zinc-50/50 dark:bg-zinc-900/10 border border-zinc-150 dark:border-zinc-900 rounded-2xl p-6">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 block mb-5">Subscribers Bulletin List</span>
              <div className="flex flex-col gap-3">
                {subscribers.length > 0 ? (
                  subscribers.map((sub) => (
                    <div key={sub.id} className="p-3.5 bg-white dark:bg-zinc-950/40 border border-zinc-200/50 dark:border-zinc-900/50 rounded-xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <div className="h-6.5 w-6.5 rounded-full bg-emerald-50 text-[#16c47f] flex items-center justify-center text-xs">
                          <CheckCircle size={14} />
                        </div>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white font-mono">{sub.email}</span>
                      </div>

                      {deleteConfirmId === sub.id ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleDeleteItem('subscribers', sub.id)}
                            className="bg-rose-500 hover:bg-rose-600 text-white font-bold px-2.5 py-1.5 rounded-lg text-[10px] cursor-pointer transition-all shrink-0"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteConfirmId(null)}
                            className="border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 px-2.5 py-1.5 rounded-lg text-[10px] cursor-pointer transition-all shrink-0"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem('subscribers', sub.id)}
                          className="p-2 border border-transparent hover:border-rose-450 text-zinc-400 hover:text-rose-500 rounded-lg transition-all cursor-pointer"
                          title="Delete subscriber"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500 font-medium text-center py-4">No newsletter subscribers in directory yet.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB: GMAIL WORKSPACE CLIENT */}
          {activeTab === 'gmail' && (
            <div id="admin-gmail-workspace-panel" className="w-full">
              <GmailInbox />
            </div>
          )}

          {/* TAB: GOOGLE DRIVE WORKSPACE */}
          {activeTab === 'drive' && (
            <div id="admin-drive-workspace-panel" className="w-full">
              <GoogleDrive />
            </div>
          )}

          {/* TAB: ORDERS PIPELINE MANAGEMENT */}
          {activeTab === 'orders' && !listLoading && (
            <div id="admin-orders-panel" className="bg-zinc-50 dark:bg-zinc-90 w-full bg-zinc-50 dark:bg-zinc-900/10 border border-zinc-150 dark:border-zinc-900 rounded-3xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-sans font-black text-xl text-zinc-900 dark:text-white">Customer Orders Tracking</h3>
                  <p className="text-xs text-zinc-500 mt-1">Review and manage status transitions for all custom website development order submissions.</p>
                </div>
                <div className="bg-white dark:bg-zinc-950 px-3.5 py-1.5 rounded-xl border border-zinc-200/60 font-mono text-xs text-zinc-500">
                  Global Backlog: <strong className="text-zinc-900 dark:text-white font-extrabold">{allOrders.length}</strong>
                </div>
              </div>

              {allOrders.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-10 font-medium">No customer orders recorded in system backlog yet.</p>
              ) : (
                <div className="flex flex-col gap-4">
                  {allOrders.map((ord) => {
                    const statusColors = {
                      pending: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-955/20 dark:text-amber-400 dark:border-amber-900/50',
                      processing: 'bg-blue-105 text-blue-850 border-blue-200 dark:bg-blue-955/20 dark:text-blue-400 dark:border-blue-900/50',
                      shipped: 'bg-emerald-105 text-emerald-850 border-emerald-200 dark:bg-emerald-955/20 dark:text-emerald-400 dark:border-emerald-900/50',
                      completed: 'bg-emerald-105 text-emerald-850 border-emerald-200 dark:bg-emerald-955/20 dark:text-emerald-400 dark:border-emerald-900/50',
                      cancelled: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-955/20 dark:text-rose-400 dark:border-rose-900/50'
                    };

                    return (
                      <div key={ord.id} className="bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-900 rounded-2xl p-5 hover:border-zinc-250 dark:hover:border-zinc-800 transition-all text-left">
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-3 border-b border-zinc-100 dark:border-zinc-900 pb-3">
                          <div>
                            <span className="font-mono text-[9px] text-[#16c47f] font-bold uppercase select-all">{ord.id}</span>
                            <h4 className="font-sans font-black text-sm text-zinc-900 dark:text-white mt-0.5">{ord.serviceName}</h4>
                            <span className="text-[10px] text-zinc-400 block font-mono">By Account: {ord.userEmail} · On {new Date(ord.createdAt).toLocaleDateString()}</span>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-black font-mono text-[#16c47f]">${ord.price}</span>
                            <div className="flex items-center gap-2">
                              <select
                                value={ord.status}
                                onChange={async (e) => {
                                  const nextStatus = e.target.value;
                                  try {
                                    await dbSim.update('orders', ord.id, {
                                      status: nextStatus,
                                      updatedAt: new Date().toISOString()
                                    });
                                    triggerAlert(`Order status updated to: ${nextStatus}`, "success");
                                    fetchAdminAndStatsData();
                                  } catch (err: any) {
                                    console.error("Order status update err:", err);
                                  }
                                }}
                                className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg text-[10px] font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 px-2 py-1 outline-none"
                              >
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                              </select>

                              <button
                                onClick={async () => {
                                  if (window.confirm("Delete order permanently? This cannot be undone.")) {
                                    try {
                                      await dbSim.delete('orders', ord.id);
                                      triggerAlert("Order record removed permanently.", "success");
                                      fetchAdminAndStatsData();
                                    } catch (err: any) {
                                      console.error("Order delete issue:", err);
                                    }
                                  }
                                }}
                                className="p-1.5 bg-rose-50 text-rose-500 rounded-lg dark:bg-rose-950/20 hover:bg-[#ff0000] hover:text-white cursor-pointer transition-colors"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        </div>

                        <p className="text-xs text-zinc-650 dark:text-zinc-400 whitespace-pre-line leading-relaxed font-normal">
                          {ord.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: USER ACCOUNTS DIRECTORY */}
          {activeTab === 'users' && !listLoading && (
            <div id="admin-users-panel" className="bg-zinc-50 dark:bg-zinc-900/10 border border-zinc-150 dark:border-zinc-900 rounded-3xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 text-left">
                <div>
                  <h3 className="font-sans font-black text-xl text-zinc-900 dark:text-white">Customer Profile Database</h3>
                  <p className="text-xs text-zinc-500 mt-1">Review and manage structural permissions and profile roles for all registered clients.</p>
                </div>
                <div className="bg-white dark:bg-zinc-950 px-3.5 py-1.5 rounded-xl border border-zinc-200/60 font-mono text-xs text-zinc-500">
                  Registered Members: <strong className="text-zinc-900 dark:text-white font-extrabold">{allUsers.length}</strong>
                </div>
              </div>

              {allUsers.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-10 font-medium">No registered profiles found in directory database.</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allUsers.map((usrItem) => {
                    const userOrdersCount = allOrders.filter(o => o.userId === usrItem.id).length;
                    const userLikesCount = allLikes.filter(l => l.userId === usrItem.id).length;
                    const userCommentsCount = allComments.filter(c => c.userId === usrItem.id).length;
                    const isBanned = !!usrItem.banned;

                    return (
                      <div key={usrItem.id} className={`bg-white dark:bg-zinc-950 border rounded-2xl p-5 hover:border-zinc-250 transition-all flex flex-col gap-4 text-left relative overflow-hidden ${
                        isBanned ? 'border-rose-300 dark:border-rose-900 bg-rose-50/10 dark:bg-rose-950/5' : 'border-zinc-150 dark:border-zinc-900'
                      }`}>
                        {isBanned && (
                          <div className="absolute top-0 right-0 bg-red-500 text-white font-mono text-[9px] font-extrabold px-2.5 py-0.5 rounded-bl-lg uppercase tracking-wider">
                            Suspended Account
                          </div>
                        )}

                        <div className="flex items-start gap-3.5">
                          <div className={`h-11 w-11 flex items-center justify-center font-sans font-black rounded-full shrink-0 ${
                            isBanned ? 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-red-300' : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-white'
                          }`}>
                            {usrItem.displayName?.charAt(0).toUpperCase() || 'M'}
                          </div>
                          
                          <div className="flex-grow">
                            <div className="flex items-center gap-2">
                              <h4 className="font-sans font-black text-sm text-zinc-900 dark:text-white leading-tight">
                                {usrItem.displayName}
                              </h4>
                              <span className={`px-2 py-0.5 rounded-full text-[8.5px] font-extrabold font-mono uppercase tracking-wider ${
                                isBanned 
                                  ? 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400'
                                  : usrItem.role === 'admin' 
                                    ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-450'
                                    : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400'
                              }`}>
                                {isBanned ? 'Suspended' : usrItem.role || 'User'}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-500 block mt-0.5 select-all">{usrItem.email}</span>
                            <span className="text-[9px] font-mono text-zinc-400 mt-1 block font-normal">Registered: {usrItem.createdAt ? new Date(usrItem.createdAt).toLocaleDateString() : 'System Default'}</span>
                          </div>
                        </div>

                        {/* Middle Stat Metrics Block */}
                        <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-zinc-900/40 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-900 text-center">
                          <div>
                            <span className="text-[9px] text-zinc-400 block font-mono font-normal">Orders / Proj</span>
                            <strong className="text-zinc-800 dark:text-white font-extrabold text-xs">{userOrdersCount}</strong>
                          </div>
                          <div>
                            <span className="text-[9px] text-zinc-400 block font-mono font-normal">Liked Blogs</span>
                            <strong className="text-zinc-800 dark:text-white font-extrabold text-xs">{userLikesCount}</strong>
                          </div>
                          <div>
                            <span className="text-[9px] text-zinc-400 block font-mono font-normal">Comments</span>
                            <strong className="text-zinc-800 dark:text-white font-extrabold text-xs">{userCommentsCount}</strong>
                          </div>
                        </div>

                        {/* Operations Control Actions Row */}
                        <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-900 mt-1.5">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[8px] uppercase tracking-wider font-mono text-zinc-450 dark:text-zinc-500 font-bold block text-left">Security Clearance Role</span>
                            <select
                              disabled={usrItem.id === (user.id || user.uid)} // Cannot edit own role
                              value={usrItem.role || 'user'}
                              onChange={async (e) => {
                                const nextRole = e.target.value;
                                try {
                                  await dbSim.update('users', usrItem.id, {
                                    role: nextRole
                                  });
                                  triggerAlert(`Synchronized role to: ${nextRole} for member`, "success");
                                  fetchAdminAndStatsData();
                                } catch (err: any) {
                                  console.error("User update error:", err);
                                }
                              }}
                              className="bg-zinc-50 dark:bg-zinc-900 text-[10px] font-extrabold font-mono uppercase tracking-wider px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 outline-none cursor-pointer"
                            >
                              <option value="user">User Role</option>
                              <option value="admin">Admin Role</option>
                            </select>
                          </div>

                          <div className="ml-auto flex items-end gap-2 text-right self-end">
                            {usrItem.id !== (user.id || user.uid) && (
                              <>
                                <button
                                  onClick={async () => {
                                    const confirmMsg = isBanned 
                                      ? `Lift the suspension from ${usrItem.displayName}?` 
                                      : `Suspend account: ${usrItem.displayName}? This locks them out of order panels, blog recommending, and comments.`;
                                    if (window.confirm(confirmMsg)) {
                                      try {
                                        await dbSim.update('users', usrItem.id, {
                                          banned: !isBanned
                                        });
                                        triggerAlert(isBanned ? "Client profile unbanned successfully." : "Client profile banned/suspended.", "success");
                                        fetchAdminAndStatsData();
                                      } catch (err: any) {
                                        console.error("User toggle ban issues:", err);
                                      }
                                    }
                                  }}
                                  className={`text-[10px] font-extrabold px-3 py-1.5 rounded-lg block cursor-pointer select-none border transition-all ${
                                    isBanned 
                                      ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border-emerald-250 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400' 
                                      : 'bg-rose-50 hover:bg-rose-105 text-rose-600 border-rose-250 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400'
                                  }`}
                                >
                                  {isBanned ? 'Unban Account' : 'Ban Account'}
                                </button>

                                <button
                                  onClick={async () => {
                                    if (window.confirm("Delete member profile permanently? This profile record will be deleted.")) {
                                      try {
                                        await dbSim.delete('users', usrItem.id);
                                        triggerAlert("Member profile record deleted from directory.", "success");
                                        fetchAdminAndStatsData();
                                      } catch (err: any) {
                                        console.error("User profile delete issues:", err);
                                      }
                                    }
                                  }}
                                  className="text-[10px] text-zinc-500 hover:text-red-500 border border-zinc-200 dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900 hover:bg-red-50 dark:hover:bg-rose-950/20 px-2.5 py-1.5 rounded-lg block cursor-pointer select-none"
                                >
                                  Delete
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Email Verification Sent Modal popup */}
        <AnimatePresence>
          {verificationSentEmail && (
            <motion.div
              id="verification-sent-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-zinc-950/60 backdrop-blur-md z-50 flex items-center justify-center p-4 transition-all"
            >
              <motion.div
                id="verification-sent-modal-card"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-805 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl relative"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Close Button top-right */}
                <button
                  type="button"
                  onClick={() => {
                    setVerificationSentEmail(null);
                    setSimulatedRegisteredUser(null);
                  }}
                  className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full cursor-pointer transition-all"
                >
                  <X size={16} />
                </button>

                {/* Verification Sent Graphics Accent */}
                <div className="mx-auto h-16 w-16 bg-[#16c47f]/10 text-[#16c47f] rounded-2xl flex items-center justify-center border border-[#16c47f]/20 mb-6 relative">
                  <Mail size={32} />
                  <div className="absolute -bottom-1 -right-1 bg-[#16c47f] text-white rounded-full p-1 border border-white dark:border-zinc-900">
                    <CheckCircle size={12} strokeWidth={3} />
                  </div>
                </div>

                <span className="text-[9.5px] font-mono font-black text-[#16c47f] uppercase tracking-widest block mb-1">
                  Onboarding Step
                </span>
                <h3 className="font-sans font-extrabold text-xl sm:text-2xl text-zinc-900 dark:text-white tracking-tight mb-3">
                  Verification Dispatched
                </h3>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto mb-6">
                  We've delivered a secure authorization verification link to:
                  <span className="block font-semibold text-zinc-800 dark:text-zinc-200 mt-1 select-all font-mono py-1.5 px-3 bg-zinc-50 dark:bg-zinc-950/50 rounded-lg border border-zinc-150 dark:border-zinc-800 mt-2">
                    {verificationSentEmail}
                  </span>
                </p>

                <div className="bg-[#16c47f]/5 p-4 rounded-2xl border border-[#16c47f]/10 mb-6 text-left">
                  <div className="flex gap-2.5 items-start">
                    <Clock size={16} className="text-[#16c47f] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-[11px] font-bold text-[#16c47f] uppercase tracking-wide">Pending Authorization</h4>
                      <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                        Please open your client mailbox and select the verification link to proceed. It might take up to 2 minutes to load into junk/spam folders.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Interactive Simulation button logic */}
                <div className="flex flex-col gap-2.5">
                  {simulatedRegisteredUser ? (
                    <button
                      type="button"
                      onClick={() => {
                        // Confirm simulation and log the user in instantly
                        localStorage.setItem('supabase_simulated_user', JSON.stringify(simulatedRegisteredUser));
                        setUser(simulatedRegisteredUser);
                        setVerificationSentEmail(null);
                        setSimulatedRegisteredUser(null);
                        triggerAlert("Account verified & authenticated successfully! Welcome aboard.", "success");
                      }}
                      className="w-full py-3 bg-[#16c47f] hover:bg-[#14b071] text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5 text-xs cursor-pointer text-center"
                    >
                      <UserCheck size={14} strokeWidth={2.5} />
                      Simulate Verification Confirmation
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setVerificationSentEmail(null);
                      }}
                      className="w-full py-3 bg-zinc-950 hover:opacity-90 dark:bg-zinc-800 text-white font-bold rounded-xl transition-all flex items-center justify-center text-xs cursor-pointer"
                    >
                      Proceed to Sign In
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      triggerAlert("Verification email successfully re-dispatched!", "success");
                    }}
                    className="text-[10px] text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 font-bold uppercase tracking-wide transition-all cursor-pointer select-none py-1.5"
                  >
                    Didn't receive it? Resend code
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Custom Toast Alert Banner Overlay */}
        <AnimatePresence>
          {alertToast && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl border shadow-xl flex items-center gap-3.5 max-w-md w-[calc(100vw-32px)] text-left ${
                alertToast.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/90 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div className="shrink-0 bg-white/20 p-2 rounded-full">
                {alertToast.type === 'success' ? (
                  <CheckCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                )}
              </div>
              <div className="flex-grow">
                <h5 className="font-bold text-xs font-sans tracking-tight">
                  {alertToast.type === 'success' ? 'Operation Success' : 'Database/Security Alert'}
                </h5>
                <p className="text-[11px] opacity-90 mt-0.5 leading-snug">{alertToast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setAlertToast(null)}
                className="shrink-0 p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer text-current/60 hover:text-current font-bold"
              >
                <X size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Inquiry Detail Modal overlay */}
        <AnimatePresence>
          {selectedInquiry && (
            <motion.div
              id="inquiry-detail-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedInquiry(null)}
            >
              <motion.div
                id="inquiry-detail-modal-card"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden text-left flex flex-col max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Background ambient blur */}
                <div className="absolute -top-10 -right-10 h-40 w-40 bg-[#16c47f]/10 dark:bg-[#16c47f]/5 rounded-full blur-2xl pointer-events-none" />

                {/* Modal Header */}
                <div className="flex items-start justify-between pb-4 border-b border-zinc-100 dark:border-zinc-900 mb-6 shrink-0">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#16c47f]">
                      Prospect inquiry breakdown
                    </span>
                    <h3 className="font-sans font-black text-xl sm:text-2xl text-zinc-900 dark:text-white mt-1">
                      Lead: {selectedInquiry.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedInquiry(null)}
                    className="p-2 text-zinc-400 hover:text-zinc-650 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-xl transition-all cursor-pointer"
                    title="Close details"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Modal Content Scrollable Area */}
                <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-6 scrollbar-thin scrollbar-thumb-zinc-200 scrollbar-track-transparent">
                  {/* Quick Fields Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Email item */}
                    <div className="bg-zinc-50 dark:bg-zinc-900/20 border border-zinc-100 dark:border-zinc-900/50 p-4 rounded-2xl flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                        <Mail size={10} />
                        Email Address
                      </span>
                      <a 
                        href={`mailto:${selectedInquiry.email}`} 
                        className="font-mono text-xs font-bold text-[#16c47f] hover:underline underline-offset-2 break-all inline-block mt-0.5"
                      >
                        {selectedInquiry.email}
                      </a>
                    </div>

                    {/* Phone item */}
                    <div className="bg-zinc-50 dark:bg-zinc-900/20 border border-zinc-100 dark:border-zinc-900/50 p-4 rounded-2xl flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                        <Phone size={10} />
                        Phone Line
                      </span>
                      <p className="font-mono text-xs font-bold text-zinc-800 dark:text-zinc-200 mt-0.5">
                        {selectedInquiry.phone || 'Not specified'}
                      </p>
                    </div>

                    {/* Budget item */}
                    <div className="bg-zinc-50 dark:bg-zinc-900/20 border border-zinc-100 dark:border-zinc-900/50 p-4 rounded-2xl flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                        <DollarSign size={10} />
                        Estimated Budget
                      </span>
                      <span className="mt-1 self-start px-2.5 py-1 bg-emerald-100/60 dark:bg-emerald-950/30 border border-emerald-205 dark:border-emerald-900 text-emerald-600 dark:text-emerald-400 font-bold rounded-lg text-xs leading-none">
                        {selectedInquiry.budget || "Under $1,500"}
                      </span>
                    </div>

                    {/* Submission Date */}
                    <div className="bg-zinc-50 dark:bg-zinc-900/20 border border-zinc-100 dark:border-zinc-900/50 p-4 rounded-2xl flex flex-col gap-1">
                      <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide flex items-center gap-1">
                        <Calendar size={10} />
                        Logged On
                      </span>
                      <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-0.5">
                        {new Date(selectedInquiry.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                  </div>

                  {/* Complete In-depth Message */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                      In-depth Core Message Description
                    </span>
                    <div className="bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-150 dark:border-zinc-900 p-5 rounded-2xl">
                      <p 
                        className="text-xs sm:text-sm text-zinc-750 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed select-text"
                        style={{ wordBreak: 'break-word' }}
                      >
                        {selectedInquiry.message}
                      </p>
                    </div>
                  </div>

                  {/* Status Indicator Bar */}
                  <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-900/20 p-3.5 rounded-2xl border border-zinc-100 dark:border-zinc-900/50 justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">Inquiry State</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`h-2 w-2 rounded-full ${selectedInquiry.status === 'new' ? 'bg-[#16c47f] animate-pulse' : 'bg-zinc-400'}`} />
                        <span className="text-xs font-mono font-bold uppercase text-zinc-700 dark:text-zinc-300">
                          {selectedInquiry.status}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleInquiryStatus(selectedInquiry.id, selectedInquiry.status)}
                      className="px-3.5 py-2 bg-zinc-900 dark:bg-white hover:opacity-85 text-white dark:text-zinc-950 font-bold rounded-xl text-xs transition-opacity cursor-pointer flex items-center gap-1"
                    >
                      <CheckCircle size={12} />
                      {selectedInquiry.status === 'new' ? 'Mark Contacted' : 'Mark New'}
                    </button>
                  </div>
                </div>

                {/* Modal Footer Controls */}
                <div className="flex items-center justify-between pt-5 border-t border-zinc-100 dark:border-zinc-900 mt-6 shrink-0">
                  {deleteConfirmId === selectedInquiry.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDeleteItem('inquiries', selectedInquiry.id)}
                        className="bg-rose-550 hover:bg-rose-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer transition-all shrink-0"
                      >
                        Confirm Delete Entry
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(null)}
                        className="border border-zinc-205 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-505 px-3.5 py-2.5 rounded-xl text-xs cursor-pointer transition-all shrink-0"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleDeleteItem('inquiries', selectedInquiry.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-805 hover:border-rose-300 hover:bg-rose-500/5 text-zinc-400 hover:text-rose-500 rounded-xl transition-all cursor-pointer text-xs font-bold"
                      title="Permanently Delete"
                    >
                      <Trash2 size={13} />
                      Delete Inquiry
                    </button>
                  )}

                  <div className="flex items-center gap-2">
                    <a 
                      href={`mailto:${selectedInquiry.email}?subject=Regarding Your Inquiry at Kedretech`}
                      className="px-4 py-2.5 bg-[#16c47f] hover:bg-[#16c47f]/90 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Mail size={13} />
                      Send Email
                    </a>
                    
                    <button
                      type="button"
                      onClick={() => setSelectedInquiry(null)}
                      className="px-4 py-2.5 border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-650 dark:text-zinc-300 font-bold rounded-xl text-xs transition-all cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
export {};
