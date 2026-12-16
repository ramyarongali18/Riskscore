import { Bot, User } from 'lucide-react';

export interface ChatMessageData {
  id: number;
  role: 'assistant' | 'user';
  text: string;
}

export default function ChatMessage({ message }: { message: ChatMessageData }) {
  const isAssistant = message.role === 'assistant';
  return (
    <div className={`flex gap-2.5 animate-fade-in-up ${isAssistant ? '' : 'flex-row-reverse'}`}>
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isAssistant
            ? 'bg-gradient-to-br from-teal-400 to-teal-600 text-white'
            : 'bg-navy-800 text-white'
        }`}
      >
        {isAssistant ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
      </span>
      <div
        className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
          isAssistant
            ? 'rounded-tl-md bg-slate-100 text-navy-900'
            : 'rounded-tr-md bg-navy-900 text-white'
        }`}
      >
        {message.text}
      </div>
    </div>
  );
}
