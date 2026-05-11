import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";
import helmet from "helmet";
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface EnvConfig {
  STRIPE_SECRET_KEY: string;
  GEMINI_API_KEY: string;
  NODE_ENV: string;
  PORT: string;
}

function validateEnvironment(): EnvConfig {
  const required: (keyof EnvConfig)[] = ["STRIPE_SECRET_KEY", "GEMINI_API_KEY"];
  const missing: string[] = [];
  
  for (const key of required) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }
  
  if (missing.length > 0) {
    console.warn(`[Config] Missing environment variables: ${missing.join(", ")}`);
    console.warn("[Config] Using placeholder values for development");
  }
  
  return {
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || "",
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: process.env.PORT || "3000",
  };
}

const config = validateEnvironment();

let stripeClient: Stripe | null = null;
let genAI: GoogleGenAI | null = null;

function getStripe(): Stripe {
  if (!stripeClient) {
    if (!config.STRIPE_SECRET_KEY) {
      throw new Error("STRIPE_SECRET_KEY is not configured. Please set it in your environment variables.");
    }
    stripeClient = new Stripe(config.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

function getGenAI(): GoogleGenAI {
  if (!genAI) {
    if (!config.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured. Please set it in your environment variables.");
    }
    genAI = new GoogleGenAI({ apiKey: config.GEMINI_API_KEY });
  }
  return genAI;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Security headers with Helmet
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https://api.stripe.com", "https://generativelanguage.googleapis.com"],
        frameSrc: ["'self'", "https://js.stripe.com"],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Stripe Connect Mock Endpoints
  app.post("/api/stripe/connect", async (req, res) => {
    try {
      // In a real app, we'd create a Stripe Connect account here
      // const account = await getStripe().accounts.create({ type: 'express' });
      res.json({ 
        success: true, 
        accountId: "acct_mock_123456789",
        url: "https://connect.stripe.com/setup/s/mock_url" 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create Stripe account" });
    }
  });

  app.get("/api/stripe/dashboard", async (req, res) => {
    // Mock dashboard link
    res.json({ url: "https://dashboard.stripe.com/test/connect/accounts/acct_mock" });
  });

  /**
   * Stripe Connect Platform Fee Calculations (Example)
   * 
   * Scenario 1: Standard Full Payment (15% Fee)
   * - Total Booking: $100.00
   * - Fee Tier: 0.15
   * - application_fee_amount: $15.00
   * - Braider Receives: $85.00
   * 
   * Scenario 2: Tiered Pricing (10% for Top Braiders)
   * - Total Booking: $200.00
   * - Fee Tier: 0.10
   * - application_fee_amount: $20.00
   * - Braider Receives: $180.00
   * 
   * Scenario 3: Deposit-Based Payment (Partial Payment)
   * - Total Booking: $150.00
   * - Deposit Required: $50.00
   * - Platform Fee (15% of Total): $22.50
   * - Charge Now (Deposit): $50.00
   * - Braider Receives Now: $27.50 ($50 - $22.50)
   * - Remaining $100.00 paid later (offline or separate session)
   */

  // Combined Checkout Endpoint (Services + Products) with Platform Fees
  app.post("/api/checkout", async (req, res) => {
    const { 
      items, 
      successUrl, 
      cancelUrl, 
      braiderStripeAccountId,
      feeTier = 0.15, // Default 15%
      isDeposit = false,
      depositAmount = 0,
      customerId,
      metadata = {}
    } = req.body;
    
    try {
      // Validate required fields
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: "Items array is required and must not be empty" });
      }
      
      if (!successUrl || !cancelUrl) {
        return res.status(400).json({ error: "Success and cancel URLs are required" });
      }
      
      const stripe = getStripe();
      
      // Calculate total booking value for fee calculation
      const totalBookingValue = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
      
      if (totalBookingValue <= 0) {
        return res.status(400).json({ error: "Total booking value must be greater than 0" });
      }
      
      // Calculate application fee (Platform takes X%)
      // Example: $100 booking * 0.15 = $15.00 fee
      const applicationFeeAmount = Math.round(totalBookingValue * feeTier * 100);

      // Determine the actual amount to charge in this session
      // If it's a deposit, we only charge the depositAmount
      // Otherwise, we charge the full total
      const amountToCharge = isDeposit ? depositAmount : totalBookingValue;

      const lineItems = items.map((item: any) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name + (isDeposit ? " (Deposit)" : ""),
            description: item.description || "",
          },
          unit_amount: isDeposit 
            ? Math.round((depositAmount / items.length) * 100)
            : Math.round(item.price * 100),
        },
        quantity: item.quantity,
      }));

      console.log(`[Stripe] Creating checkout session`);
      console.log(`- Total Value: ${totalBookingValue}`);
      console.log(`- Charging Now: ${amountToCharge}`);
      console.log(`- Platform Fee (${feeTier * 100}%): ${applicationFeeAmount / 100}`);
      console.log(`- Destination: ${braiderStripeAccountId || "Platform (Default)"}`);

      // Build payment intent data with optional Connect transfer
      const paymentIntentData: any = {
        metadata: {
          ...metadata,
          customerId: customerId || "",
          isDeposit: isDeposit.toString(),
        },
      };
      
      // Add Connect transfer data if braider has a Stripe account
      if (braiderStripeAccountId) {
        paymentIntentData.application_fee_amount = applicationFeeAmount;
        paymentIntentData.transfer_data = {
          destination: braiderStripeAccountId,
        };
      }

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        ...(braiderStripeAccountId ? { payment_intent_data: paymentIntentData } : {}),
        metadata: {
          ...metadata,
          customerId: customerId || "",
          isDeposit: isDeposit.toString(),
        },
      });
      
      res.json({ 
        id: session.id,
        url: session.url,
        calculation: {
          totalValue: totalBookingValue,
          chargeAmount: amountToCharge,
          platformFee: applicationFeeAmount / 100,
          braiderEarnings: (amountToCharge - (applicationFeeAmount / 100))
        }
      });
    } catch (error: any) {
      console.error("Checkout error:", error);
      const statusCode = error.statusCode || 500;
      res.status(statusCode).json({ 
        error: error.message || "Failed to create checkout session",
        type: error.type || "stripe_error"
      });
    }
  });

  // Braider Stats Endpoint
  app.get("/api/braider/stats/:id", (req, res) => {
    const { id } = req.params;
    console.log(`[Stats] Fetching stats for braider ${id}`);
    
    // Mock stats for the dashboard
    res.json({
      totalEarnings: 4250.00,
      pendingPayouts: 850.00,
      completedBookings: 24,
      productCommissions: 125.50,
      topStyles: [
        { name: "Knotless Braids", count: 12 },
        { name: "Box Braids", count: 8 },
        { name: "Cornrows", count: 4 }
      ],
      monthlyGrowth: 0.15 // 15% growth
    });
  });

  // Product Management (Mocked)
  app.get("/api/products", (req, res) => {
    // In a real app, we'd fetch from Firestore
    res.json({
      products: [
        { id: 'p1', name: 'Edge Control Supreme', category: 'care', price: 18, brand: 'BraidBoss Pro' },
        { id: 'p2', name: 'Professional Braid Rack', category: 'tools', price: 45, brand: 'HTCJ Tools' },
        { id: 'p3', name: 'Pre-Stretched Kanekalon', category: 'hair', price: 7, brand: 'X-Pression' }
      ]
    });
  });

  // Paperclip.ing Orchestration Endpoint
  app.post("/api/paperclip", (req, res) => {
    const { agentId, action } = req.body;
    console.log(`[Paperclip] Agent ${agentId} performing action: ${action}`);
    
    res.json({
      status: "success",
      heartbeat: {
        timestamp: new Date().toISOString(),
        agentId,
        action,
        result: `Successfully executed ${action} for BraidBoss fleet.`
      }
    });
  });

  // Gemini AI Chat Proxy Endpoint
  app.post("/api/chat", async (req, res) => {
    const { message, history = [], systemPrompt } = req.body;
    
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required and must be a string" });
    }
    
    try {
      const ai = getGenAI();
      
      // Build conversation context from history
      let contents: any[] = history.map((msg: { role: string; text: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }]
      }));
      
      // Add current message
      contents.push({
        role: "user",
        parts: [{ text: message }]
      });
      
      const result = await ai.models.generateContent({
        model: "gemini-2.0-flash",
        contents,
        config: {
          systemInstruction: systemPrompt || "You are BraidBoss AI assistant, helping hair braiders with their business questions. Be helpful, professional, and culturally aware."
        }
      });
      
      const text = result.text || "";
      
      res.json({ 
        response: text,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error("Gemini AI error:", error);
      
      // Handle specific Gemini API errors
      if (error.message?.includes("quota")) {
        return res.status(429).json({ 
          error: "AI quota exceeded. Please try again later.",
          type: "quota_exceeded"
        });
      }
      
      res.status(500).json({ 
        error: error.message || "Failed to generate AI response",
        type: "ai_error"
      });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
