# DawaiSathi (दवाई साथी) — Medicine Helper for Seniors

**DawaiSathi** is a responsive, production-grade Progressive Web Application (PWA) designed specifically for elderly patients, users with weak eyesight, and individuals with low tech literacy.

It bridges the healthcare communication gap by helping seniors:
1. **Understand health conditions** and learn which medicine classes are commonly used, with clear prescription warnings and safe home-care tips.
2. **Scan medicine strips, bottles, or boxes** using their camera or photo upload to understand what the medicine is for, how and when to take it, side effects, and warnings in simple, non-jargon language.
3. **Manage daily doses** with large, high-visibility tactile schedules and conflict/interaction checks.
4. **Access immediate emergency help** with 1-tap SOS dialing and life-saving warning signs.

---

## 🌟 Key Accessibility Features for Seniors

| Feature | Implementation | Benefit for Elderly Users |
| :--- | :--- | :--- |
| **Typography Scale (A+/A-)** | Minimum body text is **20px** (`text-size-normal`). User can toggle to **24px** (`text-size-large`) or **28px** (`text-size-xlarge`). | Readable without reading glasses at arm's length. |
| **3 High-Contrast Themes** | 1. **Warm High Contrast** (Slate on warm cream `#FFFDF9`)<br>2. **Dark High Contrast** (OLED `#0B0F19` with neon accents)<br>3. **Yellow & Black** (`#FFE600` on black `#000000`) | Supports cataracts, glaucoma, macular degeneration, and glare sensitivity. |
| **Large Touch Targets** | Minimum **56px × 56px** for all buttons, inputs, tabs, and list items. | Accommodates hand tremors, joint stiffness, and imprecise taps. |
| **Voice Input (STT)** | Speech-to-Text microphone button on search boxes. | Eliminates typing difficulty for non-tech-literate seniors. |
| **Text-to-Speech (TTS)** | "🔊 Read Aloud" / "सुनिए" button on all scan results and condition guides using the Web Speech API. | Allows users who cannot read small print to listen comfortably. |
| **Bilingual Out of the Box** | English and Hindi (हिन्दी) toggle with conversational wording. | Easy comprehension in native language. |
| **Offline & Privacy First** | Zero login required. All reminders, schedules, and custom emergency contacts are stored securely in `localStorage`. | Protects personal health data and works without internet. |

---

## 📱 4 Core Modules

### 1. 📷 Medicine Scanner
- Point camera steadily or upload a photo of any medicine packaging.
- AI layer powered by **Gemini 2.5/Flash Vision API** with a strict JSON schema:
  - Medicine name and generic salt composition
  - What it is used for
  - How and when to take (before/after food)
  - Common side effects
  - Warnings (alcohol, driving, liver/kidney cautions)
  - What to do if a dose is missed
  - Confidence rating (High, Medium, Low, Unclear)
- **Safety Rejection**: If an image is blurry or dark, the app refuses to guess and asks the user to retake with tips.
- **Built-in Sample Strips**: 4 realistic test strips (Dolo 650, Glycomet 500, Pantocid 40, Stamlo 5) and an unclear test strip so evaluators can test immediately without a camera.
- **Add to Schedule**: 1-click addition directly into the daily medication schedule.

### 2. 🩺 Condition-to-Medicine Guide
- Comprehensive database of **20+ common conditions** (Fever, Diabetes, Hypertension, Acidity, Joint Pain, Constipation, Asthma, Vertigo, etc.).
- **Voice search** and instant text filtering.
- **🚨 Red Flags Alert Box**: Clear list of symptoms requiring immediate emergency medical care.
- **💊 Commonly Used Medicines**: Labeled with **Prescription (Rx)** vs **Over-the-Counter (OTC)** badges.
- **🍵 Safe Home-Care Tips**: Hydration, diet, posture, and resting advice.

### 3. ⏰ My Daily Schedule & Reminders
- Simple 4-slot daily timeline:
  - 🌅 **Morning (सुबह)** — 8:00 AM
  - ☀️ **Afternoon (दोपहर)** — 1:00 PM
  - 🌇 **Evening (शाम)** — 6:00 PM
  - 🌙 **Night (रात)** — 9:00 PM
- **Tactile "Mark as Taken" Button**: Toggles to green checkmark with exact timestamp (e.g., `Taken at 8:15 AM`).
- **Synthetic Web Audio Chime**: Melodic two-tone chime plays when medicine is taken or alarm triggers.
- **Automated Interaction Checker**: Cross-checks saved medicines against clinically known interaction pairs (e.g. Aspirin + Ibuprofen) and highlights a high-visibility warning banner.

### 4. 🚨 Emergency Section
- **1-Tap SOS Calling**: Direct `tel:112` and `tel:108` ambulance buttons.
- **Editable Emergency Contacts**: Quick-dial cards for family members and doctors.
- **Warning Signs Checklist**: Visual cards for FAST stroke signs, chest pain, and severe breathlessness.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation
```bash
# Clone or navigate to the repository
cd antigravity.tracker

# Install dependencies
npm install
```

### Environment Configuration (.env)
Create or edit `.env` in the root directory:
```env
# Optional: Add your Google Gemini API Key for live AI vision recognition
# Get an API key from https://aistudio.google.com/
GEMINI_API_KEY=your_gemini_api_key_here

PORT=3001
```
> **Note**: If `GEMINI_API_KEY` is not provided, DawaiSathi automatically falls back to its built-in clinical database matcher, ensuring the app remains 100% functional and testable out of the box!

### Running Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Running Production Server
```bash
npm run build
npm start
```
Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## 🌐 Adding New Languages

DawaiSathi is designed with an extensible i18n structure in `src/i18n/translations.json`.

To add a new language (e.g., Bengali `bn` or Tamil `ta`):
1. Open `src/i18n/translations.json`.
2. Add a new key corresponding to the language code:
```json
{
  "en": { ... },
  "hi": { ... },
  "bn": {
    "appTitle": "ওষুধ সাথী",
    "appSubtitle": "বয়স্কদের জন্য সহজ ওষুধ সহায়ক",
    "navScan": "স্ক্যান করুন",
    "navConditions": "রোগের নির্দেশিকা",
    "navMedicines": "আমার ওষুধ",
    "navEmergency": "জরুরী সহায়তা",
    ...
  }
}
```
3. Update `src/context/LanguageContext.jsx` or add a language picker option in `Header.jsx`.

---

## 📚 Extending the Knowledge Base

The medicine knowledge base resides in `src/data/medicineDatabase.json`.

### Adding a Condition:
```json
{
  "id": "new-condition-id",
  "icon": "🩺",
  "name_en": "Condition Name",
  "name_hi": "बीमारी का नाम",
  "summary_en": "Short description...",
  "summary_hi": "संक्षिप्त विवरण...",
  "red_flags_en": ["Emergency symptom 1", "Emergency symptom 2"],
  "red_flags_hi": ["आपातकालीन लक्षण 1"],
  "home_care_en": ["Safe tip 1"],
  "home_care_hi": ["सुरक्षित उपाय 1"],
  "medicine_classes": [
    {
      "class_name_en": "Class Name",
      "class_name_hi": "वर्ग का नाम",
      "medicines": ["paracetamol-650"]
    }
  ]
}
```

### Adding a Medicine:
```json
{
  "id": "new-medicine-id",
  "name": "Brand Name",
  "genericName": "Salt Name",
  "strength": "500 mg",
  "type": "Tablet",
  "prescriptionRequired": true,
  "usedFor_en": "Description of usage...",
  "usedFor_hi": "उपयोग का विवरण...",
  "howToTake_en": "Timing and food instructions...",
  "howToTake_hi": "कब और कैसे लें...",
  "sideEffects_en": "Side effects...",
  "sideEffects_hi": "दुष्प्रभाव...",
  "warnings_en": "Safety precautions...",
  "warnings_hi": "सावधानियां...",
  "missedDose_en": "Missed dose instructions...",
  "missedDose_hi": "छूटी खुराक के नियम..."
}
```

---

## 🔒 Safety & Legal Compliance
- **First Launch Disclaimer**: All users are presented with a consent modal explaining that DawaiSathi is an educational helper and not a substitute for a healthcare professional.
- **No Self-Prescription**: Dosages are general guidelines. Prescription medicines are distinctly flagged with `Rx (Doctor Only)` badges.
- **Privacy First**: Zero third-party tracker scripts. Health records stay on the patient's device.
