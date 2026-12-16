import { useEffect, useRef, useState } from 'react';
import { Bot, MessageCircle, Send, Trash2, X, RotateCcw } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { matchSuggestionKey, type SuggestionKey } from '@/data/chatbotResponses';
import ChatMessage, { type ChatMessageData } from './ChatMessage';
import SuggestedQuestions from './SuggestedQuestions';

let nextId = 1;

function TypingIndicator() {
  const { t } = useLanguage();
  return (
    <div className="flex gap-2.5 animate-fade-in" aria-label={t.chatbot.typing}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-teal-600 text-white">
        <Bot className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-1 rounded-2xl rounded-tl-md bg-slate-100 px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-slate-400"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}

export default function HealthcareAssistant() {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessageData[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const pushExchange = (userText: string, responseText: string) => {
    setMessages((prev) => [
      ...prev,
      { id: nextId++, role: 'user', text: userText },
    ]);
    setTyping(true);
    timerRef.current = setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { id: nextId++, role: 'assistant', text: responseText }]);
    }, 1100);
  };

  const askQuestion = (key: string, text: string) => {
    if (typing) return;
    const response = t.chatbot.responses[key as SuggestionKey] ?? t.chatbot.fallback;
    pushExchange(text, response);
  };

  const sendInput = () => {
    const text = input.trim();
    if (!text || typing) return;
    const matched = matchSuggestionKey(text, lang);
    setInput('');
    pushExchange(text, matched ? t.chatbot.responses[matched] : t.chatbot.fallback);
  };

  const clearConversation = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setTyping(false);
    setMessages([]);
  };

  const showSuggestions = messages.length === 0 && !typing;

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? t.chatbot.closeChat : t.chatbot.openChat}
        className={[
          'fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all duration-300 hover:scale-105 active:scale-95',
          open
            ? 'bg-navy-900 text-white shadow-navy-900/30 rotate-90'
            : 'bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-teal-600/40',
        ].join(' ')}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className="fixed bottom-[88px] right-4 z-50 flex h-[540px] w-[calc(100vw-2rem)] max-w-sm animate-scale-in flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card-hover sm:right-5 sm:h-[560px]">
          <div className="flex items-center gap-3 bg-navy-950 px-4 py-3.5 text-white">
            <div className="relative">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-teal-600">
                <Bot className="h-5 w-5" />
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-navy-950 bg-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{t.chatbot.title}</p>
              <p className="text-[11px] text-teal-300">{t.chatbot.onlineDemo}</p>
            </div>
            <button
              onClick={clearConversation}
              title={t.chatbot.clear}
              aria-label={t.chatbot.clear}
              className="rounded-lg p-2 text-navy-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              {messages.length > 0 || typing ? <RotateCcw className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setOpen(false)}
              title={t.chatbot.closeChat}
              aria-label={t.chatbot.closeChat}
              className="rounded-lg p-2 text-navy-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="border-b border-amber-100 bg-amber-50 px-4 py-2">
            <p className="text-[10px] leading-relaxed text-amber-800">{t.chatbot.demoNotice}</p>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m) => (
              <ChatMessage key={m.id} message={m} />
            ))}
            {typing && <TypingIndicator />}
            {showSuggestions && <SuggestedQuestions onPick={askQuestion} />}
          </div>

          <div className="border-t border-slate-100 p-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendInput()}
                placeholder={t.chatbot.inputPlaceholder}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
              <button
                onClick={sendInput}
                disabled={!input.trim() || typing}
                aria-label={t.chatbot.send}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow transition-all hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
