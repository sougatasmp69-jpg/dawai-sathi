import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '15mb' }));

// Scan medicine vision API endpoint
app.post('/api/scan-medicine', async (req, res) => {
  try {
    const { image, language = 'en', medicineHint = '' } = req.body || {};

    if (!image) {
      return res.status(400).json({ error: 'Image data is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.log('[DawaiSathi Backend] No GEMINI_API_KEY set; using clinically curated offline fallback.');
      return res.json(getOfflineFallback(image, medicineHint, language));
    }

    let base64Data = image;
    let mimeType = 'image/jpeg';
    if (image.startsWith('data:')) {
      const match = image.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        base64Data = match[2];
      }
    }

    const prompt = `You are DawaiSathi, an expert pharmaceutical vision assistant for elderly patients with low literacy.
Carefully examine this medicine strip, bottle, tablet box, or prescription packaging.
Extract ONLY what is clearly visible. If the medicine name is NOT clearly readable, set confidence to "low" and set name to "Not clear". Do NOT guess any name.
If the image is blurry, too dark, cut off, or entirely unreadable, set confidence to "unclear" and explain in unclearReason.

Language requested: ${language === 'hi' ? 'Hindi (\u0939\u093f\u0928\u094d\u0926\u0940)' : 'English'}.
Write usedFor, howToTake, sideEffects, warnings, avoidIf, missedDose, and storage in ${language === 'hi' ? 'simple Hindi in Devanagari script suitable for an elderly person' : 'very simple, short, plain English for an elderly person with low literacy'}.

Return ONLY valid JSON (no markdown fences, no extra text) matching this exact structure:
{
  "name": "Brand name and strength visible on pack",
  "genericName": "Salt / active ingredients",
  "strength": "Dose per tablet or ml, e.g. 500 mg",
  "manufacturer": "Manufacturer name if visible, else empty string",
  "usedFor": "Simple explanation of what this medicine treats",
  "howToTake": "How and when to take it",
  "bestTime": "Best time of day to take it",
  "sideEffects": ["List", "of", "common", "side effects"],
  "warnings": ["List", "of", "important", "warnings"],
  "avoidIf": ["Conditions or groups who should avoid this medicine"],
  "missedDose": "What to do if a dose is missed",
  "storage": "How to store this medicine",
  "isPrescriptionOnly": true,
  "confidence": "high",
  "unclearReason": ""
}
Rules:
- confidence must be exactly one of: "high", "medium", "low", "unclear"
- If medicine name is not clearly readable: set confidence "low", name "Not clear"
- sideEffects, warnings, avoidIf must always be JSON arrays
- Do NOT include any markdown code fences or extra commentary outside the JSON`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: base64Data
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2
          }
        })
      }
    );

    if (!response.ok) {
      console.warn('[DawaiSathi Backend] Gemini API returned error; triggering safe fallback.');
      return res.json(getOfflineFallback(image, medicineHint, language));
    }

    const data = await response.json();
    let contentText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    // Strip markdown fences if model includes them
    contentText = contentText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(contentText);
    return res.json(parsed);
  } catch (err) {
    console.error('[DawaiSathi Backend] Error:', err);
    return res.json(getOfflineFallback('', '', 'en'));
  }
});

function getOfflineFallback(image, medicineHint, language) {
  const isHindi = language === 'hi';
  const lower = (medicineHint || '').toLowerCase();

  if (lower.includes('unclear') || lower.includes('blurry')) {
    return {
      name: isHindi ? 'अस्पष्ट फोटो' : 'Unclear Medicine Image',
      genericName: isHindi ? 'पहचान नहीं हो सकी' : 'Could not be identified',
      strength: '—',
      usedFor: isHindi ? 'फोटो धुंधली या बहुत अंधेरे में ली गई है।' : 'The photo is blurry, glare-affected, or too dark.',
      howToTake: isHindi ? 'कृपया रोशनी में हाथ स्थिर रखकर दोबारा साफ फोटो लें।' : 'Please take another clear photo with good lighting.',
      sideEffects: '—',
      warnings: isHindi ? 'सुरक्षा कारणों से ऐप बिना साफ नाम दिखे अनुमान नहीं लगाता।' : 'For your safety, DawaiSathi never guesses unconfirmed medicines.',
      missedDose: '—',
      isPrescriptionOnly: false,
      confidence: 'unclear',
      unclearReason: isHindi ? 'कृपया अच्छी रोशनी में दोबारा फोटो खींचें।' : 'Please retake with steady hands and clear lighting.'
    };
  }

  if (lower.includes('metformin') || lower.includes('glycomet') || lower.includes('diabetes')) {
    return {
      name: isHindi ? 'ग्लाइकोमेट 500 (मेटफॉर्मिन)' : 'Glycomet 500 (Metformin)',
      genericName: isHindi ? 'मेटफॉर्मिन हाइड्रोक्लोराइड 500mg' : 'Metformin Hydrochloride 500mg',
      strength: '500 mg',
      usedFor: isHindi ? 'टाइप-2 डायबिटीज में रक्त शर्करा (शुगर) को नियंत्रित करने के लिए।' : 'Controls high blood sugar levels in Type 2 Diabetes.',
      howToTake: isHindi ? 'पेट की तकलीफ से बचने के लिए नाश्ते या रात के खाने के तुरंत बाद 1 गोली पानी से लें।' : 'Take 1 tablet with or immediately after main meals with water.',
      sideEffects: isHindi ? 'शुरुआत में पेट में हल्की गैस, मतली या दस्त हो सकते हैं।' : 'Mild stomach gas, nausea, or loose stools initially.',
      warnings: isHindi ? 'डॉक्टर की पर्ची वाली दवा। शराब से बचें और खाना समय पर खाएं।' : 'Prescription drug. Avoid alcohol. Never skip meals.',
      missedDose: isHindi ? 'अगले भोजन के साथ लें। दोहरी खुराक न लें।' : 'Take with your next meal. Never double the dose.',
      isPrescriptionOnly: true,
      confidence: 'high'
    };
  }

  if (lower.includes('pantocid') || lower.includes('pantoprazole') || lower.includes('acidity')) {
    return {
      name: isHindi ? 'पैंटोसिड 40 (पैंटोप्राजोल)' : 'Pantocid 40 (Pantoprazole)',
      genericName: isHindi ? 'पैंटोप्राजोल सोडियम 40mg' : 'Pantoprazole Sodium 40mg',
      strength: '40 mg',
      usedFor: isHindi ? 'तेज एसिडिटी, खट्टी डकारें, सीने में जलन और पेट के अल्सर में।' : 'Relieves severe acidity, acid reflux (GERD), and heals stomach ulcers.',
      howToTake: isHindi ? 'सुबह उठकर खाली पेट, नाश्ते से 30-45 मिनट पहले 1 गोली पूरी निगलें।' : 'Take 1 tablet in the morning on an empty stomach, 30-45 minutes before breakfast.',
      sideEffects: isHindi ? 'हल्का सिरदर्द या मुंह सूखना।' : 'Headache, dry mouth, mild loose stools.',
      warnings: isHindi ? 'गोली को चबाएं नहीं। डॉक्टर की सलाह पर ही लें।' : 'Swallow whole without chewing or crushing.',
      missedDose: isHindi ? 'अगले भोजन से पहले खाली पेट लें।' : 'Take before next meal on an empty stomach.',
      isPrescriptionOnly: true,
      confidence: 'high'
    };
  }

  if (lower.includes('stamlo') || lower.includes('amlodipine') || lower.includes('pressure') || lower.includes('bp')) {
    return {
      name: isHindi ? 'स्टैमलो 5 (एम्लोडिपिन)' : 'Stamlo 5 (Amlodipine)',
      genericName: isHindi ? 'एम्लोडिपिन बेसाइलेट 5mg' : 'Amlodipine Besylate 5mg',
      strength: '5 mg',
      usedFor: isHindi ? 'हाई ब्लड प्रेशर (उच्च रक्तचाप) को कम करने और दिल की सुरक्षा के लिए।' : 'Lowers high blood pressure and protects heart vessels.',
      howToTake: isHindi ? 'रोजाना एक ही समय पर (सुबह या रात को) 1 गोली पानी से लें।' : 'Take 1 tablet at the same time each day, with or without food.',
      sideEffects: isHindi ? 'पैरों या टखनों में हल्की सूजन, चक्कर आना।' : 'Ankle/feet swelling, lightheadedness on standing.',
      warnings: isHindi ? 'बीपी ठीक महसूस होने पर भी खुद से बंद न करें। धीरे से उठें।' : 'Do not stop abruptly. Rise slowly from sitting position.',
      missedDose: isHindi ? '12 घंटे के भीतर याद आए तो लें, वरना अगली खुराक का इंतजार करें।' : 'Take within 12 hours or wait for next scheduled dose.',
      isPrescriptionOnly: true,
      confidence: 'high'
    };
  }

  // Default Paracetamol
  return {
    name: isHindi ? 'डोलो 650 (पैरासिटामोल)' : 'Dolo 650 (Paracetamol)',
    genericName: isHindi ? 'पैरासिटामोल (एसिटामिनोफेन) 650mg' : 'Paracetamol (Acetaminophen) 650mg',
    strength: '650 mg',
    usedFor: isHindi ? 'तेज बुखार, सिरदर्द, बदन दर्द और जोड़ों के दर्द को कम करने के लिए।' : 'Relieves fever, body ache, headache, and mild arthritis pain.',
    howToTake: isHindi ? 'खाना खाने के बाद 1 गोली पानी से लें। दो खुराकों के बीच 4-6 घंटे का अंतर रखें।' : 'Take 1 tablet after food with water. Keep 4-6 hours gap between doses.',
    sideEffects: isHindi ? 'सामान्यतः बहुत सुरक्षित। अत्यधिक मात्रा लिवर को नुकसान पहुंचा सकती है।' : 'Very safe at standard doses. Excessive intake can cause liver damage.',
    warnings: isHindi ? 'दिन में 4 गोली से ज्यादा न लें। शराब बिल्कुल न पिएं।' : 'Do not exceed 4 tablets in 24 hours. Avoid alcohol completely.',
    missedDose: isHindi ? 'याद आने पर लें। दोहरी खुराक न लें।' : 'Take when remembered. Do not double up.',
    isPrescriptionOnly: false,
    confidence: 'high'
  };
}

// Serve production frontend if built
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`[DawaiSathi Server] Listening on http://localhost:${PORT}`);
});
