export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  readTime: number;
  createdAt: any; // Firebase Timestamp or ISO string
  updatedAt: any;
  likesCount: number;
  commentsCount: number;
  authorName: string;
  authorAvatar: string;
  viewsCount: number;
  trending: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  featuredImage: string;
  screenshots: string[];
  demoUrl: string;
  clientName: string;
  clientFeedback: string;
  createdAt: any;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'pending' | 'contacted' | 'resolved' | 'new';
  createdAt: any;
  budget?: string;
}

export interface BlogComment {
  id: string;
  blogId: string;
  authorName: string;
  content: string;
  createdAt: any;
}

export interface Subscriber {
  id: string;
  email: string;
  createdAt: any;
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role: 'user' | 'admin';
  createdAt: any;
  banned?: boolean;
}

export interface WebsiteOrder {
  id: string;
  userId: string;
  userEmail: string;
  serviceName: string;
  description: string;
  price: number;
  status: 'pending' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  createdAt: any;
  updatedAt?: any;
}

export interface BlogPostLike {
  id: string; // userId_blogId
  userId: string;
  blogId: string;
  createdAt: any;
}
