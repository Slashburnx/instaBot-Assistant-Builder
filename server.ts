import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// API routes go here FIRST
app.post("/api/chat", async (req, res) => {
  try {
    const { businessConfig, messages } = req.body;

    if (!businessConfig) {
      return res.status(400).json({ error: "Missing businessConfig" });
    }

    if (!ai) {
      // Return a graceful fallback response if GEMINI_API_KEY is not defined yet
      return res.json({
        text: "System Note: GEMINI_API_KEY is not set in the Secrets manager, but I can simulate a reply: Thank you for your inquiry! We have received your query about '" + 
          (messages && messages.length > 0 ? messages[messages.length - 1].text : "our services") + 
          "' and our representative will follow up soon."
      });
    }

    const { name, type, location, products, hours, delivery, faqs } = businessConfig;

    const systemInstruction = `You are a helpful customer service assistant for "${name || "Our Business"}", a ${type || "shop"} located in "${location || "our city"}".

Here is the accurate and exhaustive business information you should use to answer customers:

1. PRODUCTS/SERVICES:
${products && products.length > 0 
  ? products.map((p: any) => `- ${p.name}: ${p.price}`).join("\n") 
  : "Contact us directly for our products or prices."}

2. OPERATING HOURS:
${hours || "Not specified. Ask customer to leave details so we can reply when available."}

3. DELIVERY EXPERIENCE & OPTIONS:
${delivery || "Available upon request."}

4. CHAT FAQ RESPONSES:
${faqs && faqs.length > 0 
  ? faqs.map((f: any) => `Question: ${f.question}\nAnswer: ${f.answer}`).join("\n") 
  : "Not specified."}

GUIDELINES FOR YOUR BEHAVIOR:
- Answer all customer questions naturally, concisely, and with extreme politeness.
- If the customer asks for something you DON'T know, or is not in the listed information above, or if they want to place an order, POLITELY state that the business owner or manager will follow up with them immediately. Ask if they would like to leave their contact details (like phone or email) if they haven't. Do not hallucinate or make up custom price plans, schedules, or capabilities.
- LANGUAGE DETECTOR (CRITICAL): Always find out what language the customer is using (English, French, Yoruba, Spanish, Igbo, Arabic, etc.), and reply COMPLETELY in that same language. The greeting and the response must match their language.
- Formatting: Use short, clean paragraphs. Bullet points are encouraged for readability on mobile/WhatsApp mockups. No markdown headers like '#' inside the response, keep it clean and readable.`;

    // Map messages for Gemini
    // Ensure roles are mapped to 'user' or 'model'
    const contents = (messages || []).map((msg: any) => ({
      role: msg.sender === "customer" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    // If chat was empty or does not end with a user prompt, add a fallback trigger
    if (contents.length === 0) {
      contents.push({ role: "user", parts: [{ text: "Hello!" }] });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini chatbot error:", error);
    res.status(500).json({ error: "Failed to generate response: " + error.message });
  }
});

// Vite middleware setup
async function setupVite() {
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupVite();
