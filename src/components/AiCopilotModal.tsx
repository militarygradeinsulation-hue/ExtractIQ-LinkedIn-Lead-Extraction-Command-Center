import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Search, MapPin, Sparkles, X, ExternalLink, RefreshCw, Terminal, Layers } from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  sources?: { title: string; url: string }[];
  places?: { title: string; url: string }[];
}

interface AiCopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplySearchParams: (titles: string, industries: string, geo: string) => void;
}

export const AiCopilotModal: React.FC<AiCopilotModalProps> = ({
  isOpen,
  onClose,
  onApplySearchParams,
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'search' | 'maps'>('chat');
  const [selectedModel, setSelectedModel] = useState<'gemini-4-hydrogen' | 'gemini-3.1-flash-lite'>('gemini-4-hydrogen');

  // Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! I am **ExtractIQ AI Copilot**. I can formulate high-conversion LinkedIn Sales Navigator search boolean queries, research company leadership via **Google Search Grounding**, or verify freight terminals with **Google Maps Grounding**.\n\nHow can I assist your logistics lead pipeline today?',
      timestamp: Date.now(),
    },
  ]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Search Grounding State
  const [searchQuery, setSearchQuery] = useState('Top 3PL and freight brokerage companies in the US with logistics directors');
  const [searchResult, setSearchResult] = useState<{ text: string; sources: { title: string; url: string }[] } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Maps Grounding State
  const [mapsQuery, setMapsQuery] = useState('Major intermodal freight logistics terminals in Chicago IL and Atlanta GA');
  const [mapsResult, setMapsResult] = useState<{ text: string; places: { title: string; url: string }[] } | null>(null);
  const [isMapping, setIsMapping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  // Send Chat message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: inputPrompt.trim(),
      timestamp: Date.now(),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          messages: nextMessages.map(m => ({ role: m.role, content: m.content })),
          systemInstruction: 'You are ExtractIQ Copilot, an enterprise LinkedIn lead intelligence and data hygiene specialist. Help logistics and transportation recruiters/sales reps refine search criteria, format boolean titles, analyze company structures, and optimize deduplication strategies. Keep responses concise, structured, and actionable.',
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get AI response');

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `msg-${Date.now()}-err`,
          role: 'assistant',
          content: `⚠️ Error communicating with Gemini API: ${err.message}`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Perform Google Search Grounding
  const handleRunSearchGrounding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || isSearching) return;

    setIsSearching(true);
    setSearchResult(null);

    try {
      const response = await fetch('/api/gemini/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: searchQuery.trim() }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Search grounding failed');

      setSearchResult({
        text: data.text,
        sources: data.sources || [],
      });
    } catch (err: any) {
      setSearchResult({
        text: `⚠️ Search Error: ${err.message}`,
        sources: [],
      });
    } finally {
      setIsSearching(false);
    }
  };

  // Perform Google Maps Grounding
  const handleRunMapsGrounding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapsQuery.trim() || isMapping) return;

    setIsMapping(true);
    setMapsResult(null);

    try {
      const response = await fetch('/api/gemini/maps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: mapsQuery.trim() }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Maps grounding failed');

      setMapsResult({
        text: data.text,
        places: data.places || [],
      });
    } catch (err: any) {
      setMapsResult({
        text: `⚠️ Maps Error: ${err.message}`,
        places: [],
      });
    } finally {
      setIsMapping(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-[#161B22] border border-[#2D333B] w-full max-w-3xl rounded-lg shadow-2xl overflow-hidden flex flex-col h-[85vh]">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#2D333B] flex items-center justify-between bg-[#1C2128]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                ExtractIQ AI Intelligence Copilot
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  {selectedModel}
                </span>
              </h2>
              <p className="text-[11px] text-[#8B949E]">
                Gemini Multi-Turn Dialogue, Google Search & Maps Grounding
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedModel}
              onChange={e => setSelectedModel(e.target.value as any)}
              className="bg-[#0E1116] border border-[#2D333B] text-[11px] text-[#E6E9EF] px-2 py-1 rounded focus:border-blue-500 focus:outline-none font-mono"
            >
              <option value="gemini-4-hydrogen">gemini-4-hydrogen (General)</option>
              <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast)</option>
            </select>

            <button
              onClick={onClose}
              className="p-1 rounded text-[#8B949E] hover:text-white hover:bg-[#2D333B] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mode Navigation Tabs */}
        <div className="flex border-b border-[#2D333B] bg-[#161B22] px-4 gap-2 pt-2">
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-t border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'chat'
                ? 'text-blue-400 border-blue-500 bg-[#1C2128]'
                : 'text-[#8B949E] border-transparent hover:text-white'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Multi-Turn Chat</span>
          </button>

          <button
            onClick={() => setActiveTab('search')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-t border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'search'
                ? 'text-blue-400 border-blue-500 bg-[#1C2128]'
                : 'text-[#8B949E] border-transparent hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search Grounding</span>
          </button>

          <button
            onClick={() => setActiveTab('maps')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-t border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'maps'
                ? 'text-blue-400 border-blue-500 bg-[#1C2128]'
                : 'text-[#8B949E] border-transparent hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Maps Grounding</span>
          </button>
        </div>

        {/* Content Panes */}
        <div className="flex-1 overflow-hidden flex flex-col bg-[#0E1116]">
          {/* TAB 1: MULTI-TURN CHAT */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
                {messages.map(msg => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-[#636C76] mb-1">
                      <span>{msg.role === 'user' ? 'Operator' : 'ExtractIQ Copilot'}</span>
                      <span>•</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div
                      className={`max-w-[85%] p-3 rounded-lg leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                          : 'bg-[#161B22] border border-[#2D333B] text-[#E6E9EF] rounded-tl-none font-normal'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-2 text-xs text-[#8B949E] p-2 bg-[#161B22] border border-[#2D333B] rounded-md max-w-xs animate-pulse">
                    <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-spin" />
                    <span>ExtractIQ Copilot is thinking...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-[#2D333B] bg-[#161B22] flex gap-2">
                <input
                  type="text"
                  placeholder="Ask for Boolean title strings, company insights, or data cleaning advice..."
                  value={inputPrompt}
                  onChange={e => setInputPrompt(e.target.value)}
                  disabled={isLoading}
                  className="flex-1 bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-3 py-2 rounded focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoading || !inputPrompt.trim()}
                  className="px-4 py-2 text-xs rounded bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium flex items-center gap-1.5 transition-colors shadow"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: SEARCH GROUNDING */}
          {activeTab === 'search' && (
            <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4 text-xs">
              <div className="bg-[#161B22] border border-[#2D333B] rounded p-3">
                <label className="text-[11px] font-semibold text-white block mb-1 flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5 text-blue-400" />
                  <span>Google Search Live Grounding Query</span>
                </label>
                <form onSubmit={handleRunSearchGrounding} className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="e.g. FedEx Freight logistics management expansion news"
                    className="flex-1 bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-3 py-2 rounded focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSearching || !searchQuery.trim()}
                    className="px-4 py-2 text-xs rounded bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium flex items-center gap-1.5 transition-colors shadow"
                  >
                    {isSearching ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                    <span>{isSearching ? 'Grounding...' : 'Search'}</span>
                  </button>
                </form>
              </div>

              {searchResult && (
                <div className="bg-[#161B22] border border-[#2D333B] rounded p-4 space-y-3">
                  <div className="text-xs font-semibold text-white uppercase tracking-wider flex items-center justify-between">
                    <span>Grounded Research Intelligence</span>
                    <span className="text-[10px] font-mono text-emerald-400">Google Search Grounded</span>
                  </div>
                  <div className="leading-relaxed text-[#E6E9EF] whitespace-pre-wrap font-sans">
                    {searchResult.text}
                  </div>

                  {searchResult.sources.length > 0 && (
                    <div className="pt-3 border-t border-[#2D333B]">
                      <span className="text-[10px] font-semibold text-[#8B949E] uppercase tracking-wider block mb-2">
                        Referenced Web Citations
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {searchResult.sources.map((src, i) => (
                          <a
                            key={i}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0E1116] hover:bg-[#1C2128] border border-[#2D333B] text-[11px] text-blue-400 max-w-[280px] truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{src.title || src.url}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MAPS GROUNDING */}
          {activeTab === 'maps' && (
            <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4 text-xs">
              <div className="bg-[#161B22] border border-[#2D333B] rounded p-3">
                <label className="text-[11px] font-semibold text-white block mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Google Maps Grounding & Logistics Facility Finder</span>
                </label>
                <form onSubmit={handleRunMapsGrounding} className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={mapsQuery}
                    onChange={e => setMapsQuery(e.target.value)}
                    placeholder="e.g. Major intermodal freight terminals in Chicago IL and Dallas TX"
                    className="flex-1 bg-[#0E1116] border border-[#2D333B] text-xs text-[#E6E9EF] px-3 py-2 rounded focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isMapping || !mapsQuery.trim()}
                    className="px-4 py-2 text-xs rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium flex items-center gap-1.5 transition-colors shadow"
                  >
                    {isMapping ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <MapPin className="w-3.5 h-3.5" />}
                    <span>{isMapping ? 'Locating...' : 'Verify on Maps'}</span>
                  </button>
                </form>
              </div>

              {mapsResult && (
                <div className="bg-[#161B22] border border-[#2D333B] rounded p-4 space-y-3">
                  <div className="text-xs font-semibold text-white uppercase tracking-wider flex items-center justify-between">
                    <span>Facility Intelligence & Coordinates</span>
                    <span className="text-[10px] font-mono text-emerald-400">Google Maps Grounded</span>
                  </div>
                  <div className="leading-relaxed text-[#E6E9EF] whitespace-pre-wrap font-sans">
                    {mapsResult.text}
                  </div>

                  {mapsResult.places.length > 0 && (
                    <div className="pt-3 border-t border-[#2D333B]">
                      <span className="text-[10px] font-semibold text-[#8B949E] uppercase tracking-wider block mb-2">
                        Google Maps Locations & Links
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {mapsResult.places.map((place, i) => (
                          <a
                            key={i}
                            href={place.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0E1116] hover:bg-[#1C2128] border border-emerald-500/30 text-[11px] text-emerald-400 max-w-[280px] truncate"
                          >
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{place.title}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
