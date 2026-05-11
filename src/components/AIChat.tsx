import { useState, useRef, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Bot, User, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

interface AIChatProps {
  isOpen?: boolean;
  onClose?: () => void;
  systemPrompt?: string;
  placeholder?: string;
  title?: string;
  systemInstruction?: string;
}

const DEFAULT_SYSTEM_PROMPT = `You are BraidBoss AI assistant, a helpful companion for hair braiders and salon professionals. You help with:
- Business advice for braiders (pricing, marketing, client management)
- Braiding techniques and style recommendations
- Product recommendations for braiding supplies
- Tax and financial guidance for small businesses
- General beauty and wellness tips

Be warm, professional, and culturally aware. Use your knowledge to help users succeed in their braiding business.`;

function AIChatContent({ 
  onClose,
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  placeholder = "Ask me anything about braiding, business, or beauty...",
  title = "BraidBoss AI Assistant"
}: Pick<AIChatProps, 'onClose' | 'systemPrompt' | 'placeholder' | 'title'>) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: inputText.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);
    scrollToBottom();

    try {
      const history = messages.map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.text,
          history,
          systemPrompt
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to get AI response");
      }

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        text: data.response,
        timestamp: data.timestamp || new Date().toISOString()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("AI Chat error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to connect to AI assistant");
      
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        role: "assistant",
        text: "Sorry, I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      scrollToBottom();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="glass p-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full liquid-gradient p-0.5">
            <div className="w-full h-full rounded-full bg-liquid-dark flex items-center justify-center">
              <Sparkles size={16} className="text-liquid-green" />
            </div>
          </div>
          <div>
            <h3 className="font-bold text-sm">{title}</h3>
            <p className="text-[10px] text-liquid-green flex items-center gap-1 uppercase tracking-widest font-bold">
              <Bot size={10} /> AI Powered
            </p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-xl transition-all"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-8">
            <div className="w-16 h-16 rounded-full liquid-gradient p-0.5">
              <div className="w-full h-full rounded-full bg-liquid-dark flex items-center justify-center">
                <Bot size={28} className="text-liquid-purple" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold">Welcome to BraidBoss AI</h3>
              <p className="text-gray-400 text-xs max-w-sm">
                Ask me anything about braiding, business, or beauty!
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {["How should I price my braiding services?", "Best products for knotless braids?", "Tips for growing my client base?"].map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => setInputText(suggestion)}
                  className="text-xs glass px-3 py-2 rounded-full hover:bg-white/10 transition-all text-gray-300"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <motion.div 
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[85%] space-y-1`}>
              <div className="flex items-center gap-2 mb-1">
                {msg.role === "assistant" ? (
                  <div className="w-5 h-5 rounded-full liquid-gradient flex items-center justify-center">
                    <Bot size={10} className="text-white" />
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
                    <User size={10} className="text-white" />
                  </div>
                )}
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">
                  {msg.role === "user" ? "You" : "BraidBoss AI"}
                </span>
              </div>
              <div className={`p-3 rounded-2xl ${msg.role === "user" ? "liquid-gradient rounded-tr-none" : "glass rounded-tl-none"}`}>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="max-w-[85%] space-y-1">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-5 h-5 rounded-full liquid-gradient flex items-center justify-center">
                  <Bot size={10} className="text-white" />
                </div>
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">
                  BraidBoss AI
                </span>
              </div>
              <div className="glass rounded-2xl rounded-tl-none p-3">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 border-2 border-liquid-purple border-t-liquid-green rounded-full animate-spin"></div>
                  <span className="text-xs text-gray-400">Thinking...</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="glass p-4 border-t border-white/10">
        <div className="glass-card p-2 flex items-center gap-3 border-none">
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={placeholder}
            disabled={isLoading}
            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-gray-500 px-3 text-sm disabled:opacity-50"
          />
          <button 
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="liquid-gradient p-3 rounded-xl hover:scale-105 transition-transform disabled:opacity-50 disabled:scale-100"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AIChat(props: AIChatProps) {
  const { isOpen = true, ...rest } = props;
  
  if (isOpen === undefined) {
    return (
      <div className="max-w-4xl mx-auto h-[80vh] flex flex-col glass-card p-0 overflow-hidden">
        <AIChatContent {...rest} />
      </div>
    );
  }
  
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="glass-card p-0 overflow-hidden"
        >
          <AIChatContent {...rest} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
