CardVault AI Royal v3.0 — Complete Modular AI Business Card PWA
iPhone နှင့် Android ဖုန်းများတွင် Install App (Home Screen) အဖြစ် တင်သုံးနိုင်သော OpenAI Vision + Perspective Auto-Crop + Voice-to-Note + Ask-My-Vault AI Assistant + Firebase Cloud Sync ပါဝင်သည့် ပြည့်စုံသော PWA ဖြစ်ပါသည်။
၁။ ဖိုင်ဖွဲ့စည်းပုံ (Modular Architecture)
`index.html` — UI Skeleton နှင့် `window.FIREBASE_CONFIG` (နှင့် optional `window.AI_CONFIG.proxyUrl`)
`styles.css` — Theme No. 2 (Royal Purple & Champagne Gold) High-Contrast + iPhone Safe-Area
`js/i18n.js` — EN / မြန်မာ ၁၀၀% သီးခြားခွဲထားသော ဘာသာစကားဖိုင်
`js/utils.js` — DOM, Phone Normalization, Toast/Undo, Modal, SHA-256 PIN Helper
`js/db.js` — IndexedDB v2 + Firebase JS SDK `13.5.1` Auth/Firestore Offline-Resilient Sync
`js/crop.js` — Auto 4-Corner Edge Detection + Pure JS Perspective Warp + Loupe + Filters
`js/ai.js` — OpenAI Vision Dual-Side Scanner, Batch Queue, Smart Paste, Voice Transcribe (`gpt-4o-mini-transcribe`), AI Writer, Ask-My-Vault Assistant, AI Auto-Tag/Enrich, Usage & MMK Cost Tracker
`js/qr.js` — Multi-Profile vCard 3.0 QR, Luxury QR Pass PNG, 4-Theme Digital Card PNG Maker, `jsQR` iOS Camera Scanner
`js/export.js` — Multi-sheet Excel `.xlsx`, UTF-8 BOM `.csv`, Bulk `.vcf`, JSON Backup/Restore, A4 Print Directory, `.ics` Calendar
`js/main.js` — UI Controller, Batch Selection Mode, Undo Delete, App PIN Lock, PWA Registration
`icons/` — App Icon PNG ၈ မျိုး (`apple-touch-icon.png` 180×180 ပါဝင်)
`manifest.json`, `sw.js` (`v3.0.0`), `firestore.rules`
`cloudflare-worker/` — Optional Proxy Worker (`/chat/completions` + `/audio/transcriptions`)
၂။ Deploy လုပ်နည်း (GitHub Pages + Firebase)
Firebase Console:
Authentication → Sign-in method တွင် Email/Password နှင့် Google ကို Enable လုပ်ပါ။
Authentication → Settings → Authorized domains ထဲသို့ `yourusername.github.io` ထည့်ပါ။
Firestore Database → Rules တွင် `firestore.rules` ကုဒ်ကို ကူးထည့် Publish လုပ်ပါ။
`index.html` ပြင်ဆင်ခြင်း:
`window.FIREBASE_CONFIG = { ... };` ထဲတွင် မိမိ၏ Firebase Web App Config ထည့်ပါ (`window.FIREBASE_CONFIG =` အမည် မပြောင်းပါနှင့်)။
လုံခြုံရေး: OpenAI Key (`sk-proj-...`) ကို Public GitHub HTML ထဲ လုံးဝ မထည့်ပါနှင့်။
GitHub Pages Upload:
ZIP ဖြည်ပြီး ထွက်လာသမျှ ဖိုင်နှင့် folder အားလုံး (`js/`, `icons/`, `index.html`, `styles.css`, `manifest.json`, `sw.js`) ကို repository root ထဲသို့ Upload / Push လုပ်ပါ။
OpenAI API Key ထည့်သုံးခြင်း:
နည်းလမ်း (၁) — စက်ထဲတွင်သာ သိမ်းသုံး: App ဖွင့် → Hub → AI Scanner & Writer တွင် OpenAI Key ထည့်ပြီး Model (`gpt-6-luna`, `gpt-5.4-mini`, သို့ `gpt-6.1-terra`) ရွေးကာ Save Key → Test Key နှိပ်ပါ။ (Key သည် ထိုစက်၏ `localStorage` ထဲတွင်သာ နေပါသည်)။
နည်းလမ်း (၂) — Cloudflare Worker Proxy (အလုံခြုံဆုံး): `cloudflare-worker/worker.js` ကို Cloudflare Workers Free plan တွင် Deploy လုပ် → Secret `OPENAI_API_KEY` နှင့် Variable `ALLOWED_ORIGIN` ထည့် → ရလာသော URL ကို `index.html` ထဲက `window.AI_CONFIG.proxyUrl` တွင် ထည့်ပါ။
iPhone Install:
Safari ဖြင့် URL ဖွင့် → Share (□↑) → Add to Home Screen နှိပ်ပါ။
Version အဟောင်းမှ Update တင်ပါက DevTools → Application → Service Workers တွင် အဟောင်း Unregister လုပ်ပြီး Clear site data / Hard Refresh ပြုလုပ်ပါ။
