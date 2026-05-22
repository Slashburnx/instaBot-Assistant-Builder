import { useState, useEffect } from "react";
import { BusinessConfig, ChatSession } from "./types";
import { sampleBusinesses } from "./sampleData";
import OwnerPortal from "./components/OwnerPortal";
import CustomerSimulator from "./components/CustomerSimulator";
import {
  Sparkles,
  Bot,
  Store,
  Compass,
  Layout,
  Instagram,
  Heart,
  Smartphone,
  CheckCircle,
  HelpCircle,
  Clock,
  ExternalLink,
  MessageSquare
} from "lucide-react";

export default function App() {
  // Load default business preset or from locale
  const [config, setConfig] = useState<BusinessConfig>(() => {
    const saved = localStorage.getItem("assistant_builder_config");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return JSON.parse(JSON.stringify(sampleBusinesses[0])); // Ankara Boutique default
  });

  const [simMode, setSimMode] = useState<"web" | "whatsapp">("whatsapp");
  
  // Simulated chat sessions
  const [activeSessions, setActiveSessions] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("assistant_builder_sessions");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return [];
  });

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Sync back to localstorage
  useEffect(() => {
    localStorage.setItem("assistant_builder_config", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem("assistant_builder_sessions", JSON.stringify(activeSessions));
  }, [activeSessions]);

  const handleConfigChange = (newConfig: BusinessConfig) => {
    setConfig(newConfig);
  };

  const handleNewSessionCreated = (session: ChatSession) => {
    setActiveSessions((prev) => [session, ...prev]);
  };

  const handleUpdateSessionMessages = (sessionId: string, messages: any[]) => {
    setActiveSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, messages, lastUpdated: new Date().toISOString() } : s))
    );
  };

  const handleResolveSession = (sessionId: string) => {
    setActiveSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: "resolved" } : s))
    );
  };

  const handleTriggerSimulate = (mode: "web" | "whatsapp") => {
    setSimMode(mode);
    // Restart session or focus on last to simulate fresh navigation
    const currentForBusiness = activeSessions.find((s) => s.businessId === config.id);
    if (currentForBusiness) {
      setCurrentSessionId(currentForBusiness.id);
    } else {
      setCurrentSessionId(null); // Triggers creation of a fresh chat for the loading config
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans" id="application-container">
      {/* Prime Decorative Header Banner */}
      <header className="bg-white border-b border-slate-100 py-4 px-6 sticky top-0 z-30 shadow-sm" id="global-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand / Human Labels */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-vibrant-coral rounded-xl text-white shadow-md shadow-vibrant-coral/15 relative">
              <Bot className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-vibrant-yellow border-2 border-white rounded-full animate-pulse"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-vibrant-coral bg-vibrant-coral/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  AI Studio Platform
                </span>
                <span className="text-[10px] bg-slate-100 text-slate-500 font-semibold px-2 py-0.5 rounded-full">
                  v1.2 Live
                </span>
              </div>
              <h1 className="text-lg font-display font-medium text-slate-900 tracking-tight font-display">
                InstaBot <span className="font-extrabold text-vibrant-coral">Assistant Builder</span>
              </h1>
            </div>
          </div>

          {/* Quick instructions block */}
          <div className="hidden lg:flex items-center gap-6 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 bg-vibrant-coral/10 text-vibrant-coral rounded-lg flex items-center justify-center font-bold">1</span>
              <span>Input Business Details</span>
            </div>
            <span className="text-slate-200">/</span>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 bg-vibrant-coral/10 text-vibrant-coral rounded-lg flex items-center justify-center font-bold">2</span>
              <span>Test Chatbot instantly</span>
            </div>
            <span className="text-slate-200">/</span>
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 bg-vibrant-coral/10 text-vibrant-coral rounded-lg flex items-center justify-center font-bold">3</span>
              <span>Handoff to Human Inbox</span>
            </div>
          </div>

          {/* Quick Toggle Simulation Channel */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200" id="channel-type-toggle">
            <button
              onClick={() => setSimMode("whatsapp")}
              className={`flex items-center gap-1.5 p-1.5 px-3 rounded-lg text-xs font-semibold tracking-wide transition-all uppercase cursor-pointer ${
                simMode === "whatsapp"
                  ? "bg-white text-emerald-700 shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              id="channel-toggle-wa"
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
              WhatsApp
            </button>
            <button
              onClick={() => setSimMode("web")}
              className={`flex items-center gap-1.5 p-1.5 px-3 rounded-lg text-xs font-semibold tracking-wide transition-all uppercase cursor-pointer ${
                simMode === "web"
                  ? "bg-white text-vibrant-coral shadow-xs font-bold"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              id="channel-toggle-web"
            >
              <MessageSquare className="w-3.5 h-3.5 text-vibrant-coral" />
              Web Bot
            </button>
          </div>

        </div>
      </header>

      {/* Primary Workspace Areas */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6" id="workspace-grid">
        
        {/* LEFT COLUMN: Business Owner Portal Setup (occupies 7 cols on large screens) */}
        <section className="lg:col-span-7 h-full flex flex-col min-h-[500px]">
          <OwnerPortal
            config={config}
            onConfigChange={handleConfigChange}
            onSimulateCustomer={handleTriggerSimulate}
            activeSessions={activeSessions}
            onResolveSession={handleResolveSession}
          />
        </section>

        {/* RIGHT COLUMN: Customer Simulator (occupies 5 cols on large screens) */}
        <section className="lg:col-span-5 flex flex-col h-full sticky top-[80px]">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex-1 flex flex-col h-full overflow-hidden min-h-[500px]">
            {/* Simulation Channel Visual Indicators */}
            <div className="p-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-vibrant-coral opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-vibrant-coral"></span>
                </span>
                <h2 className="text-sm font-display font-bold text-slate-800 flex items-center gap-1.5">
                  Live Chatbot Simulator
                </h2>
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-400">Target Config:</span>
                <span className="font-bold text-vibrant-coral bg-vibrant-coral/10 px-2.5 py-0.5 rounded-lg">
                  {config.name || "Untitled Business"}
                </span>
              </div>
            </div>

            {/* Simulated Frame Component */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <CustomerSimulator
                config={config}
                mode={simMode}
                currentSessionId={currentSessionId}
                setCurrentSessionId={setCurrentSessionId}
                activeSessions={activeSessions}
                onNewSessionCreated={handleNewSessionCreated}
                onUpdateSessionMessages={handleUpdateSessionMessages}
              />
            </div>
          </div>
        </section>

      </main>

      {/* Minimal Footer / Architectural Honesty */}
      <footer className="py-6 border-t border-slate-200/60 bg-white" id="global-footer">
        <div className="max-w-7xl mx-auto px-6 text-center text-xs text-slate-400 flex flex-col sm:flex-row justify-between gap-4">
          <p>© 2026 Customer Service Assistant Platform • Dual-Channel Simulated Ecosystem</p>
          <div className="flex items-center justify-center gap-4">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> UTC: 2026-05-22 13:05
            </span>
            <span>Ref: gemini-3.5-flash-latest</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
