import React, { useState, useRef, useEffect } from "react";
import { BusinessConfig, Message, ChatSession } from "../types";
import {
  Send,
  MessageCircle,
  HelpCircle,
  ArrowRight,
  User,
  RefreshCw,
  Sparkles,
  Smile,
  Phone,
  Video,
  MoreVertical,
  CheckCheck,
  UserCheck,
  Globe
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CustomerSimulatorProps {
  config: BusinessConfig;
  mode: "web" | "whatsapp";
  onNewSessionCreated: (session: ChatSession) => void;
  onUpdateSessionMessages: (sessionId: string, messages: Message[]) => void;
  activeSessions: ChatSession[];
  currentSessionId: string | null;
  setCurrentSessionId: (id: string | null) => void;
}

export default function CustomerSimulator({
  config,
  mode,
  onNewSessionCreated,
  onUpdateSessionMessages,
  activeSessions,
  currentSessionId,
  setCurrentSessionId
}: CustomerSimulatorProps) {
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Guest onboarding info if ordering
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [showOrderOnboarding, setShowOrderOnboarding] = useState(false);
  const [isOrderRegistered, setIsOrderRegistered] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Find or create current chat session
  const currentSession = activeSessions.find((s) => s.id === currentSessionId);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentSession?.messages, isTyping]);

  // Ensure there is at least a welcoming message when the session starts
  useEffect(() => {
    if (!currentSessionId) {
      startNewSession();
    }
  }, [currentSessionId, config.id]);

  const startNewSession = (customName?: string) => {
    const trackingId = "sess-" + Date.now();
    const newSession: ChatSession = {
      id: trackingId,
      customerName: customName || guestName || "Customer Guest",
      businessId: config.id,
      messages: [
        {
          id: "welcome-1",
          sender: "assistant",
          text: `Hello! 👋 Welcome to **${config.name || "our storefront"}**. My name is ${config.name ? config.name.split(" ")[0] : "AI"} Assistant!\n\nI can answer questions about our **products, pricing, delivery options, and operating hours** instantly. How can I help you today?`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ],
      lastUpdated: new Date().toISOString(),
      status: "resolved",
    };
    onNewSessionCreated(newSession);
    setCurrentSessionId(trackingId);
    setShowOrderOnboarding(false);
    setIsOrderRegistered(false);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || !currentSession) return;

    setErrorText(null);
    const timestamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const userMessage: Message = {
      id: "msg-user-" + Date.now(),
      sender: "customer",
      text: textToSend,
      timestamp,
    };

    const updatedMessages = [...currentSession.messages, userMessage];
    onUpdateSessionMessages(currentSession.id, updatedMessages);
    setInputText("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessConfig: config,
          messages: updatedMessages,
        }),
      });

      if (!response.ok) {
        throw new Error("Chat server error. Verify if Gemini API key is configured.");
      }

      const data = await response.json();
      setIsTyping(false);

      const assistantMessage: Message = {
        id: "msg-ai-" + Date.now(),
        sender: "assistant",
        text: data.text || "I am processing your query. Please hold.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      onUpdateSessionMessages(currentSession.id, finalMessages);

      // Check if standard helper keywords indicating checkout/help triggers are matched
      // e.g. "place an order", "contact owner", "human follow up", "unregistered price", etc.
      // Or if Gemini's answer includes follow up indicators, mark session as pending_followup to show in owner inbox
      const textLower = textToSend.toLowerCase();
      const answerLower = (data.text || "").toLowerCase();

      const requiresFollowup =
        textLower.includes("order") ||
        textLower.includes("buy") ||
        textLower.includes("human") ||
        textLower.includes("follow up") ||
        textLower.includes("owner") ||
        textLower.includes("installments") ||
        answerLower.includes("follow up") ||
        answerLower.includes("representative") ||
        answerLower.includes("owner");

      if (requiresFollowup && currentSession.status === "resolved") {
        // Trigger lead onboarding optionally
        setShowOrderOnboarding(true);
      }
    } catch (err: any) {
      console.error(err);
      setIsTyping(false);
      setErrorText("Error communicating with AI Assistant. Ensure local server build matches instructions.");
    }
  };

  const submitOnboardingLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    if (currentSession) {
      const systemNotification: Message = {
        id: "msg-system-" + Date.now(),
        sender: "assistant",
        text: `✓ **Lead Credentials Logged!**\n\nThank you, **${guestName}** (${guestPhone || "No Phone Passed"}). Your contact credentials have been linked to this chat thread. The shop owner has been alerted to review your recent question.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      const updatedMsgs = [...currentSession.messages, systemNotification];
      onUpdateSessionMessages(currentSession.id, updatedMsgs);

      // Update session's client name and set pending_followup status
      currentSession.customerName = guestName;
      currentSession.status = "pending_followup";
      setIsOrderRegistered(true);
      setTimeout(() => {
        setShowOrderOnboarding(false);
      }, 3500);
    }
  };

  // Instant prewritten test queries
  const presetQueries = [
    { label: "📍 Deliver to Lagos?", text: "Do you deliver to Lagos?" },
    { label: "💰 Ankara Fabrics price?", text: `How much is the ankara fabric?` },
    { label: "🕒 Open on Sundays?", text: "Are you open on Sundays?" },
    { label: "💳 Place an Order", text: "I want to place an order now" },
    { label: "🌐 French Test", text: "Avez-vous des agbada?" },
    { label: "🌍 Yoruba Test", text: "E nle o, se e ma n si l'ojo isimi?" }
  ];

  return (
    <div className="flex flex-col h-full overflow-hidden" id="customer-simulator-card">
      {/* Simulation Header */}
      <div className="p-4 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="p-1.5 bg-vibrant-coral/10 text-vibrant-coral rounded-lg">
            <Globe className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-slate-705 uppercase tracking-wider">
              Simulation Channel: <span className="text-vibrant-coral">{mode === "whatsapp" ? "WhatsApp Business" : "Mobile Web Widget"}</span>
            </h3>
            <p className="text-[11px] text-slate-500">Dual language detection powered by Gemini AI</p>
          </div>
        </div>

        <button
          onClick={() => startNewSession()}
          className="flex items-center gap-1 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-600 cursor-pointer transition"
          id="btn-restart-conv"
        >
          <RefreshCw className="w-3 h-3" /> Reset Session
        </button>
      </div>

      {mode === "whatsapp" ? (
        /* WHATSAPP CONTAINER */
        <div className="flex-1 flex flex-col bg-[#efeae2] relative overflow-hidden h-full">
          {/* WhatsApp Web Brand Header */}
          <div className="bg-[#075e54] text-white p-3 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-700 rounded-full flex items-center justify-center font-bold text-white relative shadow-sm">
                {config.name ? config.name[0] : "B"}
                <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 border border-[#075e54] rounded-full animate-ping"></span>
                <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 border border-[#075e54] rounded-full"></span>
              </div>
              <div>
                <h4 className="font-semibold text-sm leading-tight flex items-center gap-1.5">
                  {config.name || "Business Chatbot"}
                  <span className="text-[10px] bg-slate-900/35 border border-white/20 px-1.5 py-0.5 rounded text-slate-200 font-mono scale-[0.9]">
                    Verified
                  </span>
                </h4>
                <p className="text-xs text-emerald-100/80 mt-0.5">WhatsApp Business Account • Online</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-emerald-100/80">
              <Phone className="w-4 h-4 cursor-pointer hover:text-white" />
              <Video className="w-4 h-4 cursor-pointer hover:text-white" />
              <MoreVertical className="w-4 h-4 cursor-pointer hover:text-white" />
            </div>
          </div>

          <div className="p-2.5 bg-[#ffe2b5] text-[#2c271e] text-[11px] text-center border-b border-[#ffd493]/30 leading-snug flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            Messages are end-to-end simulated. Responses generate instantly in English and native dialects.
          </div>

          {/* WhatsApp Conversation Thread Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 max-h-[460px]">
            {currentSession &&
              currentSession.messages.map((m) => {
                const isUser = m.sender === "customer";
                return (
                  <div
                    key={m.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-xl px-3.5 py-2 text-xs shadow-sm relative ${
                        isUser
                          ? "bg-[#d9fdd3] text-[#303030] rounded-tr-none"
                          : "bg-white text-slate-800 rounded-tl-none border border-slate-100"
                      }`}
                    >
                      {/* Dynamic simple Markdown layout logic */}
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {m.text.split("**").map((part, k) => (k % 2 === 1 ? <strong key={k}>{part}</strong> : part))}
                      </p>
                      <div className="flex items-center justify-end gap-1 mt-1 text-[9px] text-slate-400 font-mono">
                        <span>{m.timestamp}</span>
                        {isUser && <CheckCheck className="w-3.5 h-3.5 text-sky-500" />}
                      </div>
                    </div>
                  </div>
                );
              })}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white rounded-xl px-4 py-3 rounded-tl-none border border-slate-100">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    <span>Assistant is typing...</span>
                  </div>
                </div>
              </div>
            )}

            {errorText && (
              <div className="p-3 bg-red-50 border border-red-150 rounded-xl text-xs text-red-700 text-center">
                {errorText}
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>
      ) : (
        /* STANDARD WEB WIDGET CONTAINER */
        <div className="flex-1 flex flex-col bg-slate-50 relative overflow-hidden h-full">
          {/* Web Widget Header */}
          <div className="bg-gradient-to-r from-vibrant-coral to-[#e04f16] text-white p-4 shadow-md flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/10 rounded-xl">
                <MessageCircle className="w-5 h-5 text-vibrant-yellow animate-pulse" />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm">{config.name || "Customer Assistant"}</h4>
                <p className="text-[11px] text-white/90">Our smart Assistant answers price, delivery, and open hours 24/7</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[9px] font-bold uppercase py-0.5 px-2 bg-vibrant-yellow text-slate-900 rounded-full border border-vibrant-yellow/20">
                AI Agent Active
              </span>
            </div>
          </div>

          {/* Web Conversation Thread Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 max-h-[460px]">
            {currentSession &&
              currentSession.messages.map((m) => {
                const isUser = m.sender === "customer";
                return (
                  <div
                    key={m.id}
                    className={`flex gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    {!isUser && (
                      <div className="w-7 h-7 rounded-sm bg-vibrant-yellow/20 border border-vibrant-yellow/30 flex items-center justify-center font-bold text-vibrant-coral text-xs shrink-0 mt-0.5">
                        A
                      </div>
                    )}
                    <div
                      className={`max-w-[78%] px-3.5 py-2.5 text-xs ${
                        isUser
                          ? "bg-[#F1F1F1] text-[#333333] rounded-[18px_18px_4px_18px]"
                          : "bg-vibrant-coral text-white rounded-[18px_18px_18px_4px] shadow-sm font-medium"
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {m.text.split("**").map((part, k) => (k % 2 === 1 ? <strong key={k}>{part}</strong> : part))}
                      </p>
                      <p className={`text-[9px] mt-1 font-mono ${isUser ? "text-slate-500 text-right" : "text-white/80"}`}>
                        {m.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}

            {isTyping && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-sm bg-vibrant-yellow/20 border border-vibrant-yellow/30 flex items-center justify-center font-bold text-vibrant-coral text-xs shrink-0">
                  A
                </div>
                <div className="bg-white rounded-2xl p-3 px-4 border border-slate-100 shadow-sm">
                  <div className="flex items-center gap-1.5 text-xs text-vibrant-coral">
                    <span className="w-1.5 h-1.5 bg-vibrant-coral rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-vibrant-coral rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-vibrant-coral rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              </div>
            )}

            {errorText && (
              <div className="p-3 bg-rose-50 border border-rose-150 rounded-xl text-xs text-rose-700 text-center">
                {errorText}
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>
      )}

      {/* LEAD ONBOARDING FORM SHEET FOR PENDING ORDERS OR HUMAN FALLBACKS */}
      <AnimatePresence>
        {showOrderOnboarding && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            className="absolute bottom-16 left-4 right-4 bg-white rounded-2xl shadow-xl p-4 border border-vibrant-yellow/60 z-30"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <UserCheck className="w-5 h-5 text-vibrant-coral animate-bounce" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Submit Customer Inquiry Details
                </h4>
              </div>
              <button
                onClick={() => setShowOrderOnboarding(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>
            <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
              You asked about matching custom orders, pricing installments, or expressed intent to purchase! Enter details so the business manager can follow up with you.
            </p>

            <form onSubmit={submitOnboardingLead} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full text-slate-800 font-medium px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-vibrant-coral/20 focus:outline-none"
                    id="input-guest-name"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="WhatsApp Phone"
                    className="w-full text-slate-800 font-medium px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-vibrant-coral/20 focus:outline-none"
                    id="input-guest-phone"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isOrderRegistered}
                  className="flex-1 vibrant-btn py-2 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition disabled:opacity-50"
                  id="submit-lead-btn"
                >
                  {isOrderRegistered ? "credentials logged! ✓" : "Connect with Business Representative"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clickable Preconfigured Questions */}
      <div className="p-3 bg-slate-50 border-t border-slate-150">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-vibrant-coral" /> Click to Simulate Customer Question Instantly:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {presetQueries.map((q, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(q.text)}
              className="text-[10px] bg-white hover:bg-vibrant-coral/10 border border-slate-200 text-slate-700 hover:text-vibrant-coral font-semibold px-2.5 py-1.5 rounded-lg transition-all cursor-pointer flex items-center"
              id={`pre-query-${i}`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* Message Input Form Footer */}
      <div className={`p-3 ${mode === "whatsapp" ? "bg-[#f0f2f5]" : "bg-white"} border-t border-slate-150`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="flex items-center gap-2"
        >
          {mode === "whatsapp" && <Smile className="w-5 h-5 text-slate-500 hover:text-slate-600 cursor-pointer shrink-0" />}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              mode === "whatsapp" ? "Type a WhatsApp inquiry..." : "Type your message to the business..."
            }
            className={`flex-1 px-3.5 py-2 text-xs rounded-xl focus:outline-none focus:ring-1 ${
              mode === "whatsapp"
                ? "bg-white border-none focus:ring-emerald-500 placeholder-slate-400"
                : "bg-slate-50 border-2 border-slate-200 focus:border-vibrant-coral/80 placeholder-slate-400"
            }`}
            id="chat-input-field"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className={`p-2.5 rounded-xl text-white transition-all transform hover:scale-105 active:scale-95 disabled:opacity-40 shrink-0 ${
              mode === "whatsapp" ? "bg-[#00a884] hover:bg-[#008f72]" : "vibrant-btn py-2 text-xs"
            }`}
            id="chat-submit-btn"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
