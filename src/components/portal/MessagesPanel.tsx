import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessagesSquare, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';

interface Message {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export default function MessagesPanel({ patientCode }: { patientCode: string }) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!patientCode) return;
    let channel: ReturnType<typeof supabase.channel>;

    const load = async () => {
      const { data } = await supabase
        .from('messages')
        .select('id, sender_id, body, created_at')
        .eq('patient_code', patientCode)
        .order('created_at', { ascending: true });
      if (data) setMessages(data as Message[]);
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    };
    load();

    channel = supabase
      .channel(`messages-${patientCode}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `patient_code=eq.${patientCode}` },
        (payload) => {
          const row = payload.new as Message;
          setMessages((prev) => (prev.some((m) => m.id === row.id) ? prev : [...prev, row]));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [patientCode]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const body = input.trim();
    if (!body || !profile || busy) return;
    setBusy(true);
    setInput('');
    const { error } = await supabase.from('messages').insert({
      patient_code: patientCode,
      sender_id: profile.id,
      body,
    });
    setBusy(false);
    if (error) setInput(body);
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-card">
      <h3 className="flex items-center gap-2 text-base font-semibold text-navy-900">
        <MessagesSquare className="h-4 w-4 text-teal-600" />
        {t.portal.messages}
      </h3>
      <p className="mt-0.5 text-xs text-slate-400">{t.portal.messagesSub}</p>

      <div ref={scrollRef} className="mt-4 h-72 space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-4">
        {messages.length === 0 ? (
          <p className="flex h-full items-center justify-center text-center text-xs text-slate-400">
            {t.portal.noMessages}
          </p>
        ) : (
          messages.map((m) => {
            const mine = profile?.id === m.sender_id;
            return (
              <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    mine ? 'rounded-tr-md bg-navy-900 text-white' : 'rounded-tl-md bg-white text-navy-900 border border-slate-100'
                  }`}
                >
                  {m.body}
                  <span className={`mt-1 block text-[10px] ${mine ? 'text-navy-300' : 'text-slate-400'}`}>
                    {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form onSubmit={send} className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.portal.typeMessage}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:border-teal-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          aria-label={t.portal.send}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white transition-all hover:brightness-105 active:scale-95 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
