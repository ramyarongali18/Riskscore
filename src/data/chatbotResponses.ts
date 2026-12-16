export type SuggestionKey =
  | 'whatIsRiskwise'
  | 'riskCategories'
  | 'trust'
  | 'multiSource'
  | 'triage'
  | 'earlyIntervention';

export const suggestionKeys: SuggestionKey[] = [
  'whatIsRiskwise',
  'riskCategories',
  'trust',
  'multiSource',
  'triage',
  'earlyIntervention',
];

/**
 * Keyword map used to route free-text questions to a predefined
 * response. Keywords are provided per language so the demo chatbot
 * responds correctly in the active interface language.
 */
export const keywordRoutes: { key: SuggestionKey; keywords: Record<string, string[]> }[] = [
  {
    key: 'whatIsRiskwise',
    keywords: {
      en: ['riskwise', 'what is', 'about', 'platform', 'framework'],
      te: ['రిస్క్‌వైస్', 'ఏమిటి', 'గురించి'],
      hi: ['रिस्कवाइज', 'क्या है', 'बारे में'],
      ta: ['ரிஸ்க்வைஸ்', 'என்றால்', 'பற்றி'],
      kn: ['ರಿಸ್ಕ್‌ವೈಸ್', 'ಎಂದರೇನು', 'ಬಗ್ಗೆ'],
    },
  },
  {
    key: 'riskCategories',
    keywords: {
      en: ['category', 'categories', 'risk level', 'low', 'moderate', 'high', 'critical'],
      te: ['వర్గ', 'వర్గాలు', 'ప్రమాద స్థాయి'],
      hi: ['श्रेणी', 'जोखिम स्तर', 'कम', 'मध्यम', 'उच्च'],
      ta: ['வகை', 'ஆபத்து நிலை', 'குறைவு', 'நடுத்தரம்', 'உயர்வு'],
      kn: ['ವರ್ಗ', 'ಅಪಾಯ ಮಟ್ಟ', 'ಕಡಿಮೆ', 'ಮಧ್ಯಮ', 'ಹೆಚ್ಚು'],
    },
  },
  {
    key: 'trust',
    keywords: {
      en: ['trust', 'reliability', 'reliable', 'data quality', 'completeness'],
      te: ['ట్రస్ట్', 'విశ్వసనీయత'],
      hi: ['ट्रस्ट', 'विश्वसनीयता'],
      ta: ['ட்ரஸ்ட்', 'நம்பகத்தன்மை'],
      kn: ['ಟ್ರಸ್ಟ್', 'ವಿಶ್ವಾಸಾರ್ಹತೆ'],
    },
  },
  {
    key: 'multiSource',
    keywords: {
      en: ['source', 'sources', 'multi', 'data contribution', 'ehr', 'claims', 'sdoh', 'behavioral', 'laboratory'],
      te: ['మూల', 'మూలాలు', 'బహుళ', 'డేటా'],
      hi: ['स्रोत', 'बहु', 'डेटा योगदान'],
      ta: ['ஆதார', 'பல', 'தரவு பங்களிப்பு'],
      kn: ['ಮೂಲ', 'ಬಹು', 'ಡೇಟಾ ಕೊಡುಗೆ'],
    },
  },
  {
    key: 'triage',
    keywords: {
      en: ['triage', 'priority', 'prioritization', 'urgency'],
      te: ['ట్రయాజ్', 'ప్రాధాన్యత'],
      hi: ['ट्रायाज', 'प्राथमिकता'],
      ta: ['ட்ரையாஜ்', 'முன்னுரிமை'],
      kn: ['ಟ್ರಯಾಜ್', 'ಆದ್ಯತೆ'],
    },
  },
  {
    key: 'earlyIntervention',
    keywords: {
      en: ['intervention', 'early', 'prevent', 'help patients', 'outcomes'],
      te: ['జోక్యం', 'ముందస్తు', 'సహాయ'],
      hi: ['हस्तक्षेप', 'शीघ्र', 'मदद'],
      ta: ['தலீயீடு', 'முன்கூட்டிய', 'உதவு'],
      kn: ['ಮಧ್ಯಪ್ರವೇಶ', 'ಆರಂಭಿಕ', 'ಸಹಾಯ'],
    },
  },
];

export function matchSuggestionKey(input: string, lang: string): SuggestionKey | null {
  const text = input.toLowerCase();
  for (const route of keywordRoutes) {
    const words = route.keywords[lang] ?? route.keywords.en;
    if (words.some((w) => text.includes(w))) {
      return route.key;
    }
  }
  return null;
}
