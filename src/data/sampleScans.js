// Built-in realistic medicine strip graphic samples for testing scanner without needing a physical camera
export const SAMPLE_STRIPS = [
  {
    id: 'dolo-650',
    title: 'Dolo 650 (Paracetamol)',
    title_hi: 'डोलो 650 (पैरासिटामोल)',
    description: 'Fever and pain relief tablet strip',
    description_hi: 'बुखार और बदन दर्द की गोली का पत्ता',
    color: '#0284C7',
    badge: 'No slip needed',
    sampleHint: 'paracetamol dolo 650 crocin',
    svgDataUri: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
      <defs>
        <linearGradient id="bgDolo" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%23f1f5f9"/>
          <stop offset="100%" stop-color="%23cbd5e1"/>
        </linearGradient>
      </defs>
      <rect width="400" height="260" rx="16" fill="url(%23bgDolo)" stroke="%2394a3b8" stroke-width="4"/>
      <!-- Strip foil pattern -->
      <line x1="20" y1="40" x2="380" y2="40" stroke="%2394a3b8" stroke-dasharray="8 6" stroke-width="2"/>
      <line x1="20" y1="220" x2="380" y2="220" stroke="%2394a3b8" stroke-dasharray="8 6" stroke-width="2"/>
      <!-- Brand & Content -->
      <rect x="30" y="55" width="340" height="70" rx="8" fill="%230284c7" />
      <text x="50" y="102" font-family="system-ui, sans-serif" font-size="34" font-weight="900" fill="%23ffffff">Dolo-650</text>
      <text x="235" y="98" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="%23fef08a">Tablets</text>
      
      <text x="40" y="152" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="%230f172a">Paracetamol Tablets IP 650 mg</text>
      <text x="40" y="180" font-family="system-ui, sans-serif" font-size="14" fill="%23334155">Each uncoated tablet contains: Paracetamol IP 650mg</text>
      <text x="40" y="202" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="%23b91c1c">Warning: Taking too much can harm the liver</text>
      
      <!-- Blister silhouettes -->
      <circle cx="340" cy="180" r="24" fill="%23e2e8f0" stroke="%2364748b" stroke-width="3"/>
      <circle cx="280" cy="180" r="24" fill="%23e2e8f0" stroke="%2364748b" stroke-width="3"/>
    </svg>`
  },
  {
    id: 'glycomet-500',
    title: 'Glycomet 500 (Metformin)',
    title_hi: 'ग्लाइकोमेट 500 (शुगर की दवा)',
    description: 'Type 2 diabetes blood sugar control',
    description_hi: 'डायबिटीज रक्त शर्करा नियंत्रण',
    color: '#0D9488',
    badge: "Doctor's slip needed",
    sampleHint: 'glycomet 500 metformin diabetes',
    svgDataUri: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
      <rect width="400" height="260" rx="16" fill="%23ffffff" stroke="%230d9488" stroke-width="5"/>
      <rect x="0" y="0" width="400" height="40" fill="%230d9488"/>
      <text x="20" y="28" font-family="system-ui, sans-serif" font-size="16" font-weight="bold" fill="%23ffffff">Doctor's slip needed</text>
      
      <text x="30" y="95" font-family="system-ui, sans-serif" font-size="34" font-weight="900" fill="%23134e4a">Glycomet-500</text>
      <text x="30" y="130" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="%230f766e">Metformin Hydrochloride Tablets IP 500 mg</text>
      
      <rect x="30" y="150" width="340" height="40" rx="6" fill="%23f0fdfa" stroke="%23ccfbf1"/>
      <text x="40" y="175" font-family="system-ui, sans-serif" font-size="14" fill="%23115e59">How much to take: As directed by your doctor. Swallow whole.</text>
      
      <text x="30" y="215" font-family="system-ui, sans-serif" font-size="13" font-weight="bold" fill="%23be123c">Doctor's slip needed - Caution</text>
      <text x="30" y="235" font-family="system-ui, sans-serif" font-size="12" fill="%2364748b">Store in a cool dry place, protected from direct sunlight.</text>
    </svg>`
  },
  {
    id: 'pantocid-40',
    title: 'Pantocid 40 (Pantoprazole)',
    title_hi: 'पैंटोसिड 40 (एसिडिटी की दवा)',
    description: 'Acidity and heartburn relief',
    description_hi: 'एसिडिटी और सीने में जलन से राहत',
    color: '#D97706',
    badge: 'Empty stomach',
    sampleHint: 'pantocid 40 pantoprazole acidity pan',
    svgDataUri: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
      <defs>
        <linearGradient id="bgPant" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="%23fffbeb"/>
          <stop offset="100%" stop-color="%23fef3c7"/>
        </linearGradient>
      </defs>
      <rect width="400" height="260" rx="16" fill="url(%23bgPant)" stroke="%23d97706" stroke-width="4"/>
      
      <rect x="25" y="25" width="16" height="210" fill="%23dc2626"/>
      <text x="55" y="70" font-family="system-ui, sans-serif" font-size="36" font-weight="900" fill="%2378350f">Pantocid-40</text>
      <text x="55" y="105" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="%2392400e">Pantoprazole Tablets IP</text>
      <text x="55" y="140" font-family="system-ui, sans-serif" font-size="15" fill="%23451a03">Each tablet contains: Pantoprazole Sodium IP 40mg</text>
      
      <rect x="55" y="160" width="310" height="42" rx="8" fill="%23fde68a" stroke="%23f59e0b"/>
      <text x="65" y="186" font-family="system-ui, sans-serif" font-size="14" font-weight="bold" fill="%2378350f">Take 1 hour before breakfast on empty stomach</text>
      
      <text x="55" y="225" font-family="system-ui, sans-serif" font-size="12" fill="%23b45309">To be swallowed whole and not chewed or crushed.</text>
    </svg>`
  },
  {
    id: 'stamlo-5',
    title: 'Stamlo 5 (Amlodipine)',
    title_hi: 'स्टैमलो 5 (ब्लड प्रेशर की दवा)',
    description: 'High blood pressure control',
    description_hi: 'हाई बीपी और दिल की सुरक्षा की गोली',
    color: '#4F46E5',
    badge: 'Blood pressure',
    sampleHint: 'stamlo 5 amlodipine bp pressure',
    svgDataUri: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
      <rect width="400" height="260" rx="16" fill="%23f8fafc" stroke="%234f46e5" stroke-width="4"/>
      <rect x="0" y="0" width="400" height="30" fill="%234f46e5"/>
      <text x="15" y="21" font-family="system-ui, sans-serif" font-size="14" font-weight="bold" fill="%23ffffff">For high blood pressure</text>
      
      <text x="30" y="85" font-family="system-ui, sans-serif" font-size="36" font-weight="900" fill="%23312e81">Stamlo-5</text>
      <text x="30" y="120" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="%234338ca">Amlodipine Besylate Tablets IP 5 mg</text>
      
      <text x="30" y="160" font-family="system-ui, sans-serif" font-size="15" fill="%231e1b4b">Each uncoated tablet contains: Amlodipine Besylate IP 5mg</text>
      <text x="30" y="185" font-family="system-ui, sans-serif" font-size="14" font-weight="bold" fill="%23b91c1c">Doctor's slip needed</text>
      <text x="30" y="220" font-family="system-ui, sans-serif" font-size="13" fill="%23475569">Keep out of reach of children. Store below 25°C.</text>
    </svg>`
  },
  {
    id: 'unclear-sample',
    title: 'Blurry or dark sample (test safety)',
    title_hi: 'धुंधली फोटो का नमूना (सुरक्षा जांच)',
    description: 'Demonstrates rejection of blurry or unreadable photos',
    description_hi: 'दिखाता है कि ऐप अस्पष्ट फोटो में गलत अनुमान नहीं लगाता',
    color: '#64748B',
    badge: 'Unclear test',
    sampleHint: 'unclear blurry darkness bad light test',
    svgDataUri: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
      <filter id="blurTest">
        <feGaussianBlur stdDeviation="7"/>
      </filter>
      <rect width="400" height="260" rx="16" fill="%23334155" filter="url(%23blurTest)"/>
      <text x="50" y="130" font-family="system-ui, sans-serif" font-size="28" fill="%2394a3b8" filter="url(%23blurTest)">Unreadable strip</text>
      <text x="80" y="170" font-family="system-ui, sans-serif" font-size="20" fill="%2364748b" filter="url(%23blurTest)">Blurred medicine 100mg</text>
    </svg>`
  }
];
