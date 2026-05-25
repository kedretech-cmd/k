import { BlogPost, PortfolioProject } from '../types';

export const STARTER_PROJECTS: PortfolioProject[] = [
  {
    id: "project-1",
    title: "Linear-Inspired Task Engine & Workspace",
    category: "Website Development",
    description: "A lightning-fast, keyboard-shortcut driven task management workspace built for a high-growth tech company. This application features complex drag-and-drop mechanics, a dark-mode first design, real-time sync with Firebase, and extensive metrics dashboards.",
    featuredImage: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    screenshots: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1618005198143-e5283b519a7f?auto=format&fit=crop&w=600&q=80"
    ],
    demoUrl: "https://linear.app",
    clientName: "SaaS Workspace Inc.",
    clientFeedback: "Kedre Tech turned our intricate platform concepts into an ultra-fast, premium web app in record time. Their design execution is world-class and matches Stripe and Linear levels of craft.",
    createdAt: new Date()
  },
  {
    id: "project-2",
    title: "Verdant Eco-Commerce Storefront",
    category: "E-Commerce",
    description: "An elegant, fast-loading, eco-conscious wellness marketplace. Built with a bespoke checkout system, customized inventory rules, interactive search, and responsive layouts that perform exceptionally well under high traffic loads.",
    featuredImage: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
    screenshots: [
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80"
    ],
    demoUrl: "https://shopify.com",
    clientName: "Verdant Apothecary",
    clientFeedback: "We saw an immediate 40% increase in checkout conversions after Kedre Tech redesigned our storefront. They are absolute magicians with Tailwind CSS and performance optimization.",
    createdAt: new Date()
  },
  {
    id: "project-3",
    title: "Apex Analytics Dashboard System",
    category: "Admin Dashboards",
    description: "A highly interactive internal metrics dashboard system designed for global FinTech operations. Implemented with D3 graphs, real-time transactions logging, custom reporting, and highly granular admin controls.",
    featuredImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    screenshots: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80"
    ],
    demoUrl: "https://dashboard.apex.design",
    clientName: "Apex FinTech",
    clientFeedback: "Absolutely outstanding work on our analytics system. Security, performance, and UI responsiveness were paramount, and Kedre Tech exceeded expectations in all areas.",
    createdAt: new Date()
  }
];

export const STARTER_BLOGS: BlogPost[] = [
  {
    id: "blog-1",
    title: "The Anatomy of a Modern Web Layout: Stripe, Apple, and Linear Decoded",
    slug: "modern-web-layouts-stripe-apple-linear",
    category: "UI/UX Design",
    excerpt: "Discover the precise design ratios, typography pairings, grid dynamics, and micro-interaction mechanics utilized by the internet's most admired visual brands.",
    content: `### The Craft Behind High-End Digital Interface Design

The landscape of professional web development has mutated beyond basic layouts. Today, premium digital brands like **Apple, Stripe, and Linear** have set standard practices that trigger absolute customer trust. But how do they achieve it?

It lies within four core pillars: **asymmetry, typographic scales, motion kinetics, and high-contrast ambient depth**.

---

#### 1. Elegant Typographic Contrast & Scaling
A standard design failure is scale uniformity. Let's look at Stripe:
- Large titles use **Space Grotesk** or **Outfit** with letter-spacing set to \`tracking-tight\` or \`tracking-tighter\`.
- Secondary text leverages a stable, neutral sans-serif (such as **Inter** or **Satoshi**) with slightly wider spacing for legibility.

#### 2. The Illusion of Light: Glassmorphism and Depth
Using raw gray values (\`#888888\`) triggers a bland and robotic theme. Silicon Valley startups prefer layered backgrounds with glowing floating spheres:
- Use transparent backdrops styled with high-blur backdrops: \`bg-white/10 backdrop-blur-md\`.
- Accent borders using linear gradients radiating from primary brand colors to zero-opacity.

#### 3. Micro-Animations and Interaction Feedback
Animation must never feel gratuitous. It should guide the eye:
- Buttons should feature subtle scale-down actions (\`whileTap={{ scale: 0.98 }}\`).
- Cards should float upwards by a few pixels on hover accompanied by a glowing drop-shadow.

At **Kedre Tech**, we incorporate these precise mathematical constraints into every website we craft, ensuring your brand presents itself with premium startup authority.`,
    featuredImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
    readTime: 4,
    createdAt: new Date(),
    updatedAt: new Date(),
    likesCount: 24,
    commentsCount: 2,
    authorName: "Kedre Tech",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    viewsCount: 312,
    trending: true
  },
  {
    id: "blog-2",
    title: "Why Firebase remains the Ultimate Backend for Startups in 2026",
    slug: "firebase-ultimate-backend-startups-2026",
    category: "Cloud Services",
    excerpt: "An in-depth guide demonstrating how serverless real-time data sync, edge storage, and secure rules can slash your startup's time-to-market in half.",
    content: `### Achieving Unmatched Speed with Firebase Serverless Architecture

When building a digital solution, infrastructure overhead is the silent killer of fast delivery. Standing up Docker environments, orchestrating Kubernetes pods, and managing manually scaled database instances takes months.

Here is why **Firebase suite** is the golden standard for rapid scaling and security:

---

#### 1. Instant Real-time Synchronization
With Firebase Firestore, state sync is handled over secure persistent connections. This means your customer dashboards, chat systems, and interactive panels receive state updates instantly without heavy polling cycles:
- **No API layer creation required** for default CRUD operations.
- Direct listener connections using \`onSnapshot()\` keep components seamlessly up to date.

#### 2. Bulletproof Rules Engines
Firestore Security Rules allow you to move application security from error-prone application code directly to the database tier:
- Implement attribute-based access control (ABAC).
- Validate document formats, data types, string sizes, and relational ownership at the database boundary.

#### 3. Scaling to Millions Effortlessly
Serverless means zero resources are wasted during idle periods. In high-traffic scenarios, Firebase scales instantly from 0 writes to 100,000 writes per second without intervention.

By utilizing Firebase for authentication, Firestore data storing, and Storage for premium media, **Kedre Tech** designs application engines that are robust, secure, and fast-loading.`,
    featuredImage: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
    readTime: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
    likesCount: 19,
    commentsCount: 1,
    authorName: "Sarah Chen",
    authorAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80",
    viewsCount: 184,
    trending: false
  }
];
