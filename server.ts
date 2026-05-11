import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Stripe from "stripe";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let stripeClient: Stripe | null = null;

function getStripe(): Stripe {
  if (!stripeClient) {
    const key = process.env.STRIPE_SECRET_KEY || "sk_test_mock_key";
    stripeClient = new Stripe(key);
  }
  return stripeClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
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
      depositAmount = 0
    } = req.body;
    
    try {
      const stripe = getStripe();
      
      // Calculate total booking value for fee calculation
      const totalBookingValue = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
      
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
            description: item.description,
          },
          unit_amount: isDeposit 
            ? Math.round((depositAmount / items.length) * 100) // Distribute deposit across items for line item clarity
            : Math.round(item.price * 100),
        },
        quantity: item.quantity,
      }));

      console.log(`[Stripe] Creating checkout session`);
      console.log(`- Total Value: $${totalBookingValue}`);
      console.log(`- Charging Now: $${amountToCharge}`);
      console.log(`- Platform Fee (${feeTier * 100}%): $${applicationFeeAmount / 100}`);
      console.log(`- Destination: ${braiderStripeAccountId || "Platform (Default)"}`);

      // In a real implementation:
      /*
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: successUrl,
        cancel_url: cancelUrl,
        payment_intent_data: {
          application_fee_amount: applicationFeeAmount,
          transfer_data: {
            destination: braiderStripeAccountId,
          },
        },
      });
      */
      
      res.json({ 
        id: "cs_test_" + Math.random().toString(36).substr(2, 9),
        url: successUrl,
        calculation: {
          totalValue: totalBookingValue,
          chargeAmount: amountToCharge,
          platformFee: applicationFeeAmount / 100,
          braiderEarnings: (amountToCharge - (applicationFeeAmount / 100))
        }
      });
    } catch (error) {
      console.error("Checkout error:", error);
      res.status(500).json({ error: "Failed to create checkout session" });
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
