import React, { useState, useEffect, useRef } from 'react';
import { getTamboBotResponse } from '../../lib/gemini';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../ui/card';
import { Input } from '../ui/input';
import { 
  MessageSquare, 
  X, 
  Send, 
  Landmark, 
  Zap, 
  Loader2, 
  ArrowDownIcon,
  HelpCircle,
  Clock,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

const TamboBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: "Hello! I'm Tambo Bot. How can I help you today in Barangay Tambo?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const response = await getTamboBotResponse(userMessage, history);
      setMessages(prev => [...prev, { role: 'model', text: response || "I'm sorry, I couldn't process that." }]);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const starterQuestions = [
    "How can I submit a complaint?",
    "Where can I check public updates?",
    "What happens after I submit feedback?",
    "How does sentiment analysis work?"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-[350px] sm:w-[400px] h-[550px] flex flex-col"
          >
            <Card className="flex-grow shadow-2xl border-slate-200 overflow-hidden flex flex-col rounded-3xl">
              <CardHeader className="bg-blue-600 text-white p-5 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                    <Landmark className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-md font-black tracking-tight">Tambo Bot</CardTitle>
                    <div className="flex items-center gap-1.5 opacity-80 mt-0.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">AI Assistant Online</span>
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => setIsOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </CardHeader>
              
              <CardContent 
                ref={scrollRef}
                className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50/50"
              >
                {messages.map((m, i) => (
                  <div 
                    key={i} 
                    className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm ${
                      m.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-500/10' 
                        : 'bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-sm'
                    }`}>
                      <div className="markdown-body">
                        <ReactMarkdown>{m.text}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                    </div>
                  </div>
                )}

                {messages.length === 1 && (
                  <div className="pt-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 ml-1 flex items-center gap-2">
                       <HelpCircle className="h-3 w-3" /> Quick Questions
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {starterQuestions.map((q, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setInput(q);
                            setTimeout(() => { if (input === q) handleSend(); }, 100);
                          }}
                          className="text-[11px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition-colors border border-blue-100"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>

              <CardFooter className="p-4 border-t border-slate-100 bg-white">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="w-full flex gap-2"
                >
                  <Input 
                    placeholder="Ask me anything about Tambo..." 
                    className="flex-grow rounded-xl border-slate-200 bg-slate-50 focus:bg-white h-11 transition-all"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    className="bg-blue-600 hover:bg-blue-700 h-11 w-11 shrink-0 rounded-xl"
                    disabled={isLoading || !input.trim()}
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-2xl shadow-2xl transition-all duration-300 ${
          isOpen ? 'bg-slate-900 rotate-90' : 'bg-blue-600 hover:bg-blue-700 scale-110'
        }`}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <MessageSquare className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
      </Button>
    </div>
  );
};

export default TamboBot;
