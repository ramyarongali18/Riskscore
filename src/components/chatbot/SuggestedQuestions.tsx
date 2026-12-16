import { suggestionKeys } from '@/data/chatbotResponses';
import { useLanguage } from '@/context/LanguageContext';

export default function SuggestedQuestions({ onPick }: { onPick: (key: string, text: string) => void }) {
  const { t } = useLanguage();
  return (
    <div>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {t.chatbot.suggestionsTitle}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {suggestionKeys.map((key, i) => (
          <button
            key={key}
            onClick={() => onPick(key, t.chatbot.suggestions[i])}
            className="rounded-full border border-teal-200 bg-teal-50/60 px-3 py-1.5 text-xs font-medium text-teal-800 transition-colors hover:border-teal-400 hover:bg-teal-100"
          >
            {t.chatbot.suggestions[i]}
          </button>
        ))}
      </div>
    </div>
  );
}
