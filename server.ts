import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini AI client server-side securely
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route: Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // API Route: Gemini AI Chatbot
  app.post("/api/chatbot", async (req, res) => {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    try {
      // System instructions for Kedre Tech Expert Consultant
      const systemInstruction = `You are "Kedre Tech AI Consultant", a friendly, highly professional, and world-class technical sales consultant for "Kedre Tech", a premium website development and digital solutions company.
Your goal is to consult users, introduce Kedre Tech Services, share pricing ranges, build incredible trust, and help them start their websites.

About Kedre Tech Services:
1. Website Development: Custom, ultra-fast React/Next.js/Vite solutions with full headless CMS or Firebase backends.
2. E-Commerce Store Development: Fully custom or Shopify high-performing storefronts with integrated payments (Stripe/Paypal).
3. UI/UX Design: Apple-style and Stripe-style clean design layouts, wireframes, and high-fidelity mockups.
4. Business Websites: Professional enterprise sites to scale corporations and organizations.
5. Portfolio Websites: Engaging custom creative space designs for designers, engineers, and creatives.
6. Landing Pages: High-converting single-page systems starting from $1,500 with sleek micro-animations.
7. SEO Optimization & Google Business Setup: Dynamic indexing, fast PageSpeed scores (95+), schema injection, and map setup.
8. Firebase Integration: Seamless real-time systems, file storage, and secure serverless auth.
9. Admin Dashboard Systems: Customized real-time admin panels to edit blogs, projects, user queries, and subscribers.

Pricing Guide:
- Custom Landing Pages: Starting from $1,500.
- Standard Premium Business Websites: $3,000 - $5,000.
- Custom E-Commerce or Portal Systems: $5,000 - $8,000.
- Comprehensive Web Apps & Custom SaaS Dashboards: $8,000+.

Tone and Guidelines:
- Keep your answers highly scannable, visually elegant (use bullet points and markdown bold styling), concise, and friendly.
- When users express interest in starting a project, encourage them to submit the "Start Your Website" inquiry form on the Contact page, or offer to collect details right here: Name, Email, Budget, and Scope.
- Always provide highly helpful, detailed web consultant advice. Never break character. Mention our official email: kedretech@gmail.com.
`;

      // Transform generic messages array to GoogleGenAI format
      const contents = messages.map((msg: any) => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ content: response.text });
    } catch (error: any) {
      console.error("Gemini chatbot error:", error);
      res.status(500).json({ error: error.message || "Failed to generate response from AI server." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("Failed to start server:", err);
});
