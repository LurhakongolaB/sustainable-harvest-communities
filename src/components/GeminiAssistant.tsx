import { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Sparkles, AlertCircle, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../utils/api";

interface Message {
  role: 'user' | 'model';
  text: string;
}

export default function GeminiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Hello! I am SUHACO's AI Specialist. Ask me anything about our humanitarian work in Kakuma Refugee Camp (Kenya), livelihood farming, education support, or how you can sponsor and empower our programs today! Harmony & progress starts here."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    "How does the poultry farming program work?",
    "Tell me about 'Second Chance' education",
    "Where is Kakuma 3, zone 3 located?",
    "How does a $50 donation help a family?"
  ];

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    }
  }, [messages, isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setError(null);
    const userMsg: Message = { role: 'user', text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const chatHistoryForAPI = messages.map((m) => ({
        role: m.role,
        text: m.text
      }));

      const res = await api.askAssistant(textToSend, chatHistoryForAPI);
      
      setMessages((prev) => [...prev, { role: 'model', text: res.text }]);
    } catch (err: any) {
      console.error(err);
      setError("Unable to process request. Please check your system endpoints.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Button */}
      <motion.button
        id="gemini-assistant-toggle"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-2 bg-[#2E7D32] hover:bg-[#1B5E20] text-white p-4 rounded-full shadow-2xl cursor-pointer"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        {!isOpen && (
          <span className="hidden md:inline font-sans font-semibold text-sm mr-1">
            Ask SUHACO AI
          </span>
        )}
      </motion.button>

      {/* Slide-out Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="gemini-assistant-card"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="absolute bottom-18 right-0 w-96 max-w-[calc(100vw-2rem)] h-[550px] bg-white rounded-2xl shadow-3xl flex flex-col overflow-hidden border border-gray-100"
          >
            {/* Header */}
            <div className="bg-[#2E7D32] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#FF9800] fill-[#FF9800]" />
                <div>
                  <h3 className="font-display font-bold text-base leading-tight">SUHACO Assistant</h3>
                  <p className="text-[10px] text-emerald-100 font-mono">Powered by Gemini AI</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                className="hover:bg-[#1B5E20] p-1.5 rounded-full text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#2E7D32] text-white rounded-br-none'
                        : 'bg-white text-[#263238] border border-gray-100 rounded-bl-none shadow-sm'
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white text-gray-500 border border-gray-100 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-2 shadow-sm text-xs">
                    <span className="flex gap-1 animate-pulse">
                      <span className="w-1.5 h-1.5 bg-[#2E7D32] rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-[#2E7D32] rounded-full"></span>
                      <span className="w-1.5 h-1.5 bg-[#2E7D32] rounded-full"></span>
                    </span>
                    AI advisor is typing...
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 rounded-xl p-3 flex items-start gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Input Area */}
            <div className="p-3 bg-white border-t border-gray-100 space-y-2">
              {/* Quick Prompt Chips */}
              {messages.length < 3 && (
                <div className="flex flex-wrap gap-1.5 pb-2 border-b border-gray-50">
                  {suggestedQuestions.map((q, qidx) => (
                    <button
                      key={qidx}
                      onClick={() => handleSend(q)}
                      className="text-[11px] text-[#2E7D32] bg-emerald-50 hover:bg-emerald-100 font-sans font-medium px-2.5 py-1 rounded-full border border-emerald-100 cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about Kakuma livelihood, donations, etc..."
                  className="flex-1 bg-gray-50 border border-gray-200 focus:border-[#2E7D32] rounded-xl px-4 py-2.5 text-sm outline-none font-sans"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="bg-[#2E7D32] hover:bg-[#1B5E20] disabled:opacity-50 text-white p-2.5 rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
