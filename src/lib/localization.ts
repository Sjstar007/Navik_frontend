export type Locale = 'en' | 'hi';

const hindi: Readonly<Record<string, string>> = {
  'Skip to main content': 'मुख्य सामग्री पर जाएँ',
  'Primary navigation': 'मुख्य नेविगेशन',
  'Mobile navigation': 'मोबाइल नेविगेशन',
  Menu: 'मेनू',
  'Close navigation menu': 'मेनू बंद करें',
  Home: 'होम',
  Breadcrumb: 'पृष्ठ का मार्ग',
  Opportunities: 'अवसर',
  'All Opportunities': 'सभी अवसर',
  Authorities: 'आधिकारिक संस्थाएँ',
  'Official Authorities Directory': 'आधिकारिक संस्थाओं की निर्देशिका',
  'Exam Hubs': 'परीक्षा केंद्र',
  'Past Papers': 'पिछले प्रश्नपत्र',
  'Previous-Year Papers': 'पिछले वर्षों के प्रश्नपत्र',
  'How We Verify': 'हम सत्यापन कैसे करते हैं',
  'How-To Guides': 'सहायता मार्गदर्शिकाएँ',
  'Official sources only': 'केवल आधिकारिक स्रोत',
  'Verified sources only': 'केवल सत्यापित स्रोत',
  'Verified Opportunities': 'सत्यापित अवसर',
  'Filter government jobs, exams, admit cards, results, and scholarships. Every listing links straight to its official notice.':
    'सरकारी नौकरियाँ, परीक्षाएँ, प्रवेश पत्र, परिणाम और छात्रवृत्तियाँ खोजें। हर सूची में आधिकारिक सूचना का लिंक है।',
  'Filter opportunities by title, authority, or notice number':
    'शीर्षक, संस्था या सूचना संख्या से अवसर खोजें',
  'Search SSC CGL, IBPS PO, RRB, Rajasthan…': 'एसएससी सीजीएल, आईबीपीएस पीओ, आरआरबी, राजस्थान खोजें…',
  'Search opportunities': 'अवसर खोजें',
  Region: 'क्षेत्र',
  'All India': 'अखिल भारतीय',
  'All India & States': 'अखिल भारतीय और सभी राज्य',
  'Lifecycle status': 'अवसर की स्थिति',
  'Lifecycle Status': 'अवसर की स्थिति',
  'All Lifecycle Stages': 'सभी स्थितियाँ',
  'Opportunity types': 'अवसर के प्रकार',
  'Opportunity Type': 'अवसर का प्रकार',
  'All Types': 'सभी प्रकार',
  'Exams & Recruitment': 'परीक्षाएँ और भर्ती',
  'Admit Cards': 'प्रवेश पत्र',
  'Results & Keys': 'परिणाम और उत्तर कुंजियाँ',
  'Scholarships & Schemes': 'छात्रवृत्तियाँ और योजनाएँ',
  'Application Open': 'आवेदन खुले हैं',
  'Admit Card Out': 'प्रवेश पत्र जारी',
  Notified: 'सूचना जारी',
  'Result Declared': 'परिणाम घोषित',
  'Answer Key Out': 'उत्तर कुंजी जारी',
  'Application Closed': 'आवेदन बंद',
  Expected: 'अपेक्षित',
  Tentative: 'अनंतिम',
  Postponed: 'स्थगित',
  Cancelled: 'रद्द',
  'Revised Result': 'संशोधित परिणाम',
  Expired: 'समाप्त',
  'Needs Review': 'समीक्षा शेष',
  'Reset all filters': 'सभी फ़िल्टर हटाएँ',
  'Opportunity categories': 'अवसर की श्रेणियाँ',
  'All Categories': 'सभी श्रेणियाँ',
  SSC: 'एसएससी',
  UPSC: 'यूपीएससी',
  Banking: 'बैंकिंग',
  Railways: 'रेलवे',
  'State PSC': 'राज्य लोक सेवा आयोग',
  Scholarships: 'छात्रवृत्तियाँ',
  'Clear sub-category': 'उपश्रेणी हटाएँ',
  'Verified source': 'सत्यापित स्रोत',
  'Application deadline': 'आवेदन की अंतिम तिथि',
  'View fact sheet →': 'विवरण देखें →',
  'Available in English': 'अंग्रेज़ी में उपलब्ध',
  'No opportunities match these filters.': 'इन फ़िल्टर से कोई अवसर नहीं मिला।',
  'Listings are temporarily unavailable. Try again shortly.':
    'सूचियाँ अभी उपलब्ध नहीं हैं। कुछ देर बाद फिर कोशिश करें।',
  Pagination: 'पृष्ठ नेविगेशन',
  Previous: 'पिछला',
  'Next Page →': 'अगला पृष्ठ →',
  'Next Page': 'अगला पृष्ठ',
  Filter: 'फ़िल्टर',
  'Filter Opportunities': 'अवसर फ़िल्टर करें',
  'Clear all': 'सभी हटाएँ',
  'Close filters': 'फ़िल्टर बंद करें',
  'Active filters': 'सक्रिय फ़िल्टर',
  'ACTIVE:': 'सक्रिय',
  Category: 'श्रेणी',
  'Sub-Category': 'उपश्रेणी',
  'All Sub-Categories': 'सभी उपश्रेणियाँ',
  Reset: 'रीसेट करें',
  'All Authorities': 'सभी संस्थाएँ',
  'Central Commissions': 'केंद्रीय आयोग',
  'State PSC & Boards': 'राज्य लोक सेवा आयोग और बोर्ड',
  'Banking & Regulatory': 'बैंकिंग और नियामक संस्थाएँ',
  'Testing & Education': 'परीक्षा और शिक्षा',
  'Central Bodies': 'केंद्रीय संस्थाएँ',
  'State Commissions': 'राज्य आयोग',
  'Other Authorities': 'अन्य संस्थाएँ',
  'Search authorities by name, acronym, or state': 'नाम, संक्षिप्त नाम या राज्य से संस्थाएँ खोजें',
  'Search by name, acronym, or state…': 'नाम, संक्षिप्त नाम या राज्य खोजें…',
  'Filter authorities by level': 'स्तर के अनुसार संस्थाएँ फ़िल्टर करें',
  'No matching authorities found.': 'कोई संस्था नहीं मिली।',
  'Official Authority Portal': 'संस्था का आधिकारिक पोर्टल',
  'Published listings': 'प्रकाशित सूचियाँ',
  'Visit the official portal for applications, notices, and results.':
    'आवेदन, सूचनाओं और परिणामों के लिए आधिकारिक पोर्टल देखें।',
  'Filter authority opportunities': 'संस्था के अवसर फ़िल्टर करें',
  'No opportunities match this filter.': 'इस फ़िल्टर से कोई अवसर नहीं मिला।',
  All: 'सभी',
  Ends: 'अंतिम तिथि',
  Fee: 'शुल्क',
  Verified: 'सत्यापित',
  'View Fact Sheet': 'विवरण देखें',
  'Sponsored campaigns': 'प्रायोजित अभियान',
  'Sponsored · Campaign Slot': 'प्रायोजित स्थान',
  'Sponsorship policy': 'प्रायोजन नीति',
  'AD SLOT 01 · DIRECTORY': 'विज्ञापन स्थान · निर्देशिका',
  'Reserve this campaign slot': 'प्रायोजन स्थान आरक्षित करें',
  'Clearly labeled sponsorship placement.': 'प्रायोजित सामग्री की स्पष्ट पहचान।',
  'Enquire about sponsorship': 'प्रायोजन के बारे में पूछें',
  Explore: 'देखें',
  'Trust & Policies': 'विश्वसनीयता और नीतियाँ',
  'Correction Policy': 'सुधार नीति',
  Disclaimer: 'अस्वीकरण',
  About: 'हमारे बारे में',
  Contact: 'संपर्क',
  Privacy: 'गोपनीयता',
  Terms: 'शर्तें',
  'Independent Platform Notice:': 'स्वतंत्र मंच की सूचना',
  'Phase 1 · Public Directory': 'चरण 1 · सार्वजनिक निर्देशिका',
  "India's independent discovery and verification layer for government opportunities.":
    'भारत में सरकारी अवसर खोजने और उनका सत्यापन करने वाला स्वतंत्र मंच।',
  'AvsarPath is NOT a government website. It does not conduct exams, does not accept applications, and does not look up results by roll number or date of birth. Always verify and apply on the official government portal linked on each page.':
    'AvsarPath सरकारी वेबसाइट नहीं है। यह परीक्षाएँ आयोजित नहीं करता, आवेदन स्वीकार नहीं करता और रोल नंबर या जन्म तिथि से परिणाम नहीं खोजता। जानकारी की पुष्टि और आवेदन के लिए संबंधित आधिकारिक सरकारी पोर्टल का उपयोग करें।',
};

export function translate(locale: Locale, text: string): string {
  return locale === 'hi' ? (hindi[text] ?? text) : text;
}

export function localeForPath(pathname: string): Locale {
  return pathname === '/hi' || pathname.startsWith('/hi/') ? 'hi' : 'en';
}

export function localizedPath(pathname: string, locale: Locale): string {
  const englishPath = localeForPath(pathname) === 'hi' ? pathname.slice(3) || '/' : pathname;
  const hasHindi =
    englishPath === '/' ||
    englishPath === '/opportunities' ||
    /^\/(?:authorities|opportunities)(?:\/[^/]+)?$/.test(englishPath);
  if (locale === 'en' || !hasHindi) return englishPath;
  return englishPath === '/' ? '/hi' : `/hi${englishPath}`;
}

const hindiSearchAliases: Readonly<Record<string, string>> = {
  एसएससी: 'SSC',
  'एस एस सी': 'SSC',
  सीजीएल: 'CGL',
  'सी जी एल': 'CGL',
  यूपीएससी: 'UPSC',
  आईबीपीएस: 'IBPS',
  पीओ: 'PO',
  आरआरबी: 'RRB',
  राजस्थान: 'Rajasthan',
  बिहार: 'Bihar',
  हरियाणा: 'Haryana',
};

export function normalizePilotSearch(query: string): string {
  const normalized = query.normalize('NFC');
  const aliases = Object.keys(hindiSearchAliases).sort((a, b) => b.length - a.length);
  return normalized.replace(
    new RegExp(`(^|\\s)(${aliases.join('|')})(?=\\s|$)`, 'gu'),
    (match, prefix: string, alias: string) => `${prefix}${hindiSearchAliases[alias] ?? match}`,
  );
}
