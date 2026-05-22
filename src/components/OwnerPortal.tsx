import { useState } from "react";
import { BusinessConfig, Product, FAQ, ChatSession } from "../types";
import { sampleBusinesses } from "../sampleData";
import {
  Store,
  Plus,
  Trash2,
  Clock,
  Truck,
  HelpCircle,
  Copy,
  Sparkles,
  Bot,
  Layers,
  CheckCircle2,
  ChevronRight,
  MessageSquareCode,
  AlertCircle,
  Users
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface OwnerPortalProps {
  config: BusinessConfig;
  onConfigChange: (newConfig: BusinessConfig) => void;
  onSimulateCustomer: (mode: "web" | "whatsapp") => void;
  activeSessions: ChatSession[];
  onResolveSession: (sessionId: string) => void;
}

export default function OwnerPortal({
  config,
  onConfigChange,
  onSimulateCustomer,
  activeSessions,
  onResolveSession
}: OwnerPortalProps) {
  const [activeTab, setActiveTab] = useState<"onboarding" | "products" | "delivery_faq" | "inbox">("onboarding");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedNumber, setCopiedNumber] = useState(false);

  // Form states
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");

  const loadPreset = (presetId: string) => {
    const preset = sampleBusinesses.find((b) => b.id === presetId);
    if (preset) {
      onConfigChange(JSON.parse(JSON.stringify(preset)));
    }
  };

  const handleInputChange = (field: keyof BusinessConfig, value: string) => {
    onConfigChange({
      ...config,
      [field]: value,
    });
  };

  const addProduct = () => {
    if (!productName.trim() || !productPrice.trim()) return;
    const newProduct: Product = {
      id: "prod-" + Date.now(),
      name: productName.trim(),
      price: productPrice.trim(),
    };
    onConfigChange({
      ...config,
      products: [...config.products, newProduct],
    });
    setProductName("");
    setProductPrice("");
  };

  const deleteProduct = (id: string) => {
    onConfigChange({
      ...config,
      products: config.products.filter((p) => p.id !== id),
    });
  };

  const addFAQ = () => {
    if (!faqQuestion.trim() || !faqAnswer.trim()) return;
    const newFAQ: FAQ = {
      id: "faq-" + Date.now(),
      question: faqQuestion.trim(),
      answer: faqAnswer.trim(),
    };
    onConfigChange({
      ...config,
      faqs: [...config.faqs, newFAQ],
    });
    setFaqQuestion("");
    setFaqAnswer("");
  };

  const deleteFAQ = (id: string) => {
    onConfigChange({
      ...config,
      faqs: config.faqs.filter((f) => f.id !== id),
    });
  };

  const handleCopyText = (text: string, type: "link" | "number") => {
    navigator.clipboard.writeText(text);
    if (type === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    }
  };

  const shareableUrl = `${window.location.protocol}//${window.location.host}/chat/${config.id || "simulation"}`;
  const whatsappNumber = "+234 812 345 6789";

  const leadsNeedAttention = activeSessions.filter((s) => s.status === "pending_followup");

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full overflow-hidden" id="owner-portal-card">
      {/* Header and Quick Presets */}
      <div className="p-6 bg-slate-50/50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1 px-2.5 bg-emerald-50 text-emerald-700 font-medium text-xs rounded-full">Owner Portal</span>
            <div className="flex items-center gap-1 text-slate-400 text-xs">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Live Sync Enabled
            </div>
          </div>
          <h1 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
            <Store className="w-5 h-5 text-vibrant-coral" />
            Chatbot Setup Wizard
          </h1>
          <p className="text-sm text-slate-500">Configure your business details to fuel your dynamic chatbot instantly.</p>
        </div>

        {/* Quick presets */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-slate-400">Load High-Fidelity Presets:</span>
          <div className="flex flex-wrap gap-1.5">
            {sampleBusinesses.map((b) => (
              <button
                key={b.id}
                onClick={() => loadPreset(b.id)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border font-medium transition-all ${
                  config.id === b.id
                    ? "bg-vibrant-coral border-vibrant-coral text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                }`}
                id={`preset-btn-${b.id}`}
              >
                {b.name.split(" ")[0]} 🏷️
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-100 bg-white sticky top-0 z-10 px-4">
        {[
          { id: "onboarding", label: "1. Core Information", icon: Store },
          { id: "products", label: "2. Products & Prices", icon: Layers },
          { id: "delivery_faq", label: "3. Delivery & FAQs", icon: HelpCircle },
          {
            id: "inbox",
            label: "Human Inbox",
            icon: Users,
            badge: leadsNeedAttention.length > 0 ? leadsNeedAttention.length : undefined
          }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3.5 text-xs font-semibold border-b-2 tracking-wide transition-all ${
                isActive
                  ? "border-vibrant-coral text-vibrant-coral font-bold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
              id={`tab-btn-${tab.id}`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-vibrant-coral" : "text-slate-400"}`} />
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span className="ml-1 px-1.5 py-0.5 bg-rose-500 text-white font-mono text-[10px] rounded-full animate-bounce">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Form Content Scrollable Area */}
      <div className="flex-1 p-6 overflow-y-auto bg-slate-50/25">
        <AnimatePresence mode="wait">
          {activeTab === "onboarding" && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={config.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="e.g. Ankara Fabric Palace"
                    className="w-full text-slate-800 font-medium vibrant-input text-sm"
                    id="input-business-name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Business Type / Industry
                  </label>
                  <input
                    type="text"
                    value={config.type}
                    onChange={(e) => handleInputChange("type", e.target.value)}
                    placeholder="e.g. Boutique, Bakery, Repair Shop"
                    className="w-full text-slate-800 font-medium vibrant-input text-sm"
                    id="input-business-type"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Storefront Location / Physical Address
                </label>
                <input
                  type="text"
                  value={config.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  placeholder="e.g. Balogun Market, Lagos Island or 'Fully Online Store'"
                  className="w-full text-slate-800 font-medium vibrant-input text-sm"
                  id="input-business-location"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Operating Hours
                </label>
                <textarea
                  value={config.hours}
                  onChange={(e) => handleInputChange("hours", e.target.value)}
                  placeholder="e.g. Monday to Friday 8:00 AM - 6:00 PM, Saturday 10:00 AM - 4:00 PM. Closed on Sundays."
                  rows={2}
                  className="w-full text-slate-800 font-medium vibrant-input text-sm resize-none"
                  id="input-business-hours"
                />
              </div>

              <div className="p-4 bg-vibrant-yellow/15 rounded-2xl border border-vibrant-yellow/30 flex gap-3.5">
                <div className="p-2.5 bg-vibrant-coral text-white rounded-xl h-fit">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 mb-0.5">Instant AI Generation</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    No template deployment wait! Any modifications made in these forms are instantly embedded in the customer session. Go ahead and click "Simulate Web Widget" or "Simulate WhatsApp" to run real-time queries!
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "products" && (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-6"
            >
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl">
                <h3 className="text-xs font-bold text-slate-705 uppercase tracking-wide mb-3">Add Product or Service</h3>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-7">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Product/Service Name
                    </label>
                    <input
                      type="text"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="e.g. 6-Yards Premium Ankara Roll"
                      className="w-full text-slate-800 font-medium px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-vibrant-coral/20 focus:outline-none"
                      id="input-product-name"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Price with Currency (₦ or $)
                    </label>
                    <input
                      type="text"
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      placeholder="e.g. ₦35,000"
                      className="w-full text-slate-800 font-medium px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-vibrant-coral/20 focus:outline-none"
                      id="input-product-price"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      onClick={addProduct}
                      className="w-full vibrant-btn py-2 text-white font-medium rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer transition-all"
                      id="add-product-btn"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  Current Menu / Price List ({config.products.length})
                </h3>
                {config.products.length === 0 ? (
                  <div className="text-center p-8 bg-dashed border border-slate-200 rounded-xl text-slate-400 text-xs pt-8">
                    No products/services configured yet. Add one above or load a sample preset!
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden bg-white">
                    {config.products.map((item) => (
                      <div key={item.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50/50">
                        <div className="flex-1 pr-4">
                          <p className="font-semibold text-slate-800">{item.name}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-mono font-bold text-vibrant-coral bg-vibrant-coral/10 px-2.5 py-0.5 rounded-md">
                            {item.price}
                          </span>
                          <button
                            onClick={() => deleteProduct(item.id)}
                            className="text-slate-400 hover:text-rose-500 p-1 rounded-md transition-colors"
                            id={`del-prod-${item.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "delivery_faq" && (
            <motion.div
              key="delivery_faq"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-vibrant-coral" />
                  Delivery & Nationwide Shipping Information
                </label>
                <textarea
                  value={config.delivery}
                  onChange={(e) => handleInputChange("delivery", e.target.value)}
                  placeholder="How do you handle delivery? Specify costs for flat rates, interstate shipping, dispatch times, Bolt/Uber deliveries, and free delivery thresholds."
                  rows={3}
                  className="w-full text-slate-800 font-medium vibrant-input text-sm resize-none"
                  id="input-business-delivery"
                />
              </div>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  Add custom Frequently Asked Question (FAQ)
                </h3>
                <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Customer Question
                    </label>
                    <input
                      type="text"
                      value={faqQuestion}
                      onChange={(e) => setFaqQuestion(e.target.value)}
                      placeholder="e.g. Do you accept installments?"
                      className="w-full text-slate-800 font-medium px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-vibrant-coral/20 focus:outline-none"
                      id="input-faq-question"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                      Our Helpful Answer
                    </label>
                    <textarea
                      value={faqAnswer}
                      onChange={(e) => setFaqAnswer(e.target.value)}
                      placeholder="e.g. Yes! You can pay a 50% deposit to secure the fabric and tailoring slot, with the balance due before dispatch."
                      rows={2}
                      className="w-full text-slate-800 font-medium px-3.5 py-2 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-vibrant-coral/20 focus:outline-none resize-none"
                      id="input-faq-answer"
                    />
                  </div>
                  <button
                    onClick={addFAQ}
                    className="px-5 py-2.5 vibrant-btn rounded-xl text-xs flex items-center gap-1 cursor-pointer transition-all"
                    id="add-faq-btn"
                  >
                    <Plus className="w-3.5 h-3.5" /> Save New FAQ Rule
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  Saved FAQ Knowledge ({config.faqs.length})
                </h3>
                {config.faqs.length === 0 ? (
                  <div className="text-center p-8 bg-dashed border border-slate-200 rounded-xl text-slate-400 text-xs">
                    No FAQs added. The chatbot will rely purely on products and general details.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {config.faqs.map((faq) => (
                      <div key={faq.id} className="p-3 bg-white border border-slate-100 rounded-xl text-xs relative group">
                        <p className="font-semibold text-slate-900 mb-1 flex items-start gap-1">
                          <span className="text-vibrant-coral font-bold font-display">Q:</span> {faq.question}
                        </p>
                        <p className="text-slate-600 text-[11px] leading-relaxed pl-3.5">{faq.answer}</p>
                        <button
                          onClick={() => deleteFAQ(faq.id)}
                          className="absolute top-2 right-2 text-slate-300 hover:text-rose-500 p-1 cursor-pointer transition opacity-15 hover:opacity-100 focus:opacity-100 md:opacity-0 md:group-hover:opacity-100"
                          id={`del-faq-${faq.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "inbox" && (
            <motion.div
              key="inbox"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
            >
              <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-1 text-indigo-200">
                      <Users className="w-4 h-4 text-emerald-400" />
                      Human In-the-Loop Inbox
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed max-w-lg">
                      When customers ask complex queries, or trigger "I want to place an order", the AI politely registers their credentials and surfaces the chat here. You can step in, read history, and "resolve" the lead.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <span className="p-2 py-1 bg-white/10 rounded-lg text-xs font-medium text-slate-200 border border-white/10">
                      Total Leads: {activeSessions.length}
                    </span>
                  </div>
                </div>
              </div>

              {activeSessions.length === 0 ? (
                <div className="text-center p-12 bg-white border border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 text-xs">
                  <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="font-medium text-slate-500 mb-1">Your Human inbox is currently empty</p>
                  <p className="text-slate-400">Simulate a customer chat, ask something custom, or leave details to trigger!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeSessions.map((session) => {
                    const isPending = session.status === "pending_followup";
                    const lastMessage = session.messages[session.messages.length - 1]?.text || "No messages";

                    return (
                      <div
                        key={session.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isPending
                            ? "border-rose-100 bg-rose-50/20"
                            : "border-slate-100 bg-white"
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-emerald-200"></span>
                            <h4 className="font-semibold text-slate-900 text-sm">
                              {session.customerName || "Anonymous Customer"}
                            </h4>
                            <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-mono">
                              ID: {session.id.slice(-6)}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {isPending ? (
                              <span className="flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-full border border-rose-100">
                                ⚠️ Requires Human Followup
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
                                ✓ Resolved
                              </span>
                            )}

                            {isPending && (
                              <button
                                onClick={() => onResolveSession(session.id)}
                                className="text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-3 py-1 rounded-lg cursor-pointer transition"
                                id={`resolve-btn-${session.id}`}
                              >
                                Mark Resolved
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Recent chat log preview */}
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 label-trans">
                            Recent Dialog Log
                          </p>
                          <div className="space-y-1 max-h-36 overflow-y-auto font-mono text-xs text-slate-600 pr-2">
                            {session.messages.map((m) => (
                              <div key={m.id} className="grid grid-cols-12 gap-1 py-0.5">
                                <span className={`col-span-3 font-semibold ${m.sender === "customer" ? "text-indigo-600" : "text-emerald-600"}`}>
                                  {m.sender === "customer" ? "User:" : "AI:"}
                                </span>
                                <span className="col-span-9 text-slate-700 select-all">{m.text}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Shareable / Simulator Quick Links Footer */}
      <div className="p-5 bg-slate-50 border-t border-slate-100">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-3 flex items-center gap-1.5">
          <MessageSquareCode className="w-4 h-4 text-emerald-600" />
          Test Shared Channels (Instantly Live)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Channel 1: Mobile Web Widget Link */}
          <div className="p-3.5 bg-white border border-slate-150 rounded-xl flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold text-indigo-600 uppercase bg-indigo-50 px-2 py-0.5 rounded-md">
                  Web Link Channel
                </span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              </div>
              <p className="text-xs font-semibold text-slate-800 mb-1">Shareable Customer Chatbot URL</p>
              <p className="text-[11px] text-slate-400 line-clamp-1 border border-slate-100 bg-slate-50 p-1 px-2 rounded font-mono">
                {shareableUrl}
              </p>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleCopyText(shareableUrl, "link")}
                className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium py-1.5 rounded-lg text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
                id="copy-link-btn"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedLink ? "Copied!" : "Copy Link"}
              </button>
              <button
                onClick={() => onSimulateCustomer("web")}
                className="flex-1 vibrant-btn py-1.5 rounded-lg text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all shadow-sm"
                id="simulate-web-btn"
              >
                <Bot className="w-3.5 h-3.5 text-white" /> Simulate Widget
              </button>
            </div>
          </div>

          {/* Channel 2: WhatsApp Number Simulation */}
          <div className="p-3.5 bg-white border border-slate-150 rounded-xl flex flex-col justify-between group">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 px-2 py-0.5 rounded-md">
                  WhatsApp Gateway
                </span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              </div>
              <p className="text-xs font-semibold text-slate-800 mb-1">Simulated WhatsApp Business Line</p>
              <p className="text-[11px] text-slate-400 line-clamp-1 border border-emerald-100/30 bg-emerald-50/20 p-1 px-2 rounded font-mono text-emerald-800">
                {whatsappNumber}
              </p>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleCopyText(whatsappNumber, "number")}
                className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium py-1.5 rounded-lg text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
                id="copy-number-btn"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedNumber ? "Copied!" : "Copy Number"}
              </button>
              <button
                onClick={() => onSimulateCustomer("whatsapp")}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-1.5 rounded-lg text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-all shadow-sm"
                id="simulate-wa-btn"
              >
                <MessageSquareCode className="w-3.5 h-3.5" /> Simulate WA Chat
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
