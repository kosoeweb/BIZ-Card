CardVault Royal — Private Business Card Wallet (Zero AI PWA)
iPhone နှင့် Android ဖုန်းများတွင် Install App (Home Screen) အဖြစ် တင်သုံးနိုင်သော AI လုံးဝမပါ Business Card Wallet, 3D Flip Viewer, QR Pass, Smart Paste နှင့် Contact Manager ဖြစ်ပါသည်။
၁။ ဖိုင်ဖွဲ့စည်းပုံ (Files)
`index.html` — App ဖွဲ့စည်းပုံနှင့် `window.FIREBASE_CONFIG` ထည့်ရမည့်နေရာ
`styles.css` — Royal Purple & Champagne Gold UI + iPhone Safe-Area Support
`app.js` — Business logic အားလုံး (EN / မြန်မာ ၁၀၀% ခွဲထုတ်ထား)
`manifest.json` — Install App (PWA) ချိန်ညှိချက်
`sw.js` — Offline cache Service Worker
`icons/` — iPhone (`apple-touch-icon.png` 180×180), Android, Maskable နှင့် Favicon PNG icons
`firestore.rules` — Firebase Firestore Security Rules
၂။ Firebase ပြင်ဆင်နည်း (Spark Free Tier — ကတ်မလိုပါ)
Firebase Console တွင် Project အသစ်ဖွင့်ပါ။
Authentication → Sign-in method တွင်:
Google ကို Enable လုပ်ပါ (GitHub Pages ပေါ်မှ Sign-In ရစေရန် Authorized domains ထဲသို့ `yourusername.github.io` ထည့်ပေးပါ)။
iPhone Home Screen App တွင် Popup အခက်အခဲမရှိစေရန် Email/Password ကိုပါ Enable လုပ်ထားနိုင်ပါသည်။
Firestore Database → Create database (Production mode) ရွေးပြီး `Rules` tab တွင် `firestore.rules` ထဲက ကုဒ်ကို ကူးထည့်ကာ Publish လုပ်ပါ။
(ကတ်ပုံများကို ချုံ့ပြီး Firestore ထဲတွင် သိမ်းပေးထားသဖြင့် Blaze billing လိုအပ်သော Firebase Storage သုံးစရာမလိုပါ။)
Project Settings → Your apps → Web (`</>`) မှ `firebaseConfig` ကို ကူးယူပါ။
`index.html` ဖိုင်ကိုဖွင့်ပြီး `window.FIREBASE_CONFIG = { ... };` နေရာတွင် မိမိ၏ တန်ဖိုးများဖြင့် အစားထိုး သိမ်းပါ။
၃။ GitHub Pages ပေါ် တင်နည်း
GitHub တွင် Repository အသစ်ဖွင့်ပါ (ဥပမာ `cardvault`)။
ဖိုင်များအားလုံး (`icons/` folder အပါအဝင်) ကို Repository root ထဲသို့ Upload / Push လုပ်ပါ။
Repository Settings → Pages → Build and deployment တွင် Branch: `main`, Folder: `/ (root)` ရွေးပြီး Save နှိပ်ပါ။
၁–၂ မိနစ်အတွင်း `https://yourusername.github.io/cardvault/` တွင် App ပွင့်လာပါမည်။
၄။ iPhone တွင် App အဖြစ် Install လုပ်နည်း
Safari ဖြင့် GitHub Pages URL ကိုဖွင့်ပါ (Chrome မဟုတ်ဘဲ Safari သုံးရပါမည်)။
အောက်ခြေ Share (□↑) ခလုတ်ကို နှိပ်ပါ။
Add to Home Screen ကို ရွေးပြီး Add နှိပ်ပါ — Royal Purple & Gold App Icon လှလှလေးဖြင့် Native App ကဲ့သို့ ပေါ်လာပါမည်။
App ကို ဖွင့်ပြီး Hub → Sign In မှ Google သို့မဟုတ် Email/Password ဖြင့် ဝင်လိုက်ပါက ဖုန်းနှင့် ကွန်ပျူတာကြား ဒေတာအားလုံး Real-time Sync ဖြစ်ပါမည်။
၅။ iPhone Live Text ဖြင့် ကတ်စာသား ကူးထည့်နည်း (No AI)
iPhone Camera သို့မဟုတ် Photos တွင် ကတ်ပုံကို ဖွင့်ပြီး ညာဘက်အောက်ခြေ Live Text icon ကို နှိပ်ကာ စာသားအားလုံး Copy လုပ်ပါ။
CardVault တွင် `+` → Smart Paste ကိုနှိပ်ပြီး Paste → Parse နှိပ်ရုံဖြင့် အမည်၊ ဖုန်း၊ Email၊ Website၊ ကုမ္ပဏီနှင့် လိပ်စာများ အလိုအလျောက် ပြည့်သွားပါမည်။
၆။ မှတ်ချက်
ကုဒ်ထဲတွင် `firebaseConfig` မထည့်ရသေးမီ စမ်းသပ်ဖွင့်ကြည့်ပါက Local Offline Mode (`IndexedDB`) ဖြင့် အလိုအလျောက် အလုပ်လုပ်ပေးပါမည်။
အပြင်တင်ပြီးနောက် ကုဒ်အသစ်ပြင်ပါက `sw.js` ထဲက `CACHE_VERSION` (ဥပမာ `v1.0.1`) ကို တိုးပေးပါ။