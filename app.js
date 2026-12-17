/* =====================================================================
   CardVault Royal — Zero-AI Business Card Wallet & QR Pass (ES Module)
   Full iPhone-first PWA · Firebase Cloud Sync + IndexedDB Offline Cache
   100% Clean Bilingual UI (EN / မြန်မာ) · Zero AI / Zero External API Keys
   ===================================================================== */

const DB_NAME = 'CardVaultDB';
const DB_VER = 1;
const FIREBASE_VER = '13.5.1';
const MAX_IMG_BYTES_COMBINED = 780000; // safe margin under Firestore 1 MiB doc cap

// Detect whether user has replaced placeholder firebaseConfig inside index.html
function isFirebaseConfigured() {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey || !cfg.projectId) return false;
  if (String(cfg.apiKey).startsWith('YOUR_') || String(cfg.projectId).startsWith('YOUR_')) return false;
  return true;
}

// ======================= ZERO-MIXED BILINGUAL DICTIONARY =======================
const I18N = {
  en: {
    brandBadge: 'ROYAL',
    syncLocal: 'Local Mode',
    syncOffline: 'Offline Cache',
    syncSyncing: 'Syncing...',
    syncSynced: 'Cloud Synced',
    searchPlaceholder: 'Search name, company, phone, tag...',
    sortNewest: 'Newest',
    sortName: 'Name A–Z',
    sortCompany: 'Company',
    sortFollowup: 'Follow-up',
    sortFav: 'Favorites',
    filterAll: 'All',
    filterFav: 'Favorites',
    filterNoPhoto: 'Virtual',
    cardsCount: (n) => `${n} ${n === 1 ? 'card' : 'cards'}`,
    flipHint: 'Tap card to flip ↻',
    frontTag: 'FRONT',
    backTag: 'BACK',
    noBackHint: 'No back image saved',
    tapAddBack: 'Edit card to add back side',
    activeEventPrefix: 'Event Mode:',
    emptyTitle: 'Your Card Vault is Empty',
    emptyDesc: 'Capture a card photo, scan a QR code, paste Live Text, or load 3 sample cards to explore.',
    emptyAddBtn: 'Add First Card',
    emptySampleBtn: 'Load 3 Samples',
    followupsTitle: 'Follow-ups',
    followupsSubtitle: 'Scheduled contact reminders & calendar sync',
    fuPending: 'Upcoming',
    fuOverdue: 'Overdue',
    fuDone: 'Completed',
    fuEmptyTitle: 'All Caught Up',
    fuEmptyDesc: 'No reminders in this list right now.',
    markDone: 'Done',
    reopen: 'Reopen',
    calendarBtn: 'Calendar',
    myqrTitle: 'My Digital Pass',
    myqrSubtitle: 'Share your contact via scannable vCard QR',
    newProfile: '+ Profile',
    qrLogoToggle: 'Show emblem inside QR',
    qrDownloadPass: 'Save Pass PNG',
    qrShareVcf: 'Share Contact',
    qrCopyInfo: 'Copy Details',
    qrMakeCard: 'Card PNG',
    defaultProfileLabel: 'Business',
    hubTitle: 'Vault Hub',
    hubSubtitle: 'Sync, templates, analytics & backups',
    accountLocalName: 'Local Device Vault',
    accountLocalSub: 'Data is saved privately in this browser',
    accountDemoName: 'Offline Vault',
    accountDemoSub: 'Add Firebase config in index.html to enable cloud sync',
    accountNotSignedIn: 'Cloud Ready',
    accountNotSignedInSub: 'Sign in to sync cards across iPhone & PC',
    btnSignIn: 'Sign In',
    btnSignOut: 'Sign Out',
    btnSyncNow: 'Sync Now',
    btnUploadLocal: 'Upload Local Cards',
    statTotal: 'Total Cards',
    statFav: 'Favorites',
    statPhotos: 'With Photos',
    statFollowups: 'Pending',
    tagChartTitle: 'Top Tags Breakdown',
    noTagsYet: 'Add tags to your cards to view insights.',
    toolsTitle: 'Smart Tools',
    eventToolTitle: 'Event / Expo Quick-Tag',
    eventToolDesc: 'Auto-tag every new card you add',
    eventToolActive: (ev) => `Active: ${ev}`,
    tplToolTitle: 'Message Templates',
    tplToolDesc: 'Customize Viber / WhatsApp / Email replies',
    dupToolTitle: 'Duplicate Finder',
    dupToolDesc: 'Find matching phone numbers or emails',
    makerToolTitle: 'Digital Card Maker',
    makerToolDesc: 'Create Royal PNG business cards',
    exportTitle: 'Export & Backup',
    expXlsx: 'Excel (.xlsx)',
    expCsv: 'CSV (UTF-8)',
    expVcf: 'All Contacts (.vcf)',
    expJson: 'JSON Backup',
    includeImgs: 'Include card photos in JSON backup',
    importTitle: 'Import & Restore',
    impVcf: 'Import .vcf',
    impJson: 'Restore JSON',
    storageTitle: 'Card Image Storage',
    storageDesc: 'Compressed JPEG images keep sync fast and free-tier friendly.',
    loadSamples: 'Load Samples',
    clearAll: 'Clear All',
    iosHintTitle: 'Install on iPhone',
    iosHintDesc: 'In Safari, tap Share then "Add to Home Screen" for full-screen app mode with the Royal icon.',
    navCards: 'Cards',
    navFollowups: 'Follow-up',
    navQr: 'My QR',
    navHub: 'Hub',
    addSheetTitle: 'Add Contact Card',
    optPhotoTitle: 'Camera / Gallery',
    optPhotoDesc: 'Front & back photo + crop studio',
    optPasteTitle: 'Smart Paste',
    optPasteDesc: 'Auto-fill from iPhone Live Text',
    optQrTitle: 'Scan QR / vCard',
    optQrDesc: 'Live camera or QR image',
    optManualTitle: 'Manual Entry',
    optManualDesc: 'Type details & tags directly',
    optVcfTitle: 'Import .vcf',
    optVcfDesc: 'Load from phone contacts',
    optMakerTitle: 'Card PNG Maker',
    optMakerDesc: 'Design a digital card image',
    formAddTitle: 'New Card',
    formEditTitle: 'Edit Card',
    save: 'Save',
    frontSlot: 'Front Side',
    backSlot: 'Back Side',
    camBtn: 'Camera',
    galBtn: 'Gallery',
    editBtn: 'Crop',
    formPasteBtn: 'Smart Paste',
    formGenFrontBtn: 'Generate Card PNG',
    lblName: 'Full Name *',
    phName: 'e.g. Alexander Sterling',
    lblTitle: 'Job Title',
    phTitle: 'e.g. Managing Director',
    lblCompany: 'Company / Organization',
    phCompany: 'e.g. Aurelia Holdings',
    lblPhones: 'Phone(s) (comma separated)',
    phPhones: '+95 9 123 456 789, +95 9 987 654 321',
    lblEmail: 'Email Address',
    phEmail: 'name@company.com',
    lblWebsite: 'Website',
    phWebsite: 'https://company.com',
    lblAddress: 'Address',
    phAddress: 'Street, Township, City',
    lblTags: 'Tags (comma separated)',
    phTags: 'VIP, Client, Supplier',
    lblEvent: 'Event / Where Met',
    phEvent: 'e.g. Tech Expo 2026',
    lblNotes: 'Meeting Notes',
    phNotes: 'Key discussion points...',
    lblFuDate: 'Follow-up Date & Time',
    lblFuNote: 'Reminder Note',
    phFuNote: 'e.g. Send quotation',
    lblFavorite: 'Mark as Favorite',
    cropTitle: 'Crop & Enhance Card',
    cropHint: 'Drag image to align inside frame · Adjust zoom & lighting',
    autoEnhance: 'Auto',
    bwDoc: 'Crisp B&W',
    reset: 'Reset',
    apply: 'Apply',
    lblZoom: 'Zoom',
    lblBrightness: 'Brightness',
    lblContrast: 'Contrast',
    pasteTitle: 'Smart Paste (Live Text)',
    pasteTip: 'Tip: On iPhone Camera or Photos, tap the Live Text icon on any card, copy the text, paste below, and tap Parse.',
    pastePlaceholder: 'Paste copied text from business card, email signature, or Viber...',
    pasteClipboard: 'Paste Clipboard',
    parseBtn: 'Parse Text',
    applyFields: 'Apply to Card Form',
    pasteNothing: 'No contact details detected yet. Try adding a phone, email, or name line.',
    qrScanTitle: 'Scan QR / vCard',
    qrScanReady: 'Point rear camera at a vCard or contact QR code',
    qrScanUpload: 'Choose QR Image from Gallery',
    qrCamError: 'Camera unavailable. You can still upload a QR screenshot below.',
    qrNotFound: 'No QR code found in this image.',
    qrUnsupported: 'QR reader library failed to load. Check internet connection once to cache it.',
    detailHeader: 'Contact Details',
    flipCardBtn: 'Flip Card',
    zoomCardBtn: 'Zoom',
    showQrBtn: 'Show QR',
    actCall: 'Call',
    actSms: 'SMS',
    actWhatsApp: 'WhatsApp',
    actViber: 'Viber',
    actEmail: 'Email',
    actWeb: 'Website',
    actMaps: 'Maps',
    actCopy: 'Copy',
    tplSectionTitle: 'Quick Message Templates',
    tplMailBtn: 'Email',
    tplCopyBtn: 'Copy',
    detailFuTitle: 'Follow-up Reminder',
    detailFuSave: 'Save Reminder',
    detailFuIcs: 'Add to Calendar (.ics)',
    detailNotesTitle: 'Meeting Notes',
    saveNotes: 'Save Notes',
    saveVcf: 'Save to Contacts (.vcf)',
    shareCard: 'Share',
    deleteCard: 'Delete',
    quickNotes: ['Met at booth', 'Requested quote', 'Decision maker', 'Call next week'],
    cardQrTitle: 'Contact QR Code',
    downloadQr: 'Save QR PNG',
    makerTitle: 'Digital Card Maker',
    mkNamePh: 'Full Name',
    mkTitlePh: 'Job Title',
    mkCompanyPh: 'Company',
    mkPhonePh: 'Phone',
    mkEmailPh: 'Email',
    mkWebPh: 'Website',
    stRoyal: 'Royal Gold',
    stObsidian: 'Obsidian',
    stIvory: 'Ivory Gold',
    mkQrLbl: 'Include mini vCard QR',
    mkDownload: 'Download PNG',
    mkAttach: 'Use as Front',
    profNewTitle: 'New Digital Profile',
    profEditTitle: 'Edit Profile',
    pfLabel: 'Profile Label (e.g. Work / Personal)',
    pfName: 'Your Full Name *',
    pfTitle: 'Your Job Title',
    pfCompany: 'Your Company',
    pfPhone: 'Your Phone',
    pfEmail: 'Your Email',
    pfWebsite: 'Your Website',
    pfAddress: 'Your Address',
    delete: 'Delete',
    tplMgrTitle: 'Message Templates',
    tplAddNew: '+ New',
    tplVarsTip: 'Placeholders: {name}, {company}, {title}, {event}, {myName}, {myCompany}, {myPhone}',
    tplEditTitle: 'Template Editor',
    tplNamePh: 'Template Title',
    tplBodyPh: 'Write message template...',
    cancel: 'Cancel',
    dupTitle: 'Duplicate Finder',
    dupNone: 'No duplicate contacts found. Your vault is clean!',
    dupMerge: 'Merge & Keep',
    dupDeleteRight: 'Delete Duplicate',
    phonePickTitle: 'Choose Phone Number',
    evTitle: 'Event / Expo Quick-Tag',
    evDesc: 'Set a current event or meeting name. Every new card saved will automatically include this tag.',
    evPh: 'e.g. Myanmar Build Expo 2026',
    clear: 'Clear',
    authTitle: 'Cloud Sync Sign In',
    authDesc: 'Sign in with Google or Email/Password to keep your cards synced across iPhone and desktop.',
    authOr: 'or use email',
    authEmailPh: 'Email address',
    authPwPh: 'Password (min 6 chars)',
    authSignInBtn: 'Sign In',
    authSignUpBtn: 'Create Account',
    authResetBtn: 'Forgot password?',
    authResetSent: 'Password reset email sent.',
    confirmDeleteCardTitle: 'Delete Card?',
    confirmDeleteCardMsg: (n) => `Remove "${n}" permanently from your vault?`,
    confirmDeleteProfTitle: 'Delete Profile?',
    confirmDeleteProfMsg: 'Remove this digital QR profile?',
    confirmClearTitle: 'Clear All Cards?',
    confirmClearMsg: 'This will remove every card in your vault. Export a backup first if needed.',
    confirmRestoreTitle: 'Restore Backup',
    confirmRestoreMsg: (n) => `Found ${n} cards. Replace existing vault or merge?`,
    btnReplace: 'Replace',
    btnMerge: 'Merge',
    ok: 'Confirm',
    noPhoneErr: 'No phone number saved on this card.',
    noEmailErr: 'No email address saved on this card.',
    nameRequired: 'Please enter a contact name.',
    copied: 'Copied to clipboard.',
    saved: 'Saved.',
    deleted: 'Deleted.',
    merged: 'Merged duplicate cards.',
    syncedMsg: 'Synced with Cloud.',
    uploadedLocal: (n) => `Uploaded ${n} local cards to Cloud.`,
    samplesLoaded: '3 sample cards added.',
    exportedFile: (f) => `Exported ${f}`,
    importedCount: (n) => `Imported ${n} contacts.`,
    invalidFile: 'Invalid backup or vCard file.',
    noExportCards: 'No cards to export yet.',
    noReminderDate: 'Pick a reminder date and time first.',
    vcardShareTitle: 'Business Card',
    defaultTags: ['VIP', 'Client', 'Supplier', 'Partner', 'Expo'],
    excelHeaders: ['Name', 'Job Title', 'Company', 'Phones', 'Email', 'Website', 'Address', 'Tags', 'Event', 'Notes', 'Follow-up', 'Favorite'],
    yes: 'Yes',
    no: 'No',
    qrPassFooter: 'Scan with camera to save contact',
    fieldLabels: { phones: 'Phone', email: 'Email', website: 'Website', address: 'Address', event: 'Event' },
    defaultTemplates: [
      { id: 't-intro', name: 'Nice Meeting You', body: 'Hello {name},\n\nIt was a pleasure meeting you{event}. Here is my contact information for easy reference.\n\nBest regards,\n{myName}\n{myCompany}\n{myPhone}' },
      { id: 't-quote', name: 'Quotation Follow-up', body: 'Hi {name},\n\nFollowing up on our discussion regarding {company}. Please let me know if you need any further details or our updated quotation.\n\nBest regards,\n{myName}' },
      { id: 't-supplier', name: 'Supplier Inquiry', body: 'Dear {name},\n\nWe would like to inquire about product pricing and availability from {company}. Kindly share your latest catalog when convenient.\n\nThank you,\n{myName}\n{myCompany}' },
      { id: 't-reconnect', name: 'Check-In', body: 'Hello {name},\n\nHope you are doing well! Just checking in to stay connected and see if there is anything we can assist {company} with.\n\nWarm regards,\n{myName}' }
    ],
    sampleCards: [
      {
        name: 'Alexander Sterling', title: 'Managing Director', company: 'Aurelia Global Holdings',
        phones: ['+95 9 450 112 233'], email: 'a.sterling@aurelia.com.mm', website: 'https://aurelia.com.mm',
        address: 'No. 45, Inya Road, Kamayut Township, Yangon', tags: ['VIP', 'Client'], event: 'Executive Summit 2026',
        notes: 'Interested in annual supply partnership.', favorite: true,
        followupDate: '2026-12-20T10:30', followupNote: 'Send revised proposal PDF', followupDone: false
      },
      {
        name: 'Elena Rostova', title: 'Head of Partnerships', company: 'Lumina Tech Systems',
        phones: ['+95 9 777 889 900', '+95 1 540 211'], email: 'elena@luminatech.io', website: 'https://luminatech.io',
        address: 'Tower B, Junction City, Pabedan Township, Yangon', tags: ['Partner'], event: 'Asia Trade Expo 2026',
        notes: 'Discussed co-marketing for Q1 launch.', favorite: false,
        followupDate: '', followupNote: '', followupDone: false
      },
      {
        name: 'David Chen', title: 'Regional Sales Lead', company: 'Meridian Industrial',
        phones: ['+95 9 250 334 455'], email: 'david.chen@meridian-ind.com', website: 'https://meridian-ind.com',
        address: 'Mingaladon Industrial Park, Yangon', tags: ['Supplier'], event: 'Asia Trade Expo 2026',
        notes: 'Requested MOQ list and lead times.', favorite: false,
        followupDate: '2026-12-16T15:00', followupNote: 'Confirm price sheet', followupDone: false
      }
    ]
  },

  my: {
    brandBadge: 'တော်ဝင်',
    syncLocal: 'စက်တွင်းသိမ်း',
    syncOffline: 'အော့ဖ်လိုင်းသိမ်း',
    syncSyncing: 'ချိတ်ဆက်နေသည်...',
    syncSynced: 'ကလောက်ချိတ်ပြီး',
    searchPlaceholder: 'အမည်၊ ကုမ္ပဏီ၊ ဖုန်း၊ အမျိုးအစား ရှာရန်...',
    sortNewest: 'အသစ်ဆုံး',
    sortName: 'အမည်အလိုက်',
    sortCompany: 'ကုမ္ပဏီအလိုက်',
    sortFollowup: 'သတိပေးချက်',
    sortFav: 'အကြိုက်ဆုံး',
    filterAll: 'အားလုံး',
    filterFav: 'အကြိုက်ဆုံး',
    filterNoPhoto: 'ဒီဇိုင်းကတ်',
    cardsCount: (n) => `ကတ် ${n} ခု`,
    flipHint: 'လှန်ကြည့်ရန် နှိပ်ပါ ↻',
    frontTag: 'အရှေ့',
    backTag: 'အနောက်',
    noBackHint: 'အနောက်ဘက်ပုံ မရှိသေးပါ',
    tapAddBack: 'ပြင်ဆင်ခလုတ်မှ အနောက်ပုံထည့်နိုင်ပါသည်',
    activeEventPrefix: 'ပွဲအမည်-',
    emptyTitle: 'လိပ်စာကတ် မရှိသေးပါ',
    emptyDesc: 'ကတ်ဓာတ်ပုံရိုက်ခြင်း၊ ကုဒ်ဖတ်ခြင်း၊ စာသားကူးထည့်ခြင်း သို့မဟုတ် နမူနာကတ် ၃ ခု ထည့်စမ်းနိုင်ပါသည်။',
    emptyAddBtn: 'ကတ်အသစ်ထည့်မည်',
    emptySampleBtn: 'နမူနာ ၃ ခုထည့်မည်',
    followupsTitle: 'ဆက်သွယ်ရန် သတိပေးချက်များ',
    followupsSubtitle: 'ချိန်းဆိုမှုများနှင့် ပြက္ခဒိန်သို့ ထည့်သွင်းခြင်း',
    fuPending: 'လာမည့်စာရင်း',
    fuOverdue: 'ရက်ကျော်',
    fuDone: 'ပြီးစီးပြီး',
    fuEmptyTitle: 'အားလုံး ပြီးစီးပါပြီ',
    fuEmptyDesc: 'ဤစာရင်းတွင် သတိပေးချက် မရှိသေးပါ။',
    markDone: 'ပြီးပြီ',
    reopen: 'ပြန်ဖွင့်',
    calendarBtn: 'ပြက္ခဒိန်',
    myqrTitle: 'ကိုယ်ပိုင် ဒစ်ဂျစ်တယ်ကတ်',
    myqrSubtitle: 'စကင်န်ဖတ်ရုံဖြင့် ဖုန်းထဲ သိမ်းနိုင်သော ကုဒ်',
    newProfile: '+ ကိုယ်ရေး',
    qrLogoToggle: 'ကုဒ်အလယ်တွင် တံဆိပ်ပြမည်',
    qrDownloadPass: 'ကတ်ပုံသိမ်းမည်',
    qrShareVcf: 'မျှဝေမည်',
    qrCopyInfo: 'အချက်အလက်ကူး',
    qrMakeCard: 'ကတ်ပုံထုတ်',
    defaultProfileLabel: 'လုပ်ငန်း',
    hubTitle: 'စီမံခန့်ခွဲမှု ဗဟို',
    hubSubtitle: 'အကောင့်၊ စာပုံစံ၊ စာရင်းဇယားနှင့် အရန်သိမ်းမှု',
    accountLocalName: 'စက်တွင်း ကတ်သိုလှောင်မှု',
    accountLocalSub: 'အချက်အလက်များကို ဤဖုန်းထဲတွင် သိမ်းဆည်းထားပါသည်',
    accountDemoName: 'အော့ဖ်လိုင်း မုဒ်',
    accountDemoSub: 'ကလောက်သုံးရန် ဖိုင်ထဲတွင် ဆက်တင်ထည့်ပြီး တင်ပါ',
    accountNotSignedIn: 'ကလောက် အသင့်ဖြစ်ပြီး',
    accountNotSignedInSub: 'ဖုန်းနှင့် ကွန်ပျူတာကြား ချိတ်ဆက်ရန် ဝင်ရောက်ပါ',
    btnSignIn: 'ဝင်ရောက်မည်',
    btnSignOut: 'ထွက်မည်',
    btnSyncNow: 'ချိန်ညှိမည်',
    btnUploadLocal: 'စက်တွင်းကတ်များ တင်မည်',
    statTotal: 'ကတ်စုစုပေါင်း',
    statFav: 'အကြိုက်ဆုံး',
    statPhotos: 'ဓာတ်ပုံပါကတ်',
    statFollowups: 'ဆက်သွယ်ရန်ကျန်',
    tagChartTitle: 'အမျိုးအစားအလိုက် ကတ်အရေအတွက်',
    noTagsYet: 'စာရင်းမြင်ရန် ကတ်များတွင် အမျိုးအစားတပ်ပါ။',
    toolsTitle: 'အသုံးဝင် ကိရိယာများ',
    eventToolTitle: 'ပွဲအမည် အလိုအလျောက်တပ်',
    eventToolDesc: 'အသစ်ထည့်သမျှ ကတ်တိုင်းတွင် ပွဲအမည် ထည့်ပေးမည်',
    eventToolActive: (ev) => `လက်ရှိပွဲ- ${ev}`,
    tplToolTitle: 'မက်ဆေ့ချ် ပုံစံခွက်များ',
    tplToolDesc: 'နှုတ်ဆက်စာနှင့် ဆက်သွယ်စာများ ပြင်ဆင်ရန်',
    dupToolTitle: 'ထပ်နေသော ကတ်များရှာမည်',
    dupToolDesc: 'ဖုန်း သို့မဟုတ် အီးမေးလ်တူသော ကတ်များ စစ်ဆေးရန်',
    makerToolTitle: 'ဒစ်ဂျစ်တယ်ကတ် ဖန်တီးစက်',
    makerToolDesc: 'တော်ဝင်ဒီဇိုင်း ကတ်ပုံထုတ်ယူရန်',
    exportTitle: 'ထုတ်ယူခြင်းနှင့် အရန်သိမ်းခြင်း',
    expXlsx: 'အိတ်ဆဲလ် (.xlsx)',
    expCsv: 'ဇယားဖိုင် (.csv)',
    expVcf: 'ဖုန်းစာရင်း (.vcf)',
    expJson: 'အရန်ဖိုင် (.json)',
    includeImgs: 'အရန်ဖိုင်တွင် ကတ်ဓာတ်ပုံများ ထည့်သိမ်းမည်',
    importTitle: 'ပြန်လည်ထည့်သွင်းခြင်း',
    impVcf: 'ဖုန်းစာရင်းသွင်း (.vcf)',
    impJson: 'အရန်ဖိုင်ဖွင့် (.json)',
    storageTitle: 'ဓာတ်ပုံ သိုလှောင်မှု ပမာဏ',
    storageDesc: 'ကတ်ပုံများကို အရွယ်အစားချုံ့၍ သိမ်းဆည်းထားပါသည်။',
    loadSamples: 'နမူနာထည့်',
    clearAll: 'အားလုံးဖျက်',
    iosHintTitle: 'အိုင်ဖုန်းတွင် အက်ပ်အဖြစ်ထည့်ရန်',
    iosHintDesc: 'ဆာဖာရီတွင် မျှဝေခလုတ်ကိုနှိပ်ပြီး ပင်မစာမျက်နှာသို့ ထည့်သွင်းပါက အိုင်ကွန်လှလှလေးဖြင့် သုံးနိုင်ပါမည်။',
    navCards: 'ကတ်များ',
    navFollowups: 'သတိပေး',
    navQr: 'ကိုယ့်ကုဒ်',
    navHub: 'စီမံခန့်ခွဲ',
    addSheetTitle: 'ကတ်အသစ် ထည့်ရန်',
    optPhotoTitle: 'ကင်မရာ / ဓာတ်ပုံရွေး',
    optPhotoDesc: 'အရှေ့/အနောက် ရိုက်ပြီး ဖြတ်ညှိမည်',
    optPasteTitle: 'စာသားကူးထည့်',
    optPasteDesc: 'ဓာတ်ပုံစာသားမှ အလိုအလျောက်ခွဲမည်',
    optQrTitle: 'ကုဒ်ဖတ်မည်',
    optQrDesc: 'ကင်မရာ သို့မဟုတ် ကုဒ်ပုံဖြင့် ဖတ်မည်',
    optManualTitle: 'ကိုယ်တိုင်ရိုက်ထည့်',
    optManualDesc: 'အချက်အလက်များ တိုက်ရိုက်ဖြည့်မည်',
    optVcfTitle: 'ဖုန်းစာရင်းမှ သွင်းမည်',
    optVcfDesc: 'အဆက်အသွယ်ဖိုင် (.vcf) သွင်းရန်',
    optMakerTitle: 'ကတ်ပုံ ဖန်တီးမည်',
    optMakerDesc: 'လှပသော ဒစ်ဂျစ်တယ်ကတ် ထုတ်မည်',
    formAddTitle: 'ကတ်အသစ်',
    formEditTitle: 'ကတ်ပြင်ဆင်ရန်',
    save: 'သိမ်းမည်',
    frontSlot: 'အရှေ့မျက်နှာ',
    backSlot: 'အနောက်မျက်နှာ',
    camBtn: 'ကင်မရာ',
    galBtn: 'ဓာတ်ပုံရွေး',
    editBtn: 'ဖြတ်ညှိ',
    formPasteBtn: 'စာသားကူးထည့်',
    formGenFrontBtn: 'ဒီဇိုင်းကတ် ထုတ်မည်',
    lblName: 'အမည်အပြည့်အစုံ *',
    phName: 'ဥပမာ- ဦးကျော်ဇင်',
    lblTitle: 'ရာထူး',
    phTitle: 'ဥပမာ- မန်နေဂျင်းဒါရိုက်တာ',
    lblCompany: 'ကုမ္ပဏီ / အဖွဲ့အစည်း',
    phCompany: 'ဥပမာ- ရွှေသဇင် ကုမ္ပဏီ',
    lblPhones: 'ဖုန်းနံပါတ်များ (ကော်မာခံရေးပါ)',
    phPhones: '၀၉ ၄၅၀ ၁၁၂ ၂၃၃, ၀၉ ၇၇၇ ၈၈၉ ၉၀၀',
    lblEmail: 'အီးမေးလ်',
    phEmail: 'name@company.com',
    lblWebsite: 'ဝက်ဘ်ဆိုက်',
    phWebsite: 'https://company.com',
    lblAddress: 'လိပ်စာ',
    phAddress: 'လမ်း၊ မြို့နယ်၊ မြို့',
    lblTags: 'အမျိုးအစားများ (ကော်မာခံရေးပါ)',
    phTags: 'အထူးဧည့်သည်, ဖောက်သည်, ကုန်ပေးသူ',
    lblEvent: 'တွေ့ဆုံခဲ့သော ပွဲ/နေရာ',
    phEvent: 'ဥပမာ- စီးပွားရေးပြပွဲ ၂၀၂၆',
    lblNotes: 'မှတ်စုများ',
    phNotes: 'ဆွေးနွေးခဲ့သည့် အချက်များ...',
    lblFuDate: 'ပြန်ဆက်သွယ်ရန် နေ့စွဲ/အချိန်',
    lblFuNote: 'သတိပေးမှတ်ချက်',
    phFuNote: 'ဥပမာ- ဈေးနှုန်းစာရင်း ပို့ပေးရန်',
    lblFavorite: 'အကြိုက်ဆုံးစာရင်း ထည့်မည်',
    cropTitle: 'ကတ်ပုံ ဖြတ်ညှိနှင့် အလင်းပြင်',
    cropHint: 'ဘောင်အတွင်း အံဝင်အောင် ဆွဲရွှေ့ပါ · အနီးအဝေးနှင့် အလင်း ချိန်ညှိပါ',
    autoEnhance: 'အလိုအလျောက်',
    bwDoc: 'အဖြူအမည်းရှင်း',
    reset: 'မူလအတိုင်း',
    apply: 'အတည်ပြု',
    lblZoom: 'ချဲ့/ချုံ့',
    lblBrightness: 'အလင်းအမှောင်',
    lblContrast: 'အရောင်ပြတ်သားမှု',
    pasteTitle: 'စာသားမှ အလိုအလျောက်ခွဲထုတ်မည်',
    pasteTip: 'အကြံပြုချက်- အိုင်ဖုန်း ကင်မရာ သို့မဟုတ် ဓာတ်ပုံထဲက စာသားကို ကူးယူပြီး အောက်တွင် ထည့်ကာ ခွဲထုတ်မည် ကို နှိပ်ပါ။',
    pastePlaceholder: 'ကတ်ပေါ်မှ ကူးယူထားသော စာသားများ ထည့်ပါ...',
    pasteClipboard: 'ကလစ်ဘုတ်မှ ထည့်မည်',
    parseBtn: 'ခွဲထုတ်မည်',
    applyFields: 'ကတ်ဖောင်ထဲ ထည့်မည်',
    pasteNothing: 'အချက်အလက် မတွေ့ပါ။ ဖုန်းနံပါတ်၊ အီးမေးလ် သို့မဟုတ် အမည်ပါအောင် ထည့်စမ်းပါ။',
    qrScanTitle: 'ကုဒ် ဖတ်မည်',
    qrScanReady: 'အနောက်ကင်မရာဖြင့် ဆက်သွယ်မှုကုဒ်ကို ချိန်ပါ',
    qrScanUpload: 'ဓာတ်ပုံထဲမှ ကုဒ်ပုံရွေးမည်',
    qrCamError: 'ကင်မရာ ဖွင့်မရပါ။ အောက်မှ ကုဒ်ပုံ ရွေးဖတ်နိုင်ပါသည်။',
    qrNotFound: 'ဤပုံထဲတွင် ကုဒ် မတွေ့ပါ။',
    qrUnsupported: 'ကုဒ်ဖတ်ကိရိယာ မဖွင့်နိုင်ပါ။ အင်တာနက်ချိတ်ပြီး ပြန်ဖွင့်ကြည့်ပါ။',
    detailHeader: 'အချက်အလက် အသေးစိတ်',
    flipCardBtn: 'ကတ်လှန်',
    zoomCardBtn: 'အကြီးချဲ့',
    showQrBtn: 'ကုဒ်ပြမည်',
    actCall: 'ဖုန်းခေါ်',
    actSms: 'စာတို',
    actWhatsApp: 'ဝပ်အက်ပ်',
    actViber: 'ဗိုက်ဘာ',
    actEmail: 'အီးမေးလ်',
    actWeb: 'ဝက်ဘ်ဆိုက်',
    actMaps: 'မြေပုံ',
    actCopy: 'ကူးယူ',
    tplSectionTitle: 'အသင့်သုံး မက်ဆေ့ချ် ပုံစံများ',
    tplMailBtn: 'အီးမေးလ်',
    tplCopyBtn: 'ကူးယူ',
    detailFuTitle: 'ပြန်ဆက်သွယ်ရန် သတိပေးချက်',
    detailFuSave: 'သတိပေးမှတ်မည်',
    detailFuIcs: 'ပြက္ခဒိန်ထည့် (.ics)',
    detailNotesTitle: 'တွေ့ဆုံမှု မှတ်စု',
    saveNotes: 'မှတ်စုသိမ်း',
    saveVcf: 'ဖုန်းထဲသိမ်း (.vcf)',
    shareCard: 'မျှဝေမည်',
    deleteCard: 'ဖျက်မည်',
    quickNotes: ['ပြပွဲတွင်တွေ့ခဲ့', 'ဈေးနှုန်းတောင်းထား', 'ဆုံးဖြတ်ခွင့်ရှိသူ', 'နောက်အပတ်ဖုန်းဆက်ရန်'],
    cardQrTitle: 'ဆက်သွယ်မှု ကုဒ်',
    downloadQr: 'ကုဒ်ပုံသိမ်း',
    makerTitle: 'ဒစ်ဂျစ်တယ်ကတ် ဖန်တီးစက်',
    mkNamePh: 'အမည်အပြည့်အစုံ',
    mkTitlePh: 'ရာထူး',
    mkCompanyPh: 'ကုမ္ပဏီ',
    mkPhonePh: 'ဖုန်းနံပါတ်',
    mkEmailPh: 'အီးမေးလ်',
    mkWebPh: 'ဝက်ဘ်ဆိုက်',
    stRoyal: 'တော်ဝင်ရွှေ',
    stObsidian: 'အနက်ရွှေ',
    stIvory: 'ဆင်စွယ်ရွှေ',
    mkQrLbl: 'ကုဒ်အသေး ထည့်သွင်းမည်',
    mkDownload: 'ကတ်ပုံသိမ်း',
    mkAttach: 'အရှေ့ပုံသုံးမည်',
    profNewTitle: 'ကိုယ်ပိုင်ပရိုဖိုင် အသစ်',
    profEditTitle: 'ပရိုဖိုင် ပြင်ဆင်ရန်',
    pfLabel: 'ပရိုဖိုင်အမည် (ဥပမာ- လုပ်ငန်း / ကိုယ်ရေး)',
    pfName: 'သင့်အမည်အပြည့်အစုံ *',
    pfTitle: 'သင့်ရာထူး',
    pfCompany: 'သင့်ကုမ္ပဏီ',
    pfPhone: 'သင့်ဖုန်းနံပါတ်',
    pfEmail: 'သင့်အီးမေးလ်',
    pfWebsite: 'သင့်ဝက်ဘ်ဆိုက်',
    pfAddress: 'သင့်လိပ်စာ',
    delete: 'ဖျက်မည်',
    tplMgrTitle: 'မက်ဆေ့ချ် ပုံစံခွက်များ',
    tplAddNew: '+ အသစ်',
    tplVarsTip: 'အလိုအလျောက် အစားထိုးကုဒ်များ- {name}, {company}, {title}, {event}, {myName}, {myCompany}, {myPhone}',
    tplEditTitle: 'စာပုံစံ ပြင်ဆင်ရန်',
    tplNamePh: 'ပုံစံခေါင်းစဉ်',
    tplBodyPh: 'မက်ဆေ့ချ် စာသား ရေးပါ...',
    cancel: 'မလုပ်တော့ပါ',
    dupTitle: 'ထပ်နေသော ကတ်များ',
    dupNone: 'ထပ်နေသော ကတ် မတွေ့ပါ။ စာရင်း သပ်ရပ်နေပါသည်။',
    dupMerge: 'ပေါင်းစည်းမည်',
    dupDeleteRight: 'အထပ်ဖျက်မည်',
    phonePickTitle: 'ဖုန်းနံပါတ် ရွေးချယ်ပါ',
    evTitle: 'ပွဲအမည် အလိုအလျောက်တပ်',
    evDesc: 'လက်ရှိတက်နေသော ပွဲအမည် ထည့်ထားပါက ကတ်အသစ်တိုင်းတွင် အလိုအလျောက် တပ်ပေးပါမည်။',
    evPh: 'ဥပမာ- ကုန်စည်ပြပွဲ ၂၀၂၆',
    clear: 'ရှင်းလင်း',
    authTitle: 'ကလောက် အကောင့်ဝင်ရန်',
    authDesc: 'အိုင်ဖုန်းနှင့် ကွန်ပျူတာကြား ဒေတာတစ်ထပ်တည်းဖြစ်ရန် ဂူဂဲလ် သို့မဟုတ် အီးမေးလ်ဖြင့် ဝင်ရောက်ပါ။',
    authOr: 'သို့မဟုတ် အီးမေးလ်ဖြင့်',
    authEmailPh: 'အီးမေးလ် လိပ်စာ',
    authPwPh: 'စကားဝှက် (အနည်းဆုံး ၆ လုံး)',
    authSignInBtn: 'ဝင်ရောက်မည်',
    authSignUpBtn: 'အကောင့်ဖွင့်မည်',
    authResetBtn: 'စကားဝှက် မေ့နေပါသလား?',
    authResetSent: 'စကားဝှက် ပြန်လည်သတ်မှတ်ရန် အီးမေးလ် ပို့လိုက်ပါပြီ။',
    confirmDeleteCardTitle: 'ကတ်ဖျက်မလား?',
    confirmDeleteCardMsg: (n) => `"${n}" ကတ်ကို အပြီးတိုင် ဖျက်လိုက်မလား?`,
    confirmDeleteProfTitle: 'ပရိုဖိုင်ဖျက်မလား?',
    confirmDeleteProfMsg: 'ဤကိုယ်ပိုင် ကုဒ်ပရိုဖိုင်ကို ဖျက်မလား?',
    confirmClearTitle: 'ကတ်အားလုံး ဖျက်မလား?',
    confirmClearMsg: 'သိမ်းထားသမျှ ကတ်အားလုံး ပျက်သွားပါမည်။ အရန်ဖိုင် အရင်ထုတ်ထားသင့်ပါသည်။',
    confirmRestoreTitle: 'အရန်ဖိုင် ပြန်ထည့်မည်',
    confirmRestoreMsg: (n) => `ကတ် ${n} ခု တွေ့ရှိပါသည်။ အစားထိုးမလား ပေါင်းထည့်မလား?`,
    btnReplace: 'အစားထိုးမည်',
    btnMerge: 'ပေါင်းထည့်မည်',
    ok: 'အတည်ပြု',
    noPhoneErr: 'ဖုန်းနံပါတ် မထည့်ထားပါ။',
    noEmailErr: 'အီးမေးလ် မထည့်ထားပါ။',
    nameRequired: 'ကျေးဇူးပြု၍ အမည် ထည့်ပါ။',
    copied: 'ကူးယူပြီးပါပြီ။',
    saved: 'သိမ်းဆည်းပြီးပါပြီ။',
    deleted: 'ဖျက်ပြီးပါပြီ။',
    merged: 'ကတ်များ ပေါင်းစည်းပြီးပါပြီ။',
    syncedMsg: 'ကလောက်နှင့် ချိန်ညှိပြီးပါပြီ။',
    uploadedLocal: (n) => `စက်တွင်းကတ် ${n} ခု ကလောက်ပေါ် တင်ပြီးပါပြီ။`,
    samplesLoaded: 'နမူနာကတ် ၃ ခု ထည့်ပြီးပါပြီ။',
    exportedFile: (f) => `${f} ထုတ်ယူပြီးပါပြီ။`,
    importedCount: (n) => `ကတ် ${n} ခု ထည့်သွင်းပြီးပါပြီ။`,
    invalidFile: 'ဖိုင်ပုံစံ မမှန်ကန်ပါ။',
    noExportCards: 'ထုတ်ယူရန် ကတ် မရှိသေးပါ။',
    noReminderDate: 'နေ့စွဲနှင့် အချိန် အရင်ရွေးပေးပါ။',
    vcardShareTitle: 'လိပ်စာကတ်',
    defaultTags: ['အထူးဧည့်သည်', 'ဖောက်သည်', 'ကုန်ပေးသူ', 'မိတ်ဖက်', 'ပြပွဲ'],
    excelHeaders: ['အမည်', 'ရာထူး', 'ကုမ္ပဏီ', 'ဖုန်းနံပါတ်', 'အီးမေးလ်', 'ဝက်ဘ်ဆိုက်', 'လိပ်စာ', 'အမျိုးအစား', 'ပွဲအမည်', 'မှတ်စု', 'သတိပေးရက်', 'အကြိုက်ဆုံး'],
    yes: 'ဟုတ်',
    no: 'မဟုတ်',
    qrPassFooter: 'ဖုန်းကင်မရာဖြင့် ဖတ်ပြီး သိမ်းနိုင်ပါသည်',
    fieldLabels: { phones: 'ဖုန်း', email: 'အီးမေးလ်', website: 'ဝက်ဘ်ဆိုက်', address: 'လိပ်စာ', event: 'ပွဲအမည်' },
    defaultTemplates: [
      { id: 't-intro', name: 'တွေ့ဆုံရ၍ ဝမ်းသာပါသည်', body: 'မင်္ဂလာပါ {name}...\n\n{event} တွင် တွေ့ဆုံရ၍ အထူးဝမ်းသာပါသည်။ ဆက်သွယ်နိုင်ရန် ကျွန်ုပ်၏ အချက်အလက်များကို ပေးပို့အပ်ပါသည်။\n\nလေးစားစွာဖြင့်၊\n{myName}\n{myCompany}\n{myPhone}' },
      { id: 't-quote', name: 'ဈေးနှုန်းစာရင်း အကြောင်းကြားစာ', body: 'မင်္ဂလာပါ {name}...\n\n{company} အတွက် ဆွေးနွေးခဲ့သော အကြောင်းအရာနှင့် ပတ်သက်၍ ထပ်မံသိရှိလိုသည်များရှိပါက ဆက်သွယ်နိုင်ပါသည်။\n\nလေးစားစွာဖြင့်၊\n{myName}' },
      { id: 't-supplier', name: 'ကုန်ပစ္စည်း ဈေးစုံစမ်းစာ', body: 'မင်္ဂလာပါ {name}...\n\n{company} မှ ကုန်ပစ္စည်းဈေးနှုန်းနှင့် လက်ကျန်အခြေအနေများ သိရှိလိုပါသဖြင့် ဈေးနှုန်းစာရင်း ပေးပို့ပေးစေလိုပါသည်။\n\nကျေးဇူးတင်ပါသည်၊\n{myName}\n{myCompany}' },
      { id: 't-reconnect', name: 'နှုတ်ဆက်စာ', body: 'မင်္ဂလာပါ {name}...\n\nနေကောင်းကျန်းမာပါစေကြောင်း ဆုမွန်ကောင်းတောင်းအပ်ပါသည်။ လိုအပ်သည့် အကူအညီများရှိပါက အချိန်မရွေး ဆက်သွယ်နိုင်ပါသည်။\n\nလေးစားစွာဖြင့်၊\n{myName}' }
    ],
    sampleCards: [
      {
        name: 'ဦးကျော်ဇင်ထွဋ်', title: 'မန်နေဂျင်းဒါရိုက်တာ', company: 'ရွှေသဇင် ကုမ္ပဏီလီမိတက်',
        phones: ['+95 9 450 112 233'], email: 'kyawzin@shwethazin.com.mm', website: 'https://shwethazin.com.mm',
        address: 'အမှတ် ၄၅၊ အင်းယားလမ်း၊ ကမာရွတ်မြို့နယ်၊ ရန်ကုန်', tags: ['အထူးဧည့်သည်', 'ဖောက်သည်'], event: 'စီးပွားရေးပြပွဲ ၂၀၂၆',
        notes: 'နှစ်စဉ် ကုန်ပစ္စည်းပေးသွင်းမှု ဆွေးနွေးထားသည်။', favorite: true,
        followupDate: '2026-12-20T10:30', followupNote: 'ဈေးနှုန်းအဆိုပြုလွှာ ပို့ပေးရန်', followupDone: false
      },
      {
        name: 'ဒေါ်နန်းခင်မြတ်', title: 'မိတ်ဖက်ဆက်ဆံရေးမှူး', company: 'လူမီနာ နည်းပညာလုပ်ငန်း',
        phones: ['+95 9 777 889 900', '+95 1 540 211'], email: 'nankhin@luminatech.io', website: 'https://luminatech.io',
        address: 'တာဝါ ဘီ၊ ပန်းဘဲတန်းမြို့နယ်၊ ရန်ကုန်', tags: ['မိတ်ဖက်'], event: 'အာရှကုန်စည်ပြပွဲ ၂၀၂၆',
        notes: 'ပူးတွဲဈေးကွက်မြှင့်တင်ရေး ဆွေးနွေးခဲ့သည်။', favorite: false,
        followupDate: '', followupNote: '', followupDone: false
      },
      {
        name: 'ဦးမင်းသန့်', title: 'အရောင်းမန်နေဂျာ', company: 'မီရီဒီယန် စက်မှုလုပ်ငန်း',
        phones: ['+95 9 250 334 455'], email: 'minthant@meridian-ind.com', website: 'https://meridian-ind.com',
        address: 'မင်္ဂလာဒုံ စက်မှုဇုန်၊ ရန်ကုန်', tags: ['ကုန်ပေးသူ'], event: 'အာရှကုန်စည်ပြပွဲ ၂၀၂၆',
        notes: 'အနည်းဆုံး မှာယူမှုပမာဏနှင့် ပို့ဆောင်ချိန် တောင်းထားသည်။', favorite: false,
        followupDate: '2026-12-16T15:00', followupNote: 'ဈေးနှုန်းစာရင်း အတည်ပြုရန်', followupDone: false
      }
    ]
  }
};

// ======================= APP STATE =======================
const state = {
  lang: 'en',
  tab: 'cards',
  viewMode: 'grid', // 'grid' | 'list'
  sort: 'newest',
  filter: 'all',
  fuTab: 'pending',
  search: '',
  activeEvent: '',
  cards: [],
  images: {}, // { [cardId]: { front, back } }
  profiles: [],
  activeProfileId: '',
  templates: [],
  qrShowLogo: true,
  editingCardId: null,
  draftFront: '',
  draftBack: '',
  detailCardId: null,
  editingProfileId: null,
  editingTplId: null,
  makerStyle: 'royal',
  makerAttachMode: false,
  parsedPaste: null,
  // Firebase runtime
  fbConfigured: isFirebaseConfigured(),
  fbReady: false,
  fbAuth: null,
  fbDb: null,
  fbMod: null,
  user: null,
  unsubs: [],
  syncStatus: 'local' // 'local' | 'offline' | 'syncing' | 'synced'
};

// ======================= DOM HELPERS =======================
const $ = (id) => document.getElementById(id);
const t = () => I18N[state.lang] || I18N.en;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function getInitials(name) {
  const clean = (name || 'CV').trim();
  if (!clean) return 'CV';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

function normalizePhoneDigits(p) {
  return String(p || '').replace(/[^\d+]/g, '');
}

function toMyanmarIntlDigits(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.startsWith('09')) d = '959' + d.slice(2);
  else if (d.startsWith('01')) d = '951' + d.slice(2);
  else if (d.startsWith('9') && d.length >= 8 && d.length <= 10) d = '95' + d;
  return d;
}

function phoneMatchKey(p) {
  const d = String(p || '').replace(/\D/g, '');
  return d.length >= 8 ? d.slice(-8) : d;
}

function safeUrl(u) {
  const s = String(u || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  return 'https://' + s;
}

function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toast._tm);
  toast._tm = setTimeout(() => el.classList.add('hidden'), 2600);
}

function openModal(id) {
  const el = $(id);
  if (el) el.classList.remove('hidden');
}

function closeModal(id) {
  const el = $(id);
  if (el) el.classList.add('hidden');
  if (id === 'qr-scan-modal') stopQrScanner();
}

function copyText(text) {
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => toast(t().copied)).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); toast(t().copied); } catch {}
  ta.remove();
}

function confirmDialog({ title, msg, okText, cancelText, onOk, altText, onAlt }) {
  $('confirm-title').textContent = title;
  $('confirm-msg').textContent = msg;
  const okBtn = $('confirm-ok-btn');
  const cancelBtn = $('confirm-cancel-btn');
  okBtn.textContent = okText || t().ok;
  cancelBtn.textContent = cancelText || t().cancel;

  const cleanup = () => {
    closeModal('confirm-modal');
    okBtn.onclick = null;
    cancelBtn.onclick = null;
  };
  okBtn.onclick = () => { cleanup(); if (onOk) onOk(); };
  cancelBtn.onclick = () => { cleanup(); if (onAlt) onAlt(); };
  openModal('confirm-modal');
}

// ======================= INDEXEDDB LOCAL CACHE / STORAGE =======================
let dbPromise = null;
function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VER);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('cards')) db.createObjectStore('cards', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('cardImages')) db.createObjectStore('cardImages', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('profiles')) db.createObjectStore('profiles', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('templates')) db.createObjectStore('templates', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('prefs')) db.createObjectStore('prefs', { keyPath: 'key' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function idbGetAll(store) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(store, 'readonly');
    const req = tx.objectStore(store).getAll();
    req.onsuccess = () => res(req.result || []);
    req.onerror = () => rej(req.error);
  });
}

async function idbPut(store, obj) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(obj);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

async function idbDelete(store, key) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

async function idbClear(store) {
  const db = await openDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).clear();
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
  });
}

async function savePref(key, value) {
  try { await idbPut('prefs', { key, value }); } catch {}
  if (state.user && state.fbDb && state.fbMod) {
    try {
      const { doc, setDoc } = state.fbMod.fs;
      await setDoc(doc(state.fbDb, 'users', state.user.uid, 'meta', 'prefs'), { [key]: value, updatedAt: Date.now() }, { merge: true });
    } catch {}
  }
}

async function loadLocalData() {
  try {
    const [cards, imgs, profiles, templates, prefs] = await Promise.all([
      idbGetAll('cards'),
      idbGetAll('cardImages'),
      idbGetAll('profiles'),
      idbGetAll('templates'),
      idbGetAll('prefs')
    ]);
    const pMap = {};
    prefs.forEach((p) => { pMap[p.key] = p.value; });
    if (pMap.lang === 'my' || pMap.lang === 'en') state.lang = pMap.lang;
    if (pMap.viewMode) state.viewMode = pMap.viewMode;
    if (pMap.activeEvent) state.activeEvent = pMap.activeEvent;
    if (pMap.activeProfileId) state.activeProfileId = pMap.activeProfileId;
    if (typeof pMap.qrShowLogo === 'boolean') state.qrShowLogo = pMap.qrShowLogo;

    state.cards = cards.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    state.images = {};
    imgs.forEach((im) => { state.images[im.id] = { front: im.front || '', back: im.back || '' }; });
    state.profiles = profiles;
    if (!state.profiles.length) {
      state.profiles = [{
        id: 'prof_default',
        label: t().defaultProfileLabel,
        name: 'Your Name',
        title: 'Director',
        company: 'Your Company',
        phone: '+95 9 123 456 789',
        email: 'you@company.com',
        website: 'https://company.com',
        address: 'Yangon, Myanmar'
      }];
      await idbPut('profiles', state.profiles[0]);
    }
    if (!state.activeProfileId || !state.profiles.some((p) => p.id === state.activeProfileId)) {
      state.activeProfileId = state.profiles[0].id;
    }
    state.templates = templates;
  } catch (err) {
    console.warn('IndexedDB load warning:', err);
  }
}

// ======================= FIREBASE CLOUD LAYER =======================
async function initFirebaseIfConfigured() {
  if (!state.fbConfigured) {
    setSyncStatus('local');
    return;
  }
  try {
    setSyncStatus('syncing');
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-auth.js`),
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_VER}/firebase-firestore.js`)
    ]);
    state.fbMod = { app: appMod, auth: authMod, fs: fsMod };
    const app = appMod.initializeApp(window.FIREBASE_CONFIG);
    state.fbAuth = authMod.getAuth(app);

    try {
      state.fbDb = fsMod.initializeFirestore(app, {
        localCache: fsMod.persistentLocalCache({
          tabManager: fsMod.persistentMultipleTabManager()
        }),
        experimentalAutoDetectLongPolling: true
      });
    } catch {
      state.fbDb = fsMod.getFirestore(app);
    }

    state.fbReady = true;
    setSyncStatus(navigator.onLine ? 'local' : 'offline');

    authMod.onAuthStateChanged(state.fbAuth, async (user) => {
      detachListeners();
      state.user = user || null;
      if (user) {
        setSyncStatus('syncing');
        attachCloudListeners(user.uid);
      } else {
        setSyncStatus(navigator.onLine ? 'local' : 'offline');
      }
      renderAccountCard();
    });
  } catch (err) {
    console.warn('Firebase init fallback to local:', err);
    setSyncStatus('offline');
  }
}

function setSyncStatus(mode) {
  state.syncStatus = mode;
  const dot = $('status-dot');
  const lbl = $('status-label');
  if (!dot || !lbl) return;
  dot.className = 'status-dot';
  if (mode === 'synced') {
    dot.classList.add('synced');
    lbl.textContent = t().syncSynced;
  } else if (mode === 'syncing') {
    dot.classList.add('syncing');
    lbl.textContent = t().syncSyncing;
  } else if (mode === 'offline') {
    dot.classList.add('offline');
    lbl.textContent = t().syncOffline;
  } else {
    lbl.textContent = t().syncLocal;
  }
}

function detachListeners() {
  state.unsubs.forEach((fn) => { try { fn(); } catch {} });
  state.unsubs = [];
}

function attachCloudListeners(uidStr) {
  const { collection, doc, onSnapshot } = state.fbMod.fs;
  const db = state.fbDb;

  const uCards = onSnapshot(collection(db, 'users', uidStr, 'cards'), async (snap) => {
    const cloudCards = [];
    snap.forEach((d) => cloudCards.push({ id: d.id, ...d.data() }));
    if (cloudCards.length || !state.cards.length) {
      cloudCards.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      state.cards = cloudCards;
      // Mirror into local IndexedDB for instant offline startup
      for (const c of cloudCards) { await idbPut('cards', c); }
      renderAll();
    }
    setSyncStatus(snap.metadata.fromCache ? 'offline' : 'synced');
  }, (err) => {
    console.warn('Cards listener:', err);
    setSyncStatus('offline');
  });

  const uImgs = onSnapshot(collection(db, 'users', uidStr, 'cardImages'), async (snap) => {
    for (const d of snap.docs) {
      const data = d.data();
      state.images[d.id] = { front: data.front || '', back: data.back || '' };
      await idbPut('cardImages', { id: d.id, front: data.front || '', back: data.back || '' });
    }
    renderCards();
    if (state.detailCardId) renderDetailFaces();
    renderHubStats();
  }, () => {});

  const uProfiles = onSnapshot(collection(db, 'users', uidStr, 'profiles'), async (snap) => {
    if (!snap.empty) {
      const profs = [];
      for (const d of snap.docs) {
        const p = { id: d.id, ...d.data() };
        profs.push(p);
        await idbPut('profiles', p);
      }
      state.profiles = profs;
      if (!state.profiles.some((p) => p.id === state.activeProfileId)) {
        state.activeProfileId = state.profiles[0].id;
      }
      renderMyQr();
    }
  }, () => {});

  const uTpls = onSnapshot(collection(db, 'users', uidStr, 'templates'), async (snap) => {
    if (!snap.empty) {
      const arr = [];
      for (const d of snap.docs) {
        const tp = { id: d.id, ...d.data() };
        arr.push(tp);
        await idbPut('templates', tp);
      }
      state.templates = arr;
      renderTemplatesManager();
    }
  }, () => {});

  const uPrefs = onSnapshot(doc(db, 'users', uidStr, 'meta', 'prefs'), (d) => {
    if (d.exists()) {
      const p = d.data();
      if (typeof p.activeEvent === 'string') {
        state.activeEvent = p.activeEvent;
        renderEventBanner();
      }
    }
  }, () => {});

  state.unsubs.push(uCards, uImgs, uProfiles, uTpls, uPrefs);
}

async function persistCard(card, imgObj) {
  await idbPut('cards', card);
  if (imgObj !== undefined) {
    state.images[card.id] = { front: imgObj.front || '', back: imgObj.back || '' };
    await idbPut('cardImages', { id: card.id, front: imgObj.front || '', back: imgObj.back || '' });
  }
  const idx = state.cards.findIndex((c) => c.id === card.id);
  if (idx >= 0) state.cards[idx] = card;
  else state.cards.unshift(card);

  if (state.user && state.fbDb && state.fbMod) {
    try {
      setSyncStatus('syncing');
      const { doc, setDoc } = state.fbMod.fs;
      await setDoc(doc(state.fbDb, 'users', state.user.uid, 'cards', card.id), card);
      if (imgObj !== undefined) {
        await setDoc(doc(state.fbDb, 'users', state.user.uid, 'cardImages', card.id), {
          front: imgObj.front || '',
          back: imgObj.back || '',
          updatedAt: Date.now()
        });
      }
      setSyncStatus('synced');
    } catch (err) {
      console.warn('Cloud write queued/failed:', err);
      setSyncStatus('offline');
    }
  }
}

async function removeCard(cardId) {
  state.cards = state.cards.filter((c) => c.id !== cardId);
  delete state.images[cardId];
  await idbDelete('cards', cardId);
  await idbDelete('cardImages', cardId);
  if (state.user && state.fbDb && state.fbMod) {
    try {
      const { doc, deleteDoc } = state.fbMod.fs;
      await deleteDoc(doc(state.fbDb, 'users', state.user.uid, 'cards', cardId));
      await deleteDoc(doc(state.fbDb, 'users', state.user.uid, 'cardImages', cardId));
    } catch {}
  }
}

async function persistProfile(profile) {
  await idbPut('profiles', profile);
  const i = state.profiles.findIndex((p) => p.id === profile.id);
  if (i >= 0) state.profiles[i] = profile;
  else state.profiles.push(profile);
  if (state.user && state.fbDb && state.fbMod) {
    try {
      const { doc, setDoc } = state.fbMod.fs;
      await setDoc(doc(state.fbDb, 'users', state.user.uid, 'profiles', profile.id), profile);
    } catch {}
  }
}

async function removeProfile(id) {
  state.profiles = state.profiles.filter((p) => p.id !== id);
  await idbDelete('profiles', id);
  if (state.user && state.fbDb && state.fbMod) {
    try {
      const { doc, deleteDoc } = state.fbMod.fs;
      await deleteDoc(doc(state.fbDb, 'users', state.user.uid, 'profiles', id));
    } catch {}
  }
}

async function persistTemplate(tpl) {
  await idbPut('templates', tpl);
  const i = state.templates.findIndex((x) => x.id === tpl.id);
  if (i >= 0) state.templates[i] = tpl;
  else state.templates.push(tpl);
  if (state.user && state.fbDb && state.fbMod) {
    try {
      const { doc, setDoc } = state.fbMod.fs;
      await setDoc(doc(state.fbDb, 'users', state.user.uid, 'templates', tpl.id), tpl);
    } catch {}
  }
}

async function removeTemplate(id) {
  state.templates = state.templates.filter((x) => x.id !== id);
  await idbDelete('templates', id);
  if (state.user && state.fbDb && state.fbMod) {
    try {
      const { doc, deleteDoc } = state.fbMod.fs;
      await deleteDoc(doc(state.fbDb, 'users', state.user.uid, 'templates', id));
    } catch {}
  }
}

async function uploadLocalToCloud() {
  if (!state.user || !state.fbDb || !state.fbMod) return;
  setSyncStatus('syncing');
  const { doc, setDoc } = state.fbMod.fs;
  let count = 0;
  for (const c of state.cards) {
    await setDoc(doc(state.fbDb, 'users', state.user.uid, 'cards', c.id), c);
    const im = state.images[c.id];
    if (im && (im.front || im.back)) {
      await setDoc(doc(state.fbDb, 'users', state.user.uid, 'cardImages', c.id), {
        front: im.front || '',
        back: im.back || '',
        updatedAt: Date.now()
      });
    }
    count++;
  }
  for (const p of state.profiles) {
    await setDoc(doc(state.fbDb, 'users', state.user.uid, 'profiles', p.id), p);
  }
  for (const tp of state.templates) {
    await setDoc(doc(state.fbDb, 'users', state.user.uid, 'templates', tp.id), tp);
  }
  setSyncStatus('synced');
  toast(t().uploadedLocal(count));
}

// ======================= BILINGUAL UI HYDRATION =======================
function applyLanguage() {
  const L = t();
  document.documentElement.lang = state.lang;
  document.querySelectorAll('.lang-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === state.lang);
  });

  const setT = (id, val) => { const e = $(id); if (e) e.textContent = val; };
  const setPh = (id, val) => { const e = $(id); if (e) e.placeholder = val; };

  setT('brand-badge', L.brandBadge);
  setSyncStatus(state.syncStatus);
  setPh('search-input', L.searchPlaceholder);

  // Sort dropdown
  const sortSel = $('sort-select');
  sortSel.innerHTML = [
    ['newest', L.sortNewest],
    ['name', L.sortName],
    ['company', L.sortCompany],
    ['followup', L.sortFollowup],
    ['fav', L.sortFav]
  ].map(([v, txt]) => `<option value="${v}">${esc(txt)}</option>`).join('');
  sortSel.value = state.sort;

  setT('flip-hint-label', L.flipHint);
  setT('empty-title', L.emptyTitle);
  setT('empty-desc', L.emptyDesc);
  setT('empty-add-btn', L.emptyAddBtn);
  setT('empty-sample-btn', L.emptySampleBtn);

  setT('followups-title', L.followupsTitle);
  setT('followups-subtitle', L.followupsSubtitle);
  setT('fu-tab-pending', L.fuPending);
  setT('fu-tab-overdue', L.fuOverdue);
  setT('fu-tab-done', L.fuDone);
  setT('fu-empty-title', L.fuEmptyTitle);
  setT('fu-empty-desc', L.fuEmptyDesc);

  setT('myqr-title', L.myqrTitle);
  setT('myqr-subtitle', L.myqrSubtitle);
  setT('new-profile-btn', L.newProfile);
  setT('qr-logo-toggle-label', L.qrLogoToggle);
  setT('qr-download-pass-btn', L.qrDownloadPass);
  setT('qr-share-vcf-btn', L.qrShareVcf);
  setT('qr-copy-info-btn', L.qrCopyInfo);
  setT('qr-make-card-btn', L.qrMakeCard);

  setT('hub-title', L.hubTitle);
  setT('hub-subtitle', L.hubSubtitle);
  setT('hub-tag-chart-title', L.tagChartTitle);
  setT('hub-tools-title', L.toolsTitle);
  setT('hub-event-label', L.eventToolTitle);
  setT('hub-templates-label', L.tplToolTitle);
  setT('hub-templates-desc', L.tplToolDesc);
  setT('hub-dup-label', L.dupToolTitle);
  setT('hub-dup-desc', L.dupToolDesc);
  setT('hub-maker-label', L.makerToolTitle);
  setT('hub-maker-desc', L.makerToolDesc);
  setT('hub-export-title', L.exportTitle);
  setT('exp-xlsx-label', L.expXlsx);
  setT('exp-csv-label', L.expCsv);
  setT('exp-vcf-label', L.expVcf);
  setT('exp-json-label', L.expJson);
  setT('backup-include-imgs-label', L.includeImgs);
  setT('hub-import-title', L.importTitle);
  setT('imp-vcf-btn', L.impVcf);
  setT('imp-json-btn', L.impJson);
  setT('hub-storage-title', L.storageTitle);
  setT('hub-storage-desc', L.storageDesc);
  setT('hub-load-sample-btn', L.loadSamples);
  setT('hub-clear-all-btn', L.clearAll);
  setT('ios-hint-title', L.iosHintTitle);
  setT('ios-hint-desc', L.iosHintDesc);

  setT('nav-cards', L.navCards);
  setT('nav-followups', L.navFollowups);
  setT('nav-qr', L.navQr);
  setT('nav-hub', L.navHub);

  // Add sheet
  setT('add-sheet-title', L.addSheetTitle);
  setT('opt-photo-title', L.optPhotoTitle);
  setT('opt-photo-desc', L.optPhotoDesc);
  setT('opt-paste-title', L.optPasteTitle);
  setT('opt-paste-desc', L.optPasteDesc);
  setT('opt-qr-title', L.optQrTitle);
  setT('opt-qr-desc', L.optQrDesc);
  setT('opt-manual-title', L.optManualTitle);
  setT('opt-manual-desc', L.optManualDesc);
  setT('opt-vcf-title', L.optVcfTitle);
  setT('opt-vcf-desc', L.optVcfDesc);
  setT('opt-maker-title', L.optMakerTitle);
  setT('opt-maker-desc', L.optMakerDesc);

  // Card Form
  setT('card-save-btn', L.save);
  setT('front-slot-label', L.frontSlot);
  setT('back-slot-label', L.backSlot);
  setT('front-cam-btn', L.camBtn);
  setT('front-gal-btn', L.galBtn);
  setT('front-edit-btn', L.editBtn);
  setT('back-cam-btn', L.camBtn);
  setT('back-gal-btn', L.galBtn);
  setT('back-edit-btn', L.editBtn);
  setT('form-open-paste-btn', L.formPasteBtn);
  setT('form-gen-front-btn', L.formGenFrontBtn);
  setT('lbl-name', L.lblName); setPh('f-name', L.phName);
  setT('lbl-title', L.lblTitle); setPh('f-title', L.phTitle);
  setT('lbl-company', L.lblCompany); setPh('f-company', L.phCompany);
  setT('lbl-phones', L.lblPhones); setPh('f-phones', L.phPhones);
  setT('lbl-email', L.lblEmail); setPh('f-email', L.phEmail);
  setT('lbl-website', L.lblWebsite); setPh('f-website', L.phWebsite);
  setT('lbl-address', L.lblAddress); setPh('f-address', L.phAddress);
  setT('lbl-tags', L.lblTags); setPh('f-tags', L.phTags);
  setT('lbl-event', L.lblEvent); setPh('f-event', L.phEvent);
  setT('lbl-notes', L.lblNotes); setPh('f-notes', L.phNotes);
  setT('lbl-fu-date', L.lblFuDate);
  setT('lbl-fu-note', L.lblFuNote); setPh('f-followup-note', L.phFuNote);
  setT('lbl-favorite', L.lblFavorite);

  // Crop
  setT('crop-title', L.cropTitle);
  setT('crop-apply-btn', L.apply);
  setT('crop-drag-hint', L.cropHint);
  setT('crop-auto-btn', L.autoEnhance);
  setT('crop-bw-btn', L.bwDoc);
  setT('crop-reset-btn', L.reset);
  setT('lbl-zoom', L.lblZoom);
  setT('lbl-brightness', L.lblBrightness);
  setT('lbl-contrast', L.lblContrast);

  // Smart Paste
  setT('paste-title', L.pasteTitle);
  setT('paste-tip', L.pasteTip);
  setPh('paste-raw-input', L.pastePlaceholder);
  setT('paste-clipboard-btn', L.pasteClipboard);
  setT('paste-parse-btn', L.parseBtn);
  setT('paste-apply-btn', L.applyFields);

  // QR Scan
  setT('qr-scan-title', L.qrScanTitle);
  setT('qr-scan-status', L.qrScanReady);
  setT('qr-upload-img-btn', L.qrScanUpload);

  // Detail
  setT('detail-header-title', L.detailHeader);
  setT('detail-flip-btn', L.flipCardBtn);
  setT('detail-zoom-btn', L.zoomCardBtn);
  setT('detail-show-qr-btn', L.showQrBtn);
  setT('detail-tpl-title', L.tplSectionTitle);
  setT('tpl-mail-btn', L.tplMailBtn);
  setT('tpl-copy-btn', L.tplCopyBtn);
  setT('detail-fu-title', L.detailFuTitle);
  setPh('detail-fu-note', L.phFuNote);
  setT('detail-fu-save-btn', L.detailFuSave);
  setT('detail-fu-ics-btn', L.detailFuIcs);
  setT('detail-fu-done-btn', L.markDone);
  setT('detail-notes-title', L.detailNotesTitle);
  setT('detail-notes-save-btn', L.saveNotes);
  setT('detail-vcf-btn', L.saveVcf);
  setT('detail-share-btn', L.shareCard);
  setT('detail-delete-btn', L.deleteCard);

  // Card QR
  setT('card-qr-title', L.cardQrTitle);
  setT('card-qr-dl-btn', L.downloadQr);
  setT('card-qr-vcf-btn', L.saveVcf);

  // Maker
  setT('maker-title', L.makerTitle);
  setPh('mk-name', L.mkNamePh);
  setPh('mk-title', L.mkTitlePh);
  setPh('mk-company', L.mkCompanyPh);
  setPh('mk-phone', L.mkPhonePh);
  setPh('mk-email', L.mkEmailPh);
  setPh('mk-website', L.mkWebPh);
  setT('mk-st-royal', L.stRoyal);
  setT('mk-st-obsidian', L.stObsidian);
  setT('mk-st-ivory', L.stIvory);
  setT('mk-qr-lbl', L.mkQrLbl);
  setT('mk-download-btn', L.mkDownload);
  setT('mk-attach-btn', L.mkAttach);

  // Profile modal
  setT('lbl-pf-label', L.pfLabel);
  setT('lbl-pf-name', L.pfName);
  setT('lbl-pf-title', L.pfTitle);
  setT('lbl-pf-company', L.pfCompany);
  setT('lbl-pf-phone', L.pfPhone);
  setT('lbl-pf-email', L.pfEmail);
  setT('lbl-pf-website', L.pfWebsite);
  setT('lbl-pf-address', L.pfAddress);
  setT('pf-save-btn', L.save);
  setT('pf-delete-btn', L.delete);

  // Template Mgr
  setT('tpl-mgr-title', L.tplMgrTitle);
  setT('tpl-add-new-btn', L.tplAddNew);
  setT('tpl-vars-tip', L.tplVarsTip);
  setT('tpl-edit-heading', L.tplEditTitle);
  setPh('te-name', L.tplNamePh);
  setPh('te-body', L.tplBodyPh);
  setT('te-save-btn', L.save);
  setT('te-cancel-btn', L.cancel);

  // Duplicates, phone pick, event, auth
  setT('dup-modal-title', L.dupTitle);
  setT('phone-pick-title', L.phonePickTitle);
  setT('ev-modal-title', L.evTitle);
  setT('ev-modal-desc', L.evDesc);
  setPh('ev-input', L.evPh);
  setT('ev-save-btn', L.save);
  setT('ev-clear-btn', L.clear);

  setT('auth-title', L.authTitle);
  setT('auth-desc', L.authDesc);
  setT('auth-google-btn', state.lang === 'my' ? 'ဂူဂဲလ် အကောင့်ဖြင့် ဝင်မည်' : 'Continue with Google');
  setT('auth-or-lbl', L.authOr);
  setPh('auth-email', L.authEmailPh);
  setPh('auth-password', L.authPwPh);
  setT('auth-signin-btn', L.authSignInBtn);
  setT('auth-signup-btn', L.authSignUpBtn);
  setT('auth-reset-btn', L.authResetBtn);

  renderAll();
  if (state.detailCardId && !$('card-detail-modal').classList.contains('hidden')) {
    renderDetailModal(state.detailCardId);
  }
}

// ======================= RENDERING =======================
function renderAll() {
  renderEventBanner();
  renderFilterChips();
  renderCards();
  renderFollowups();
  renderMyQr();
  renderAccountCard();
  renderHubStats();
  renderIosInstallHint();
}

function renderEventBanner() {
  const bar = $('active-event-bar');
  const desc = $('hub-event-desc');
  if (state.activeEvent) {
    bar.classList.remove('hidden');
    $('active-event-text').textContent = `${t().activeEventPrefix} ${state.activeEvent}`;
    desc.textContent = t().eventToolActive(state.activeEvent);
  } else {
    bar.classList.add('hidden');
    desc.textContent = t().eventToolDesc;
  }
}

function getAllTags() {
  const s = new Set();
  state.cards.forEach((c) => (c.tags || []).forEach((tg) => { if (tg) s.add(tg); }));
  return Array.from(s);
}

function renderFilterChips() {
  const wrap = $('filter-chips');
  const base = [
    ['all', t().filterAll],
    ['fav', `★ ${t().filterFav}`],
    ['virtual', t().filterNoPhoto]
  ];
  const dynamic = getAllTags().slice(0, 12).map((tg) => [`tag:${tg}`, tg]);
  wrap.innerHTML = [...base, ...dynamic].map(([k, lbl]) =>
    `<button type="button" class="chip ${state.filter === k ? 'active' : ''}" data-filter="${esc(k)}">${esc(lbl)}</button>`
  ).join('');
  wrap.querySelectorAll('.chip').forEach((btn) => {
    btn.onclick = () => {
      state.filter = btn.dataset.filter;
      renderFilterChips();
      renderCards();
    };
  });
}

function getFilteredCards() {
  const q = state.search.trim().toLowerCase();
  let list = state.cards.filter((c) => {
    if (state.filter === 'fav' && !c.favorite) return false;
    if (state.filter === 'virtual') {
      const im = state.images[c.id];
      if (im && im.front) return false;
    }
    if (state.filter.startsWith('tag:')) {
      const tg = state.filter.slice(4);
      if (!(c.tags || []).includes(tg)) return false;
    }
    if (!q) return true;
    const hay = [
      c.name, c.title, c.company, (c.phones || []).join(' '),
      c.email, c.website, c.address, (c.tags || []).join(' '), c.event, c.notes
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });

  if (state.sort === 'name') list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  else if (state.sort === 'company') list.sort((a, b) => (a.company || '').localeCompare(b.company || ''));
  else if (state.sort === 'fav') list.sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0) || (b.createdAt || 0) - (a.createdAt || 0));
  else if (state.sort === 'followup') {
    list.sort((a, b) => {
      const da = a.followupDate && !a.followupDone ? new Date(a.followupDate).getTime() : Infinity;
      const db = b.followupDate && !b.followupDone ? new Date(b.followupDate).getTime() : Infinity;
      return da - db;
    });
  } else {
    list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
  return list;
}

function buildVirtualCardHtml(c) {
  const phone = (c.phones || [])[0] || '';
  return `
    <div class="virtual-card">
      <div class="vc-top">
        <div style="min-width:0">
          <div class="vc-company">${esc(c.company || 'CARDVAULT')}</div>
          <div class="vc-name">${esc(c.name || '')}</div>
          <div class="vc-title">${esc(c.title || '')}</div>
        </div>
        <div class="vc-monogram">${esc(getInitials(c.name))}</div>
      </div>
      <div class="vc-bottom">
        ${phone ? `<div>${esc(phone)}</div>` : ''}
        ${c.email ? `<div>${esc(c.email)}</div>` : ''}
      </div>
    </div>`;
}

function buildBackFaceHtml(c, imgObj) {
  if (imgObj && imgObj.back) {
    return `<img src="${imgObj.back}" alt="${esc(c.name)} back" loading="lazy" />`;
  }
  return `
    <div class="vc-back-placeholder">
      <div class="vc-back-crown">♛</div>
      <strong style="font-size:14px;color:#F6D782">${esc(c.company || c.name || 'CardVault')}</strong>
      <span style="font-size:11.5px;color:#B6A3D2">${esc(t().noBackHint)}</span>
      ${c.event ? `<span class="tag-mini">${esc(c.event)}</span>` : ''}
    </div>`;
}

function renderCards() {
  const box = $('cards-container');
  const empty = $('cards-empty');
  const list = getFilteredCards();

  $('cards-count-label').textContent = t().cardsCount(list.length);
  $('flip-hint-label').classList.toggle('hidden', state.viewMode !== 'grid' || list.length === 0);

  if (!list.length) {
    box.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  if (state.viewMode === 'list') {
    box.className = 'cards-list';
    box.innerHTML = list.map((c) => {
      const im = state.images[c.id];
      const phone = (c.phones || [])[0] || '';
      return `
        <div class="list-card-row" data-open="${esc(c.id)}">
          <div class="list-thumb">
            ${im && im.front ? `<img src="${im.front}" alt="" loading="lazy" />` : esc(getInitials(c.name))}
          </div>
          <div class="list-info">
            <div class="wc-name">${c.favorite ? '<span class="wc-star">★</span>' : ''}${esc(c.name)}</div>
            <div class="wc-sub">${esc([c.title, c.company].filter(Boolean).join(' · ') || phone || c.email || '')}</div>
            <div class="list-tags">${(c.tags || []).slice(0, 3).map((tg) => `<span class="tag-mini">${esc(tg)}</span>`).join('')}</div>
          </div>
          <div class="wc-quick-btns">
            ${phone ? `<button type="button" class="mini-action-btn primary" data-call="${esc(c.id)}" aria-label="Call"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 19a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>` : ''}
            <button type="button" class="mini-action-btn" data-open="${esc(c.id)}" aria-label="Details">›</button>
          </div>
        </div>`;
    }).join('');
  } else {
    box.className = 'cards-grid';
    box.innerHTML = list.map((c) => {
      const im = state.images[c.id];
      const phone = (c.phones || [])[0] || '';
      return `
        <article class="wallet-card-item">
          <div class="flip-card" data-flip="1">
            <div class="flip-inner">
              <div class="flip-face flip-front">
                ${im && im.front ? `<img src="${im.front}" alt="${esc(c.name)}" loading="lazy" />` : buildVirtualCardHtml(c)}
              </div>
              <div class="flip-face flip-back">
                ${buildBackFaceHtml(c, im)}
              </div>
            </div>
          </div>
          <div class="wallet-card-foot">
            <div class="wallet-card-info" data-open="${esc(c.id)}">
              <div class="wc-name">${c.favorite ? '<span class="wc-star">★</span>' : ''}${esc(c.name)}</div>
              <div class="wc-sub">${esc([c.title, c.company].filter(Boolean).join(' · ') || phone || c.email || '')}</div>
            </div>
            <div class="wc-quick-btns">
              ${phone ? `<button type="button" class="mini-action-btn primary" data-call="${esc(c.id)}" aria-label="Call"><svg viewBox="0 0 24 24"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 19a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg></button>` : ''}
              <button type="button" class="mini-action-btn" data-open="${esc(c.id)}" aria-label="Open"><svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // Bind flip & open & call
  box.querySelectorAll('[data-flip]').forEach((fc) => {
    fc.onclick = () => fc.classList.toggle('flipped');
  });
  box.querySelectorAll('[data-open]').forEach((el) => {
    el.onclick = (e) => {
      e.stopPropagation();
      openDetailModal(el.dataset.open);
    };
  });
  box.querySelectorAll('[data-call]').forEach((el) => {
    el.onclick = (e) => {
      e.stopPropagation();
      const c = state.cards.find((x) => x.id === el.dataset.call);
      if (c) launchPhoneAction(c, 'tel');
    };
  });
}

function renderFollowups() {
  const now = Date.now();
  const withFu = state.cards.filter((c) => !!c.followupDate);
  const pending = withFu.filter((c) => !c.followupDone && new Date(c.followupDate).getTime() >= now)
    .sort((a, b) => new Date(a.followupDate) - new Date(b.followupDate));
  const overdue = withFu.filter((c) => !c.followupDone && new Date(c.followupDate).getTime() < now)
    .sort((a, b) => new Date(a.followupDate) - new Date(b.followupDate));
  const done = withFu.filter((c) => c.followupDone)
    .sort((a, b) => new Date(b.followupDate) - new Date(a.followupDate));

  const badge = $('nav-fu-badge');
  const activeCnt = pending.length + overdue.length;
  badge.textContent = String(activeCnt);
  badge.classList.toggle('hidden', activeCnt === 0);

  document.querySelectorAll('#followup-filter-tabs .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.fu === state.fuTab);
  });

  const shown = state.fuTab === 'overdue' ? overdue : state.fuTab === 'done' ? done : pending;
  const listEl = $('followups-list');
  const emptyEl = $('followups-empty');

  if (!shown.length) {
    listEl.innerHTML = '';
    emptyEl.classList.remove('hidden');
    return;
  }
  emptyEl.classList.add('hidden');

  listEl.innerHTML = shown.map((c) => {
    const dt = formatDateTime(c.followupDate);
    const isOver = state.fuTab === 'overdue';
    return `
      <div class="fu-item ${isOver ? 'overdue' : ''}">
        <div class="fu-meta" data-open="${esc(c.id)}">
          <div class="fu-date">${esc(dt)}</div>
          <div class="fu-name">${esc(c.name)}</div>
          <div class="fu-note">${esc(c.followupNote || c.company || '')}</div>
        </div>
        <div class="fu-actions">
          <button type="button" class="btn btn-outline btn-sm" data-ics="${esc(c.id)}">${esc(t().calendarBtn)}</button>
          <button type="button" class="btn ${c.followupDone ? 'btn-ghost-gold' : 'btn-gold'} btn-sm" data-toggle-done="${esc(c.id)}">${esc(c.followupDone ? t().reopen : t().markDone)}</button>
        </div>
      </div>`;
  }).join('');

  listEl.querySelectorAll('[data-open]').forEach((el) => { el.onclick = () => openDetailModal(el.dataset.open); });
  listEl.querySelectorAll('[data-ics]').forEach((el) => {
    el.onclick = () => {
      const c = state.cards.find((x) => x.id === el.dataset.ics);
      if (c) exportCalendarICS(c);
    };
  });
  listEl.querySelectorAll('[data-toggle-done]').forEach((el) => {
    el.onclick = async () => {
      const c = state.cards.find((x) => x.id === el.dataset.toggleDone);
      if (!c) return;
      c.followupDone = !c.followupDone;
      c.updatedAt = Date.now();
      await persistCard(c);
      renderFollowups();
      renderHubStats();
      toast(t().saved);
    };
  });
}

function formatDateTime(val) {
  if (!val) return '';
  try {
    const d = new Date(val);
    return d.toLocaleString(state.lang === 'my' ? 'my-MM' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  } catch { return val; }
}

function renderAccountCard() {
  const nameEl = $('account-name');
  const subEl = $('account-sub');
  const pill = $('account-sync-pill');
  const avatar = $('account-avatar');
  const actions = $('account-actions');

  if (!state.fbConfigured) {
    nameEl.textContent = t().accountDemoName;
    subEl.textContent = t().accountDemoSub;
    pill.textContent = t().syncLocal;
    pill.className = 'pill-status';
    avatar.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`;
    actions.innerHTML = '';
    return;
  }

  if (state.user) {
    nameEl.textContent = state.user.displayName || state.user.email || 'Cloud Account';
    subEl.textContent = state.user.email || '';
    pill.textContent = state.syncStatus === 'synced' ? t().syncSynced : t().syncOffline;
    pill.className = `pill-status ${state.syncStatus === 'synced' ? 'synced' : ''}`;
    avatar.innerHTML = state.user.photoURL
      ? `<img src="${esc(state.user.photoURL)}" alt="" />`
      : `<span>${esc(getInitials(state.user.displayName || state.user.email))}</span>`;
    actions.innerHTML = `
      <button type="button" class="btn btn-outline btn-sm" id="acc-sync-btn">${esc(t().btnSyncNow)}</button>
      <button type="button" class="btn btn-ghost-gold btn-sm" id="acc-upload-btn">${esc(t().btnUploadLocal)}</button>
      <button type="button" class="btn btn-danger-ghost btn-sm" id="acc-signout-btn">${esc(t().btnSignOut)}</button>
    `;
    $('acc-sync-btn').onclick = () => {
      if (state.user) { detachListeners(); attachCloudListeners(state.user.uid); toast(t().syncedMsg); }
    };
    $('acc-upload-btn').onclick = () => uploadLocalToCloud();
    $('acc-signout-btn').onclick = async () => {
      if (state.fbAuth && state.fbMod) {
        await state.fbMod.auth.signOut(state.fbAuth);
        toast(t().btnSignOut);
      }
    };
  } else {
    nameEl.textContent = t().accountNotSignedIn;
    subEl.textContent = t().accountNotSignedInSub;
    pill.textContent = t().syncLocal;
    pill.className = 'pill-status';
    avatar.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    actions.innerHTML = `<button type="button" class="btn btn-gold btn-sm" id="acc-signin-btn">${esc(t().btnSignIn)}</button>`;
    $('acc-signin-btn').onclick = () => openModal('auth-modal');
  }
}

function renderHubStats() {
  const total = state.cards.length;
  const favs = state.cards.filter((c) => c.favorite).length;
  const withPhotos = state.cards.filter((c) => {
    const im = state.images[c.id];
    return im && (im.front || im.back);
  }).length;
  const pendingFu = state.cards.filter((c) => c.followupDate && !c.followupDone).length;

  $('hub-stats-grid').innerHTML = [
    [total, t().statTotal],
    [favs, t().statFav],
    [withPhotos, t().statPhotos],
    [pendingFu, t().statFollowups]
  ].map(([num, lbl]) => `
    <div class="stat-tile">
      <div class="stat-num">${num}</div>
      <div class="stat-lbl">${esc(lbl)}</div>
    </div>`).join('');

  // Tag bar chart
  const counts = {};
  state.cards.forEach((c) => (c.tags || []).forEach((tg) => { counts[tg] = (counts[tg] || 0) + 1; }));
  const sortedTags = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const barsEl = $('hub-tag-bars');
  if (!sortedTags.length) {
    barsEl.innerHTML = `<p class="muted-small">${esc(t().noTagsYet)}</p>`;
  } else {
    const maxV = sortedTags[0][1] || 1;
    barsEl.innerHTML = sortedTags.map(([k, v]) => `
      <div class="tag-bar-row">
        <span class="tag-bar-name">${esc(k)}</span>
        <div class="tag-bar-track"><div class="tag-bar-fill" style="width:${Math.round((v / maxV) * 100)}%"></div></div>
        <span class="tag-bar-cnt">${v}</span>
      </div>`).join('');
  }

  // Duplicate badge
  const dups = findDuplicatePairs();
  const dupBadge = $('hub-dup-badge');
  dupBadge.textContent = String(dups.length);
  dupBadge.classList.toggle('hidden', dups.length === 0);

  // Storage usage estimate
  let bytes = 0;
  Object.values(state.images).forEach((im) => {
    if (im.front) bytes += im.front.length * 0.75;
    if (im.back) bytes += im.back.length * 0.75;
  });
  const mb = (bytes / (1024 * 1024)).toFixed(2);
  $('hub-storage-val').textContent = `${mb} MB`;
  const pct = Math.min(100, Math.max(2, (bytes / (20 * 1024 * 1024)) * 100));
  $('hub-storage-fill').style.width = `${pct}%`;
}

function renderIosInstallHint() {
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  $('ios-install-hint').classList.toggle('hidden', isStandalone || !isIOS);
}

// ======================= VCARD & MY QR PASS =======================
function buildVCardString(obj) {
  const escV = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const phones = Array.isArray(obj.phones) ? obj.phones : (obj.phone ? [obj.phone] : []);
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN;CHARSET=UTF-8:${escV(obj.name || '')}`,
    `N;CHARSET=UTF-8:${escV(obj.name || '')};;;;`
  ];
  if (obj.company) lines.push(`ORG;CHARSET=UTF-8:${escV(obj.company)}`);
  if (obj.title) lines.push(`TITLE;CHARSET=UTF-8:${escV(obj.title)}`);
  phones.forEach((p, idx) => {
    if (p && p.trim()) lines.push(`TEL;TYPE=${idx === 0 ? 'CELL' : 'WORK'}:${p.trim()}`);
  });
  if (obj.email) lines.push(`EMAIL:${obj.email.trim()}`);
  if (obj.website) lines.push(`URL:${safeUrl(obj.website)}`);
  if (obj.address) lines.push(`ADR;CHARSET=UTF-8:;;${escV(obj.address)};;;;`);
  if (obj.notes) lines.push(`NOTE;CHARSET=UTF-8:${escV(obj.notes)}`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

function getActiveProfile() {
  return state.profiles.find((p) => p.id === state.activeProfileId) || state.profiles[0] || {
    id: 'prof_default', label: t().defaultProfileLabel, name: 'Your Name', title: '', company: '', phone: '', email: '', website: '', address: ''
  };
}

function renderMyQr() {
  const pills = $('profile-pills');
  pills.innerHTML = state.profiles.map((p) =>
    `<button type="button" class="chip ${p.id === state.activeProfileId ? 'active' : ''}" data-prof="${esc(p.id)}">${esc(p.label || p.name)}</button>`
  ).join('');
  pills.querySelectorAll('.chip').forEach((b) => {
    b.onclick = () => {
      state.activeProfileId = b.dataset.prof;
      savePref('activeProfileId', state.activeProfileId);
      renderMyQr();
    };
  });

  const p = getActiveProfile();
  $('qr-profile-label').textContent = p.label || t().defaultProfileLabel;
  $('qr-avatar-initials').textContent = getInitials(p.name);
  $('qr-disp-name').textContent = p.name || '';
  $('qr-disp-title').textContent = p.title || '';
  $('qr-disp-company').textContent = p.company || '';
  $('qr-logo-toggle').checked = state.qrShowLogo;
  $('qr-center-mark').classList.toggle('hidden', !state.qrShowLogo);

  const cPills = [];
  if (p.phone) cPills.push(p.phone);
  if (p.email) cPills.push(p.email);
  if (p.website) cPills.push(p.website.replace(/^https?:\/\//i, ''));
  $('qr-disp-contacts').innerHTML = cPills.map((x) => `<span class="qr-c-pill">${esc(x)}</span>`).join('');

  renderQRCodeInto($('myqr-code-box'), buildVCardString(p), 200);
}

function renderQRCodeInto(container, text, size = 200) {
  container.innerHTML = '';
  if (typeof window.QRCode === 'undefined') {
    container.innerHTML = `<span style="color:#1A0B2E;font-size:12px;text-align:center;padding:8px">QR library offline</span>`;
    return;
  }
  try {
    new window.QRCode(container, {
      text,
      width: size,
      height: size,
      colorDark: '#160A2B',
      colorLight: '#FFFFFF',
      correctLevel: window.QRCode.CorrectLevel.H
    });
  } catch (err) {
    // Fallback lower error correction for very long Myanmar UTF-8 vCards
    container.innerHTML = '';
    try {
      new window.QRCode(container, {
        text,
        width: size,
        height: size,
        colorDark: '#160A2B',
        colorLight: '#FFFFFF',
        correctLevel: window.QRCode.CorrectLevel.M
      });
    } catch {}
  }
}

function getQrCanvasFromBox(boxEl) {
  const c = boxEl.querySelector('canvas');
  if (c) return c;
  const img = boxEl.querySelector('img');
  if (img && img.complete) {
    const tmp = document.createElement('canvas');
    tmp.width = img.naturalWidth || 200;
    tmp.height = img.naturalHeight || 200;
    tmp.getContext('2d').drawImage(img, 0, 0);
    return tmp;
  }
  return null;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 400);
  toast(t().exportedFile(filename));
}

async function shareVCard(obj) {
  const vcfStr = buildVCardString(obj);
  const safeName = (obj.name || 'contact').replace(/[^\w\u1000-\u109F-]+/g, '_');
  const file = new File([vcfStr], `${safeName}.vcf`, { type: 'text/vcard' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ title: obj.name || t().vcardShareTitle, text: `${obj.name || ''} — ${obj.company || ''}`, files: [file] });
      return;
    } catch (e) { if (e.name === 'AbortError') return; }
  }
  downloadBlob(new Blob([vcfStr], { type: 'text/vcard;charset=utf-8' }), `${safeName}.vcf`);
}

function downloadLuxuryQrPass() {
  const p = getActiveProfile();
  const qrCanvas = getQrCanvasFromBox($('myqr-code-box'));
  if (!qrCanvas) { toast(t().qrUnsupported); return; }

  const W = 1080, H = 1520;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');

  // Deep royal purple background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#2A134F');
  bg.addColorStop(0.5, '#130824');
  bg.addColorStop(1, '#090312');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle ambient gold glow
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 40, W * 0.5, H * 0.42, 560);
  glow.addColorStop(0, 'rgba(246, 215, 130, 0.22)');
  glow.addColorStop(1, 'rgba(246, 215, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Gold double frame
  ctx.strokeStyle = '#F6D782';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 56, 56, W - 112, H - 112, 46);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246,215,130,0.32)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 76, 76, W - 152, H - 152, 34);
  ctx.stroke();

  // Header brand
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F6D782';
  ctx.font = '700 30px Inter, sans-serif';
  ctx.fillText(`♛  CARDVAULT  ·  ${(p.label || t().defaultProfileLabel).toUpperCase()}`, W / 2, 160);

  // Identity
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 58px "Playfair Display", "Noto Sans Myanmar", sans-serif';
  ctx.fillText(p.name || '', W / 2, 275, W - 180);

  ctx.fillStyle = '#F6D782';
  ctx.font = '600 32px Inter, "Noto Sans Myanmar", sans-serif';
  ctx.fillText(p.title || '', W / 2, 336, W - 180);

  ctx.fillStyle = '#D5C5EE';
  ctx.font = '500 30px Inter, "Noto Sans Myanmar", sans-serif';
  ctx.fillText(p.company || '', W / 2, 388, W - 180);

  // QR Container
  const qSize = 620;
  const qx = (W - qSize) / 2, qy = 465;
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, qx - 32, qy - 32, qSize + 64, qSize + 64, 42);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.drawImage(qrCanvas, qx, qy, qSize, qSize);

  // Center crown mark if enabled
  if (state.qrShowLogo) {
    const ms = 112;
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, W / 2 - ms / 2, qy + qSize / 2 - ms / 2, ms, ms, 24);
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#1B0D32';
    roundRectPath(ctx, W / 2 - 42, qy + qSize / 2 - 42, 84, 84, 18);
    ctx.fill();
    ctx.fillStyle = '#F6D782';
    ctx.font = '700 50px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('♛', W / 2, qy + qSize / 2 + 2);
    ctx.textBaseline = 'alphabetic';
  }

  // Contact lines
  let cy = 1190;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 30px Inter, "Noto Sans Myanmar", sans-serif';
  if (p.phone) { ctx.fillText(p.phone, W / 2, cy, W - 180); cy += 48; }
  if (p.email) { ctx.fillStyle = '#E5D9F5'; ctx.fillText(p.email, W / 2, cy, W - 180); cy += 48; }
  if (p.website) { ctx.fillStyle = '#F6D782'; ctx.fillText(p.website.replace(/^https?:\/\//i, ''), W / 2, cy, W - 180); }

  // Footer
  ctx.fillStyle = 'rgba(246,215,130,0.72)';
  ctx.font = '500 24px Inter, "Noto Sans Myanmar", sans-serif';
  ctx.fillText(t().qrPassFooter, W / 2, H - 115);

  const safe = (p.name || 'MyQR').replace(/[^\w\u1000-\u109F-]+/g, '_');
  cv.toBlob((blob) => { if (blob) downloadBlob(blob, `${safe}_Royal_Pass.png`); }, 'image/png');
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ======================= CROP & ENHANCE STUDIO =======================
const crop = {
  side: 'front',
  img: null,
  rot: 0,
  zoom: 1,
  panX: 0,
  panY: 0,
  brightness: 100,
  contrast: 100,
  bw: false,
  dragging: false,
  lastX: 0,
  lastY: 0
};

function openCropStudioFromFile(file, side) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => openCropStudio(e.target.result, side);
  reader.readAsDataURL(file);
}

function openCropStudio(dataUrl, side) {
  const img = new Image();
  img.onload = () => {
    crop.side = side;
    crop.img = img;
    crop.rot = 0;
    crop.zoom = 1;
    crop.panX = 0;
    crop.panY = 0;
    crop.brightness = 100;
    crop.contrast = 100;
    crop.bw = false;
    $('crop-zoom').value = '1';
    $('crop-brightness').value = '100';
    $('crop-contrast').value = '100';
    openModal('crop-modal');
    drawCropCanvas();
  };
  img.src = dataUrl;
}

function drawCropCanvas() {
  const cv = $('crop-canvas');
  const vp = $('crop-viewport');
  const w = 960, h = 548; // exact 1.75:1 ratio
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#07030D';
  ctx.fillRect(0, 0, w, h);
  if (!crop.img) return;

  ctx.save();
  const filt = `brightness(${crop.brightness}%) contrast(${crop.contrast}%)${crop.bw ? ' grayscale(100%)' : ''}`;
  ctx.filter = filt;

  const isOdd = Math.abs(crop.rot) % 180 === 90;
  const iw = isOdd ? crop.img.naturalHeight : crop.img.naturalWidth;
  const ih = isOdd ? crop.img.naturalWidth : crop.img.naturalHeight;
  const baseScale = Math.max(w / iw, h / ih);
  const scale = baseScale * crop.zoom;

  ctx.translate(w / 2 + crop.panX * (w / Math.max(1, vp.clientWidth)), h / 2 + crop.panY * (h / Math.max(1, vp.clientHeight)));
  ctx.rotate((crop.rot * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(crop.img, -crop.img.naturalWidth / 2, -crop.img.naturalHeight / 2);
  ctx.restore();
}

function applyCropAndCompress() {
  const cv = $('crop-canvas');
  // Adaptive JPEG compression so front+back fit comfortably under Firestore 1 MiB limit
  let q = 0.76;
  let dataUrl = cv.toDataURL('image/jpeg', q);
  const other = crop.side === 'front' ? state.draftBack : state.draftFront;
  const otherLen = other ? other.length : 0;
  while (dataUrl.length + otherLen > MAX_IMG_BYTES_COMBINED && q > 0.45) {
    q -= 0.08;
    dataUrl = cv.toDataURL('image/jpeg', q);
  }
  if (crop.side === 'front') state.draftFront = dataUrl;
  else state.draftBack = dataUrl;
  refreshFormPhotoSlots();
  closeModal('crop-modal');
}

function refreshFormPhotoSlots() {
  const setSlot = (side, dataUrl) => {
    const img = $(`preview-${side}`);
    const ph = $(`placeholder-${side}`);
    const editBtn = $(`${side}-edit-btn`);
    const delBtn = $(`${side}-del-btn`);
    if (dataUrl) {
      img.src = dataUrl;
      img.classList.remove('hidden');
      ph.classList.add('hidden');
      editBtn.classList.remove('hidden');
      delBtn.classList.remove('hidden');
    } else {
      img.src = '';
      img.classList.add('hidden');
      ph.classList.remove('hidden');
      editBtn.classList.add('hidden');
      delBtn.classList.add('hidden');
    }
  };
  setSlot('front', state.draftFront);
  setSlot('back', state.draftBack);
}

// ======================= SMART PASTE REGEX PARSER (ZERO AI) =======================
function parseBusinessCardText(raw) {
  const text = String(raw || '').replace(/\r/g, '');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);

  // Extract emails
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig) || [];
  const email = emailMatch[0] || '';

  // Extract URLs (excluding email domains)
  const urlMatches = text.match(/(?:https?:\/\/|www\.)[^\s,;<>"]+|\b[a-z0-9-]+\.(?:com|net|org|io|co|mm|com\.mm|org\.mm|sg|jp|biz|info)(?:\/[^\s,;]*)?/ig) || [];
  const websiteRaw = urlMatches.find((u) => !email.toLowerCase().includes(u.toLowerCase()) && !u.includes('@')) || '';
  const website = websiteRaw ? safeUrl(websiteRaw.replace(/[.,;)]+$/, '')) : '';

  // Extract phones (Myanmar 09..., +95 9..., 01-..., international)
  const phoneRegex = /(?:\+?\d[\d\s\-().]{6,18}\d)/g;
  const rawPhones = (text.match(phoneRegex) || [])
    .map((p) => p.trim())
    .filter((p) => {
      const digits = p.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15 && !/^\d{4}$/.test(digits);
    });
  // Normalize Burmese digits if pasted
  const burmeseToEn = (s) => s.replace(/[၀-၉]/g, (ch) => String(ch.charCodeAt(0) - 0x1040));
  const rawBurmeseText = burmeseToEn(text);
  const morePhones = (rawBurmeseText.match(phoneRegex) || [])
    .map((p) => p.trim())
    .filter((p) => {
      const digits = p.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15;
    });
  const phones = Array.from(new Set([...rawPhones.map(burmeseToEn), ...morePhones])).slice(0, 4);

  const titleKw = /(director|manager|ceo|cto|cfo|coo|founder|president|engineer|executive|officer|specialist|consultant|lead|head|coordinator|assistant|supervisor|sales|marketing|architect|designer|doctor|dr\.|professor|ဒါရိုက်တာ|မန်နေဂျာ|အင်ဂျင်နီယာ|ဥက္ကဋ္ဌ|အမှုဆောင်|တာဝန်ခံ|အရောင်း|အတွင်းရေးမှူး)/i;
  const compKw = /(co\.,?\s*ltd|ltd\.?|limited|inc\.?|corp\.?|company|group|holdings|enterprise|trading|solutions|systems|technologies|tech|studio|bank|hospital|university|hotel|agency|industries|industrial|services|engineering|ကုမ္ပဏီ|လီမိတက်|လုပ်ငန်း|အဖွဲ့|ဘဏ်|ဟိုတယ်)/i;
  const addrKw = /(no\.?\s*\d|street|st\.|road|rd\.|avenue|ave|lane|building|tower|floor|room|suite|township|yangon|mandalay|naypyitaw|myanmar|singapore|bangkok|bldg|industrial park|လမ်း|မြို့နယ်|အမှတ်|ရန်ကုန်|မန္တလေး|နေပြည်တော်|အထပ်|အခန်း)/i;

  let name = '', title = '', company = '', addrLines = [];
  const unused = [];
  for (const line of lines) {
    if (email && line.includes(email)) continue;
    if (websiteRaw && line.includes(websiteRaw)) continue;
    const strippedPhoneCheck = burmeseToEn(line).replace(/[\s\-()+.,:|/TelMobilePhFaxHotline]/gi, '');
    if (/^\d{6,}$/.test(strippedPhoneCheck)) continue;

    if (addrKw.test(line)) { addrLines.push(line); continue; }
    if (!title && titleKw.test(line) && !compKw.test(line)) { title = line; continue; }
    if (!company && compKw.test(line)) { company = line; continue; }
    unused.push(line);
  }
  if (unused.length) {
    name = unused[0];
    if (!company && unused.length > 1) company = unused[1];
    if (!title && unused.length > 2) title = unused[2];
  }

  return {
    name: name.replace(/^(name|အမည်)[:\s-]*/i, '').trim(),
    title: title.trim(),
    company: company.trim(),
    phones,
    email: email.trim(),
    website: website.trim(),
    address: addrLines.join(', ').trim()
  };
}

// ======================= QR SCANNER (jsQR — iOS SAFARI FRIENDLY) =======================
let qrStream = null;
let qrRaf = null;

async function startQrScanner() {
  openModal('qr-scan-modal');
  const statusEl = $('qr-scan-status');
  statusEl.textContent = t().qrScanReady;

  if (typeof window.jsQR === 'undefined') {
    statusEl.textContent = t().qrUnsupported;
    return;
  }

  try {
    qrStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    const video = $('qr-video');
    video.srcObject = qrStream;
    await video.play();
    tickQrScan();
  } catch (err) {
    statusEl.textContent = t().qrCamError;
  }
}

function tickQrScan() {
  const video = $('qr-video');
  const cv = $('qr-scan-canvas');
  if (!qrStream) return;
  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    cv.width = video.videoWidth;
    cv.height = video.videoHeight;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(video, 0, 0, cv.width, cv.height);
    const imgData = ctx.getImageData(0, 0, cv.width, cv.height);
    const code = window.jsQR(imgData.data, imgData.width, imgData.height, { inversionAttempts: 'dontInvert' });
    if (code && code.data) {
      stopQrScanner();
      closeModal('qr-scan-modal');
      handleDecodedQr(code.data);
      return;
    }
  }
  qrRaf = requestAnimationFrame(tickQrScan);
}

function stopQrScanner() {
  if (qrRaf) cancelAnimationFrame(qrRaf);
  qrRaf = null;
  if (qrStream) {
    qrStream.getTracks().forEach((tr) => tr.stop());
    qrStream = null;
  }
  const v = $('qr-video');
  if (v) v.srcObject = null;
}

function decodeQrFromImageFile(file) {
  if (!file) return;
  if (typeof window.jsQR === 'undefined') { toast(t().qrUnsupported); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      const maxD = 1200;
      const scale = Math.min(1, maxD / Math.max(img.width, img.height));
      cv.width = Math.round(img.width * scale);
      cv.height = Math.round(img.height * scale);
      const ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      const d = ctx.getImageData(0, 0, cv.width, cv.height);
      const code = window.jsQR(d.data, d.width, d.height);
      if (code && code.data) {
        closeModal('qr-scan-modal');
        handleDecodedQr(code.data);
      } else {
        toast(t().qrNotFound);
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function parseVCardBlocks(text) {
  const unfolded = String(text || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const blocks = unfolded.match(/BEGIN:VCARD[\s\S]*?END:VCARD/gi) || [];
  return blocks.map((blk) => {
    const getVal = (key) => {
      const m = blk.match(new RegExp(`^${key}(?:;[^:]*)?:(.*)$`, 'im'));
      if (!m) return '';
      return m[1].replace(/\\n/gi, ', ').replace(/\\,/g, ',').replace(/\\;/g, ';').trim();
    };
    const phones = [];
    const telMatches = blk.match(/^TEL(?:;[^:]*)?:(.*)$/gim) || [];
    telMatches.forEach((line) => {
      const val = line.split(':').slice(1).join(':').trim();
      if (val) phones.push(val);
    });
    let fn = getVal('FN');
    if (!fn) {
      const n = getVal('N');
      if (n) fn = n.split(';').filter(Boolean).reverse().join(' ').trim();
    }
    let adr = getVal('ADR');
    if (adr) adr = adr.split(';').map((x) => x.trim()).filter(Boolean).join(', ');
    return {
      name: fn,
      title: getVal('TITLE'),
      company: getVal('ORG').split(';')[0].trim(),
      phones,
      email: getVal('EMAIL'),
      website: getVal('URL'),
      address: adr,
      notes: getVal('NOTE')
    };
  }).filter((x) => x.name || x.phones.length || x.email);
}

function handleDecodedQr(data) {
  const s = String(data || '').trim();
  if (/BEGIN:VCARD/i.test(s)) {
    const parsed = parseVCardBlocks(s)[0];
    if (parsed) { openCardForm(null, parsed); return; }
  }
  if (/^MECARD:/i.test(s)) {
    const body = s.slice(7);
    const get = (k) => { const m = body.match(new RegExp(`${k}:([^;]*)`, 'i')); return m ? m[1].trim() : ''; };
    openCardForm(null, {
      name: get('N').replace(/,/g, ' '),
      phones: [get('TEL')].filter(Boolean),
      email: get('EMAIL'),
      website: get('URL'),
      address: get('ADR'),
      notes: get('NOTE')
    });
    return;
  }
  if (/^mailto:/i.test(s)) {
    openCardForm(null, { email: s.slice(7).split('?')[0] });
    return;
  }
  if (/^tel:/i.test(s)) {
    openCardForm(null, { phones: [s.slice(4)] });
    return;
  }
  if (/^https?:\/\//i.test(s)) {
    openCardForm(null, { website: s });
    return;
  }
  openCardForm(null, parseBusinessCardText(s));
}

// ======================= CARD FORM =======================
function openCardForm(card = null, prefill = null) {
  state.editingCardId = card ? card.id : null;
  $('card-form-title').textContent = card ? t().formEditTitle : t().formAddTitle;

  const src = card || prefill || {};
  $('f-name').value = src.name || '';
  $('f-title').value = src.title || '';
  $('f-company').value = src.company || '';
  $('f-phones').value = Array.isArray(src.phones) ? src.phones.join(', ') : (src.phone || '');
  $('f-email').value = src.email || '';
  $('f-website').value = src.website || '';
  $('f-address').value = src.address || '';
  const initialTags = Array.isArray(src.tags) ? [...src.tags] : [];
  if (!card && state.activeEvent && !initialTags.includes(state.activeEvent)) initialTags.push(state.activeEvent);
  $('f-tags').value = initialTags.join(', ');
  $('f-event').value = src.event || (!card ? state.activeEvent : '');
  $('f-notes').value = src.notes || '';
  $('f-followup-date').value = src.followupDate || '';
  $('f-followup-note').value = src.followupNote || '';
  $('f-favorite').checked = !!src.favorite;

  const im = card ? (state.images[card.id] || {}) : {};
  state.draftFront = im.front || '';
  state.draftBack = im.back || '';
  refreshFormPhotoSlots();
  renderFormQuickTags();
  openModal('card-form-modal');
}

function renderFormQuickTags() {
  const wrap = $('form-quick-tags');
  const current = $('f-tags').value.split(',').map((x) => x.trim()).filter(Boolean);
  wrap.innerHTML = t().defaultTags.map((tg) =>
    `<button type="button" class="qtag-btn ${current.includes(tg) ? 'active' : ''}" data-qt="${esc(tg)}">+ ${esc(tg)}</button>`
  ).join('');
  wrap.querySelectorAll('.qtag-btn').forEach((b) => {
    b.onclick = () => {
      const tg = b.dataset.qt;
      const arr = $('f-tags').value.split(',').map((x) => x.trim()).filter(Boolean);
      const idx = arr.indexOf(tg);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(tg);
      $('f-tags').value = arr.join(', ');
      renderFormQuickTags();
    };
  });
}

async function saveCardFromForm() {
  const name = $('f-name').value.trim();
  if (!name) { toast(t().nameRequired); $('f-name').focus(); return; }

  const phones = $('f-phones').value.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
  const tags = $('f-tags').value.split(',').map((s) => s.trim()).filter(Boolean);
  const existing = state.editingCardId ? state.cards.find((c) => c.id === state.editingCardId) : null;

  const card = {
    id: existing ? existing.id : uid('card'),
    name,
    title: $('f-title').value.trim(),
    company: $('f-company').value.trim(),
    phones,
    email: $('f-email').value.trim(),
    website: $('f-website').value.trim(),
    address: $('f-address').value.trim(),
    tags,
    event: $('f-event').value.trim(),
    notes: $('f-notes').value.trim(),
    followupDate: $('f-followup-date').value,
    followupNote: $('f-followup-note').value.trim(),
    followupDone: existing && existing.followupDate === $('f-followup-date').value ? !!existing.followupDone : false,
    favorite: $('f-favorite').checked,
    createdAt: existing ? existing.createdAt : Date.now(),
    updatedAt: Date.now()
  };

  await persistCard(card, { front: state.draftFront, back: state.draftBack });
  closeModal('card-form-modal');
  renderAll();
  if (state.detailCardId === card.id && !$('card-detail-modal').classList.contains('hidden')) {
    renderDetailModal(card.id);
  }
  toast(t().saved);
}

// ======================= DETAIL MODAL & DIRECT ACTIONS =======================
function openDetailModal(cardId) {
  state.detailCardId = cardId;
  renderDetailModal(cardId);
  openModal('card-detail-modal');
}

function renderDetailFaces() {
  const c = state.cards.find((x) => x.id === state.detailCardId);
  if (!c) return;
  const im = state.images[c.id] || {};
  $('detail-front-face').innerHTML = im.front ? `<img src="${im.front}" alt="${esc(c.name)}" />` : buildVirtualCardHtml(c);
  $('detail-back-face').innerHTML = buildBackFaceHtml(c, im);
}

function renderDetailModal(cardId) {
  const c = state.cards.find((x) => x.id === cardId);
  if (!c) return;

  $('detail-flip-card').classList.remove('flipped');
  renderDetailFaces();
  $('detail-fav-btn').textContent = c.favorite ? '★' : '☆';
  $('detail-name').textContent = c.name || '';
  $('detail-role').textContent = c.title || '';
  $('detail-company').textContent = c.company || '';
  $('detail-tags').innerHTML = (c.tags || []).map((tg) => `<span class="tag-mini">${esc(tg)}</span>`).join('');

  // Action Circle Buttons
  const acts = [
    { id: 'act-call', cls: 'gold', lbl: t().actCall, svg: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 19a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/>', fn: () => launchPhoneAction(c, 'tel') },
    { id: 'act-sms', cls: '', lbl: t().actSms, svg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', fn: () => launchPhoneAction(c, 'sms') },
    { id: 'act-wa', cls: '', lbl: t().actWhatsApp, svg: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>', fn: () => launchPhoneAction(c, 'wa') },
    { id: 'act-viber', cls: '', lbl: t().actViber, svg: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 19"/><circle cx="16" cy="7" r="4"/>', fn: () => launchPhoneAction(c, 'viber') },
    { id: 'act-mail', cls: '', lbl: t().actEmail, svg: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>', fn: () => c.email ? (location.href = `mailto:${encodeURIComponent(c.email)}`) : toast(t().noEmailErr) },
    { id: 'act-web', cls: '', lbl: t().actWeb, svg: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', fn: () => c.website ? window.open(safeUrl(c.website), '_blank', 'noopener') : toast('-') },
    { id: 'act-map', cls: '', lbl: t().actMaps, svg: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>', fn: () => openAddressMap(c) },
    { id: 'act-copy', cls: '', lbl: t().actCopy, svg: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', fn: () => copyText(formatCardSummary(c)) }
  ];
  const grid = $('detail-actions-grid');
  grid.innerHTML = acts.map((a) => `
    <button type="button" class="act-circle" id="${a.id}">
      <span class="act-circle-icon ${a.cls}"><svg viewBox="0 0 24 24">${a.svg}</svg></span>
      <span>${esc(a.lbl)}</span>
    </button>`).join('');
  acts.forEach((a) => { $(a.id).onclick = a.fn; });

  // Fields list
  const fl = t().fieldLabels;
  const rows = [];
  (c.phones || []).forEach((p) => rows.push([fl.phones, p]));
  if (c.email) rows.push([fl.email, c.email]);
  if (c.website) rows.push([fl.website, c.website]);
  if (c.address) rows.push([fl.address, c.address]);
  if (c.event) rows.push([fl.event, c.event]);

  const fCard = $('detail-fields-card');
  if (!rows.length) {
    fCard.classList.add('hidden');
  } else {
    fCard.classList.remove('hidden');
    fCard.innerHTML = rows.map(([k, v]) => `
      <div class="field-copy-row">
        <div style="min-width:0">
          <div class="fc-label">${esc(k)}</div>
          <div class="fc-val">${esc(v)}</div>
        </div>
        <button type="button" class="btn btn-ghost-gold btn-sm" data-cp="${esc(v)}">${esc(t().actCopy)}</button>
      </div>`).join('');
    fCard.querySelectorAll('[data-cp]').forEach((b) => { b.onclick = () => copyText(b.dataset.cp); });
  }

  // Message Templates
  const tpls = getEffectiveTemplates();
  const sel = $('detail-tpl-select');
  sel.innerHTML = tpls.map((tp) => `<option value="${esc(tp.id)}">${esc(tp.name)}</option>`).join('');
  const refreshTpl = () => {
    const found = tpls.find((x) => x.id === sel.value) || tpls[0];
    $('detail-tpl-preview').value = found ? applyTemplateVars(found.body, c) : '';
  };
  sel.onchange = refreshTpl;
  refreshTpl();

  // Follow-up
  $('detail-fu-date').value = c.followupDate || '';
  $('detail-fu-note').value = c.followupNote || '';
  const doneBtn = $('detail-fu-done-btn');
  doneBtn.classList.toggle('hidden', !c.followupDate);
  doneBtn.textContent = c.followupDone ? t().reopen : t().markDone;

  // Quick Note Chips + Notes
  $('detail-notes-input').value = c.notes || '';
  $('quick-note-chips').innerHTML = t().quickNotes.map((n) => `<button type="button" class="qtag-btn" data-qn="${esc(n)}">+ ${esc(n)}</button>`).join('');
  $('quick-note-chips').querySelectorAll('[data-qn]').forEach((b) => {
    b.onclick = () => {
      const ta = $('detail-notes-input');
      ta.value = ta.value ? `${ta.value}\n• ${b.dataset.qn}` : `• ${b.dataset.qn}`;
    };
  });
}

function getEffectiveTemplates() {
  return state.templates.length ? state.templates : t().defaultTemplates;
}

function applyTemplateVars(body, card) {
  const me = getActiveProfile();
  const evText = card.event ? (state.lang === 'my' ? `${card.event}` : ` at ${card.event}`) : '';
  return String(body || '')
    .replace(/\{name\}/g, card.name || '')
    .replace(/\{company\}/g, card.company || '')
    .replace(/\{title\}/g, card.title || '')
    .replace(/\{event\}/g, evText)
    .replace(/\{myName\}/g, me.name || '')
    .replace(/\{myCompany\}/g, me.company || '')
    .replace(/\{myPhone\}/g, me.phone || '');
}

function launchPhoneAction(card, mode, presetBody = '') {
  const phones = (card.phones || []).filter(Boolean);
  if (!phones.length) { toast(t().noPhoneErr); return; }

  const exec = (num) => {
    if (mode === 'tel') location.href = `tel:${normalizePhoneDigits(num)}`;
    else if (mode === 'sms') {
      const sep = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? '&' : '?';
      location.href = `sms:${normalizePhoneDigits(num)}${presetBody ? `${sep}body=${encodeURIComponent(presetBody)}` : ''}`;
    } else if (mode === 'wa') {
      const waNum = toMyanmarIntlDigits(num);
      window.open(`https://wa.me/${waNum}${presetBody ? `?text=${encodeURIComponent(presetBody)}` : ''}`, '_blank', 'noopener');
    } else if (mode === 'viber') {
      const intl = '+' + toMyanmarIntlDigits(num);
      if (presetBody) copyText(presetBody);
      location.href = `viber://chat?number=${encodeURIComponent(intl)}`;
    }
  };

  if (phones.length === 1) { exec(phones[0]); return; }
  const listEl = $('phone-pick-list');
  listEl.innerHTML = phones.map((p) => `<button type="button" class="btn btn-outline w-full" data-p="${esc(p)}">${esc(p)}</button>`).join('');
  listEl.querySelectorAll('[data-p]').forEach((b) => {
    b.onclick = () => { closeModal('phone-pick-modal'); exec(b.dataset.p); };
  });
  openModal('phone-pick-modal');
}

function openAddressMap(c) {
  const q = encodeURIComponent([c.company, c.address].filter(Boolean).join(', '));
  if (!q) return;
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  const url = isIOS ? `https://maps.apple.com/?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`;
  window.open(url, '_blank', 'noopener');
}

function formatCardSummary(obj) {
  return [
    obj.name,
    obj.title,
    obj.company,
    (obj.phones || (obj.phone ? [obj.phone] : [])).join(', '),
    obj.email,
    obj.website,
    obj.address
  ].filter(Boolean).join('\n');
}

function exportCalendarICS(c) {
  if (!c.followupDate) { toast(t().noReminderDate); return; }
  const start = new Date(c.followupDate);
  const end = new Date(start.getTime() + 30 * 60000);
  const fmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const summary = `Follow up: ${c.name || ''}${c.company ? ` (${c.company})` : ''}`;
  const desc = [c.followupNote, (c.phones || []).join(', '), c.email].filter(Boolean).join('\\n');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CardVault Royal//EN',
    'BEGIN:VEVENT',
    `UID:${c.id}@cardvault`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${desc}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${summary}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
  downloadBlob(new Blob([ics], { type: 'text/calendar;charset=utf-8' }), `followup_${(c.name || 'contact').replace(/[^\w-]+/g, '_')}.ics`);
}

// ======================= CUSTOM DIGITAL CARD PNG MAKER =======================
function openMakerModal(prefill = null, attachMode = false) {
  state.makerAttachMode = attachMode;
  const p = prefill || getActiveProfile();
  $('mk-name').value = p.name || '';
  $('mk-title').value = p.title || '';
  $('mk-company').value = p.company || '';
  $('mk-phone').value = Array.isArray(p.phones) ? (p.phones[0] || '') : (p.phone || '');
  $('mk-email').value = p.email || '';
  $('mk-website').value = p.website || '';
  $('mk-attach-btn').classList.toggle('hidden', !attachMode);
  drawDigitalCardCanvas();
  openModal('maker-modal');
}

function drawDigitalCardCanvas() {
  const cv = $('maker-canvas');
  const W = cv.width, H = cv.height;
  const ctx = cv.getContext('2d');
  const st = state.makerStyle;

  if (st === 'obsidian') {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1B1B22'); g.addColorStop(1, '#09090C');
    ctx.fillStyle = g;
  } else if (st === 'ivory') {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#FCF8EE'); g.addColorStop(1, '#EDE1C8');
    ctx.fillStyle = g;
  } else {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#2C1450'); g.addColorStop(0.55, '#170A2C'); g.addColorStop(1, '#0E051B');
    ctx.fillStyle = g;
  }
  ctx.fillRect(0, 0, W, H);

  const isLight = st === 'ivory';
  const accent = isLight ? '#9E731A' : '#F6D782';
  const textMain = isLight ? '#1E1430' : '#FFFFFF';
  const textSub = isLight ? '#5B4E70' : '#D4C5EE';

  // Inner gold border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  roundRectPath(ctx, 28, 28, W - 56, H - 56, 26);
  ctx.stroke();

  // Accent corner slash
  ctx.fillStyle = isLight ? 'rgba(158,115,26,0.08)' : 'rgba(246,215,130,0.08)';
  ctx.beginPath(); ctx.moveTo(W - 360, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W - 500, H); ctx.closePath(); ctx.fill();

  const name = $('mk-name').value || 'Your Name';
  const title = $('mk-title').value || '';
  const comp = $('mk-company').value || '';
  const phone = $('mk-phone').value || '';
  const email = $('mk-email').value || '';
  const web = $('mk-website').value || '';

  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.font = '700 24px Inter, "Noto Sans Myanmar", sans-serif';
  ctx.fillText(comp.toUpperCase(), 74, 118, 660);

  ctx.fillStyle = textMain;
  ctx.font = '700 54px "Playfair Display", "Noto Sans Myanmar", sans-serif';
  ctx.fillText(name, 74, 215, 660);

  ctx.fillStyle = accent;
  ctx.font = '500 27px Inter, "Noto Sans Myanmar", sans-serif';
  ctx.fillText(title, 74, 268, 660);

  ctx.fillStyle = accent;
  ctx.fillRect(74, 304, 120, 4);

  ctx.fillStyle = textSub;
  ctx.font = '500 25px Inter, "Noto Sans Myanmar", sans-serif';
  let y = 378;
  if (phone) { ctx.fillText(phone, 74, y, 640); y += 46; }
  if (email) { ctx.fillText(email, 74, y, 640); y += 46; }
  if (web) { ctx.fillText(web.replace(/^https?:\/\//i, ''), 74, y, 640); }

  if ($('mk-include-qr').checked && typeof window.QRCode !== 'undefined') {
    const tmp = document.createElement('div');
    tmp.style.position = 'fixed'; tmp.style.left = '-9999px';
    document.body.appendChild(tmp);
    const vcf = buildVCardString({ name, title, company: comp, phone, email, website: web });
    try {
      new window.QRCode(tmp, { text: vcf, width: 196, height: 196, colorDark: '#160A2B', colorLight: '#FFFFFF', correctLevel: window.QRCode.CorrectLevel.M });
      const qcv = tmp.querySelector('canvas');
      if (qcv) {
        ctx.fillStyle = '#FFFFFF';
        roundRectPath(ctx, W - 280, H - 280, 216, 216, 18);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.drawImage(qcv, W - 270, H - 270, 196, 196);
      }
    } catch {}
    tmp.remove();
  }
}

// ======================= TEMPLATE MANAGER =======================
function renderTemplatesManager() {
  const listEl = $('tpl-mgr-list');
  const arr = getEffectiveTemplates();
  listEl.innerHTML = arr.map((tp) => `
    <div class="tpl-item-card">
      <div class="tpl-item-head">
        <strong>${esc(tp.name)}</strong>
        <div class="row-gap">
          <button type="button" class="btn btn-outline btn-sm" data-te="${esc(tp.id)}">${esc(t().editBtn)}</button>
          <button type="button" class="btn btn-danger-ghost btn-sm" data-td="${esc(tp.id)}">${esc(t().delete)}</button>
        </div>
      </div>
      <p class="tpl-item-body">${esc(tp.body)}</p>
    </div>`).join('');

  listEl.querySelectorAll('[data-te]').forEach((b) => {
    b.onclick = () => {
      const found = arr.find((x) => x.id === b.dataset.te);
      if (!found) return;
      state.editingTplId = found.id;
      $('te-name').value = found.name;
      $('te-body').value = found.body;
      $('tpl-editor-card').classList.remove('hidden');
    };
  });
  listEl.querySelectorAll('[data-td]').forEach((b) => {
    b.onclick = async () => {
      if (!state.templates.length) {
        // Seed defaults first so deleting one keeps others
        for (const tp of t().defaultTemplates) { if (tp.id !== b.dataset.td) await persistTemplate({ ...tp }); }
      } else {
        await removeTemplate(b.dataset.td);
      }
      renderTemplatesManager();
      toast(t().deleted);
    };
  });
}

// ======================= DUPLICATE FINDER & MERGE =======================
function findDuplicatePairs() {
  const pairs = [];
  const seen = new Set();
  for (let i = 0; i < state.cards.length; i++) {
    for (let j = i + 1; j < state.cards.length; j++) {
      const a = state.cards[i], b = state.cards[j];
      const phA = new Set((a.phones || []).map(phoneMatchKey).filter((x) => x.length >= 7));
      const phB = (b.phones || []).map(phoneMatchKey).filter((x) => x.length >= 7);
      const phoneMatch = phB.some((x) => phA.has(x));
      const emailMatch = a.email && b.email && a.email.trim().toLowerCase() === b.email.trim().toLowerCase();
      if (phoneMatch || emailMatch) {
        const key = [a.id, b.id].sort().join('|');
        if (!seen.has(key)) { seen.add(key); pairs.push([a, b]); }
      }
    }
  }
  return pairs;
}

function renderDuplicatesModal() {
  const pairs = findDuplicatePairs();
  const list = $('dup-list');
  if (!pairs.length) {
    list.innerHTML = `<div class="empty-state compact"><p>${esc(t().dupNone)}</p></div>`;
    return;
  }
  list.innerHTML = pairs.map(([a, b], idx) => `
    <div class="dup-pair-card">
      <div class="dup-pair-grid">
        <div class="dup-mini">
          <strong>${esc(a.name)}</strong>
          <div>${esc(a.company || '')}</div>
          <div style="color:#F6D782">${esc((a.phones || [])[0] || a.email || '')}</div>
        </div>
        <div class="dup-mini">
          <strong>${esc(b.name)}</strong>
          <div>${esc(b.company || '')}</div>
          <div style="color:#F6D782">${esc((b.phones || [])[0] || b.email || '')}</div>
        </div>
      </div>
      <div class="row-gap">
        <button type="button" class="btn btn-gold btn-sm" data-merge="${idx}">${esc(t().dupMerge)}</button>
        <button type="button" class="btn btn-danger-ghost btn-sm" data-deldup="${esc(b.id)}">${esc(t().dupDeleteRight)}</button>
      </div>
    </div>`).join('');

  list.querySelectorAll('[data-merge]').forEach((btn) => {
    btn.onclick = async () => {
      const [a, b] = pairs[Number(btn.dataset.merge)];
      const merged = {
        ...a,
        title: a.title || b.title,
        company: a.company || b.company,
        phones: Array.from(new Set([...(a.phones || []), ...(b.phones || [])])),
        email: a.email || b.email,
        website: a.website || b.website,
        address: a.address || b.address,
        tags: Array.from(new Set([...(a.tags || []), ...(b.tags || [])])),
        event: a.event || b.event,
        notes: [a.notes, b.notes].filter(Boolean).join('\n---\n'),
        followupDate: a.followupDate || b.followupDate,
        followupNote: a.followupNote || b.followupNote,
        favorite: a.favorite || b.favorite,
        updatedAt: Date.now()
      };
      const imA = state.images[a.id] || {};
      const imB = state.images[b.id] || {};
      await persistCard(merged, { front: imA.front || imB.front || '', back: imA.back || imB.back || '' });
      await removeCard(b.id);
      renderAll();
      renderDuplicatesModal();
      toast(t().merged);
    };
  });
  list.querySelectorAll('[data-deldup]').forEach((btn) => {
    btn.onclick = async () => {
      await removeCard(btn.dataset.deldup);
      renderAll();
      renderDuplicatesModal();
      toast(t().deleted);
    };
  });
}

// ======================= EXPORT & IMPORT HUB =======================
function exportExcel() {
  if (!state.cards.length) { toast(t().noExportCards); return; }
  if (typeof window.XLSX === 'undefined') { exportCSV(); return; }
  const L = t();
  const rows = [L.excelHeaders];
  state.cards.forEach((c) => {
    rows.push([
      c.name || '', c.title || '', c.company || '', (c.phones || []).join(', '),
      c.email || '', c.website || '', c.address || '', (c.tags || []).join(', '),
      c.event || '', c.notes || '', c.followupDate || '', c.favorite ? L.yes : L.no
    ]);
  });
  const ws = window.XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [22, 20, 24, 24, 26, 24, 30, 18, 18, 30, 18, 10].map((wch) => ({ wch }));
  const wb = window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(wb, ws, 'Cards');
  const fname = `CardVault_${new Date().toISOString().slice(0, 10)}.xlsx`;
  window.XLSX.writeFile(wb, fname);
  toast(t().exportedFile(fname));
}

function exportCSV() {
  if (!state.cards.length) { toast(t().noExportCards); return; }
  const L = t();
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [L.excelHeaders.map(q).join(',')];
  state.cards.forEach((c) => {
    lines.push([
      c.name, c.title, c.company, (c.phones || []).join(', '), c.email, c.website,
      c.address, (c.tags || []).join(', '), c.event, c.notes, c.followupDate, c.favorite ? L.yes : L.no
    ].map(q).join(','));
  });
  // UTF-8 BOM ensures Myanmar Unicode renders properly in Microsoft Excel
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, `CardVault_${new Date().toISOString().slice(0, 10)}.csv`);
}

function exportBulkVCF() {
  if (!state.cards.length) { toast(t().noExportCards); return; }
  const str = state.cards.map((c) => buildVCardString(c)).join('\r\n');
  downloadBlob(new Blob([str], { type: 'text/vcard;charset=utf-8' }), `CardVault_Contacts_${new Date().toISOString().slice(0, 10)}.vcf`);
}

function exportJSONBackup() {
  const includeImgs = $('backup-include-imgs').checked;
  const payload = {
    app: 'CardVault Royal',
    version: 1,
    exportedAt: new Date().toISOString(),
    cards: state.cards,
    images: includeImgs ? state.images : {},
    profiles: state.profiles,
    templates: state.templates
  };
  downloadBlob(new Blob([JSON.stringify(payload)], { type: 'application/json' }), `CardVault_Backup_${new Date().toISOString().slice(0, 10)}.json`);
}

async function importVCFFile(file) {
  if (!file) return;
  const txt = await file.text();
  const parsed = parseVCardBlocks(txt);
  if (!parsed.length) { toast(t().invalidFile); return; }
  for (const item of parsed) {
    const c = {
      id: uid('card'),
      ...item,
      tags: state.activeEvent ? [state.activeEvent] : [],
      event: state.activeEvent || '',
      followupDate: '', followupNote: '', followupDone: false, favorite: false,
      createdAt: Date.now(), updatedAt: Date.now()
    };
    await persistCard(c);
  }
  renderAll();
  toast(t().importedCount(parsed.length));
}

async function importJSONBackup(file) {
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.cards)) { toast(t().invalidFile); return; }
    confirmDialog({
      title: t().confirmRestoreTitle,
      msg: t().confirmRestoreMsg(data.cards.length),
      okText: t().btnMerge,
      cancelText: t().btnReplace,
      onOk: async () => {
        for (const c of data.cards) {
          await persistCard(c, data.images && data.images[c.id] ? data.images[c.id] : undefined);
        }
        if (Array.isArray(data.profiles)) { for (const p of data.profiles) await persistProfile(p); }
        if (Array.isArray(data.templates)) { for (const tp of data.templates) await persistTemplate(tp); }
        renderAll();
        toast(t().importedCount(data.cards.length));
      },
      onAlt: async () => {
        await clearAllVault();
        for (const c of data.cards) {
          await persistCard(c, data.images && data.images[c.id] ? data.images[c.id] : undefined);
        }
        if (Array.isArray(data.profiles) && data.profiles.length) {
          state.profiles = [];
          await idbClear('profiles');
          for (const p of data.profiles) await persistProfile(p);
          state.activeProfileId = state.profiles[0].id;
        }
        if (Array.isArray(data.templates)) {
          state.templates = [];
          await idbClear('templates');
          for (const tp of data.templates) await persistTemplate(tp);
        }
        renderAll();
        toast(t().importedCount(data.cards.length));
      }
    });
  } catch {
    toast(t().invalidFile);
  }
}

async function clearAllVault() {
  const ids = state.cards.map((c) => c.id);
  for (const id of ids) { await removeCard(id); }
  state.cards = [];
  state.images = {};
  await idbClear('cards');
  await idbClear('cardImages');
  renderAll();
}

async function loadSamples() {
  for (const sc of t().sampleCards) {
    const c = {
      id: uid('card'),
      ...sc,
      createdAt: Date.now() - Math.floor(Math.random() * 50000),
      updatedAt: Date.now()
    };
    await persistCard(c);
  }
  renderAll();
  toast(t().samplesLoaded);
}

// ======================= NAVIGATION & EVENT WIRING =======================
function switchTab(tab) {
  state.tab = tab;
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
  const target = $(`tab-${tab}`);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (tab === 'qr') renderMyQr();
  if (tab === 'hub') renderHubStats();
}

function bindEvents() {
  // Language switcher
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.onclick = () => {
      state.lang = btn.dataset.lang;
      savePref('lang', state.lang);
      applyLanguage();
    };
  });

  // Sync status tap -> open auth modal if configured & signed out
  $('sync-status-btn').onclick = () => {
    if (state.fbConfigured && !state.user) openModal('auth-modal');
    else switchTab('hub');
  };

  // Bottom nav
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });
  $('fab-add-btn').onclick = () => openModal('add-sheet-modal');

  // Close modal via backdrop or X buttons
  document.querySelectorAll('[data-close]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target === el || el.classList.contains('close-btn') || el.classList.contains('zoom-close')) {
        closeModal(el.dataset.close);
      }
    });
  });

  // Cards search / sort / view
  $('search-input').oninput = (e) => {
    state.search = e.target.value;
    $('search-clear-btn').classList.toggle('hidden', !state.search);
    renderCards();
  };
  $('search-clear-btn').onclick = () => {
    state.search = '';
    $('search-input').value = '';
    $('search-clear-btn').classList.add('hidden');
    renderCards();
  };
  $('sort-select').onchange = (e) => { state.sort = e.target.value; renderCards(); };
  $('view-toggle-btn').onclick = () => {
    state.viewMode = state.viewMode === 'grid' ? 'list' : 'grid';
    savePref('viewMode', state.viewMode);
    $('view-toggle-icon').innerHTML = state.viewMode === 'grid'
      ? '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/>'
      : '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>';
    renderCards();
  };

  $('empty-add-btn').onclick = () => openModal('add-sheet-modal');
  $('empty-sample-btn').onclick = loadSamples;
  $('clear-active-event-btn').onclick = () => { state.activeEvent = ''; savePref('activeEvent', ''); renderEventBanner(); };

  // Follow-up tabs
  document.querySelectorAll('#followup-filter-tabs .seg-btn').forEach((b) => {
    b.onclick = () => { state.fuTab = b.dataset.fu; renderFollowups(); };
  });

  // Add Action Sheet
  $('add-opt-photo').onclick = () => {
    closeModal('add-sheet-modal');
    openCardForm(null);
    setTimeout(() => $('front-cam-input').click(), 180);
  };
  $('add-opt-smartpaste').onclick = () => {
    closeModal('add-sheet-modal');
    state.parsedPaste = null;
    $('paste-preview').classList.add('hidden');
    $('paste-apply-btn').classList.add('hidden');
    $('paste-raw-input').value = '';
    openModal('smart-paste-modal');
  };
  $('add-opt-qr').onclick = () => { closeModal('add-sheet-modal'); startQrScanner(); };
  $('add-opt-manual').onclick = () => { closeModal('add-sheet-modal'); openCardForm(null); };
  $('add-opt-vcf').onclick = () => { closeModal('add-sheet-modal'); $('imp-vcf-input').click(); };
  $('add-opt-maker').onclick = () => { closeModal('add-sheet-modal'); openMakerModal(null, false); };

  // Form photo slots & inputs
  $('front-cam-btn').onclick = () => $('front-cam-input').click();
  $('front-gal-btn').onclick = () => $('front-gal-input').click();
  $('back-cam-btn').onclick = () => $('back-cam-input').click();
  $('back-gal-btn').onclick = () => $('back-gal-input').click();
  $('front-cam-input').onchange = (e) => { openCropStudioFromFile(e.target.files[0], 'front'); e.target.value = ''; };
  $('front-gal-input').onchange = (e) => { openCropStudioFromFile(e.target.files[0], 'front'); e.target.value = ''; };
  $('back-cam-input').onchange = (e) => { openCropStudioFromFile(e.target.files[0], 'back'); e.target.value = ''; };
  $('back-gal-input').onchange = (e) => { openCropStudioFromFile(e.target.files[0], 'back'); e.target.value = ''; };
  $('front-edit-btn').onclick = () => { if (state.draftFront) openCropStudio(state.draftFront, 'front'); };
  $('back-edit-btn').onclick = () => { if (state.draftBack) openCropStudio(state.draftBack, 'back'); };
  $('front-del-btn').onclick = () => { state.draftFront = ''; refreshFormPhotoSlots(); };
  $('back-del-btn').onclick = () => { state.draftBack = ''; refreshFormPhotoSlots(); };

  $('form-open-paste-btn').onclick = () => {
    state.parsedPaste = null;
    $('paste-preview').classList.add('hidden');
    $('paste-apply-btn').classList.add('hidden');
    openModal('smart-paste-modal');
  };
  $('form-gen-front-btn').onclick = () => {
    openMakerModal({
      name: $('f-name').value, title: $('f-title').value, company: $('f-company').value,
      phone: $('f-phones').value.split(',')[0] || '', email: $('f-email').value, website: $('f-website').value
    }, true);
  };
  $('f-tags').oninput = renderFormQuickTags;
  $('card-save-btn').onclick = saveCardFromForm;

  // Crop Studio events (Mouse + Touch Drag)
  const vp = $('crop-viewport');
  const startDrag = (x, y) => { crop.dragging = true; crop.lastX = x; crop.lastY = y; };
  const moveDrag = (x, y) => {
    if (!crop.dragging) return;
    crop.panX += (x - crop.lastX);
    crop.panY += (y - crop.lastY);
    crop.lastX = x; crop.lastY = y;
    drawCropCanvas();
  };
  const endDrag = () => { crop.dragging = false; };
  vp.addEventListener('pointerdown', (e) => { vp.setPointerCapture(e.pointerId); startDrag(e.clientX, e.clientY); });
  vp.addEventListener('pointermove', (e) => moveDrag(e.clientX, e.clientY));
  vp.addEventListener('pointerup', endDrag);
  vp.addEventListener('pointercancel', endDrag);

  $('crop-zoom').oninput = (e) => { crop.zoom = Number(e.target.value); drawCropCanvas(); };
  $('crop-brightness').oninput = (e) => { crop.brightness = Number(e.target.value); drawCropCanvas(); };
  $('crop-contrast').oninput = (e) => { crop.contrast = Number(e.target.value); drawCropCanvas(); };
  $('crop-rot-left').onclick = () => { crop.rot = (crop.rot - 90) % 360; drawCropCanvas(); };
  $('crop-rot-right').onclick = () => { crop.rot = (crop.rot + 90) % 360; drawCropCanvas(); };
  $('crop-auto-btn').onclick = () => {
    crop.brightness = 110; crop.contrast = 128; crop.bw = false;
    $('crop-brightness').value = '110'; $('crop-contrast').value = '128';
    drawCropCanvas();
  };
  $('crop-bw-btn').onclick = () => {
    crop.bw = !crop.bw;
    if (crop.bw) { crop.brightness = 112; crop.contrast = 148; $('crop-brightness').value = '112'; $('crop-contrast').value = '148'; }
    drawCropCanvas();
  };
  $('crop-reset-btn').onclick = () => {
    crop.rot = 0; crop.zoom = 1; crop.panX = 0; crop.panY = 0; crop.brightness = 100; crop.contrast = 100; crop.bw = false;
    $('crop-zoom').value = '1'; $('crop-brightness').value = '100'; $('crop-contrast').value = '100';
    drawCropCanvas();
  };
  $('crop-cancel-btn').onclick = () => closeModal('crop-modal');
  $('crop-apply-btn').onclick = applyCropAndCompress;

  // Smart Paste
  $('paste-clipboard-btn').onclick = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      $('paste-raw-input').value = txt;
    } catch { toast('Paste manually into box'); }
  };
  $('paste-parse-btn').onclick = () => {
    const raw = $('paste-raw-input').value;
    const p = parseBusinessCardText(raw);
    const hasAny = p.name || p.company || p.title || p.phones.length || p.email || p.website || p.address;
    const box = $('paste-preview');
    if (!hasAny) {
      box.classList.remove('hidden');
      box.innerHTML = `<span class="muted-small">${esc(t().pasteNothing)}</span>`;
      $('paste-apply-btn').classList.add('hidden');
      return;
    }
    state.parsedPaste = p;
    const fl = t().fieldLabels;
    const items = [
      [state.lang === 'my' ? 'အမည်' : 'Name', p.name],
      [state.lang === 'my' ? 'ရာထူး' : 'Title', p.title],
      [state.lang === 'my' ? 'ကုမ္ပဏီ' : 'Company', p.company],
      [fl.phones, p.phones.join(', ')],
      [fl.email, p.email],
      [fl.website, p.website],
      [fl.address, p.address]
    ].filter(([, v]) => v);
    box.innerHTML = items.map(([k, v]) => `<div class="pp-row"><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join('');
    box.classList.remove('hidden');
    $('paste-apply-btn').classList.remove('hidden');
  };
  $('paste-apply-btn').onclick = () => {
    const p = state.parsedPaste;
    if (!p) return;
    closeModal('smart-paste-modal');
    if ($('card-form-modal').classList.contains('hidden')) {
      openCardForm(null, p);
    } else {
      if (p.name && !$('f-name').value) $('f-name').value = p.name;
      if (p.title && !$('f-title').value) $('f-title').value = p.title;
      if (p.company && !$('f-company').value) $('f-company').value = p.company;
      if (p.phones.length) $('f-phones').value = p.phones.join(', ');
      if (p.email) $('f-email').value = p.email;
      if (p.website) $('f-website').value = p.website;
      if (p.address) $('f-address').value = p.address;
    }
  };

  // QR Scanner
  $('qr-scan-close-btn').onclick = () => closeModal('qr-scan-modal');
  $('qr-upload-img-btn').onclick = () => $('qr-upload-input').click();
  $('qr-upload-input').onchange = (e) => { decodeQrFromImageFile(e.target.files[0]); e.target.value = ''; };

  // Detail modal buttons
  $('detail-flip-card').onclick = () => $('detail-flip-card').classList.toggle('flipped');
  $('detail-flip-btn').onclick = () => $('detail-flip-card').classList.toggle('flipped');
  $('detail-zoom-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    const im = state.images[state.detailCardId] || {};
    const flipped = $('detail-flip-card').classList.contains('flipped');
    const url = flipped ? im.back : im.front;
    if (!url) { toast(state.lang === 'my' ? 'ပုံမရှိသေးပါ' : 'No image to zoom'); return; }
    $('zoom-img').src = url;
    openModal('zoom-modal');
  };
  $('detail-show-qr-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c) return;
    $('card-qr-name').textContent = c.name;
    renderQRCodeInto($('card-qr-box'), buildVCardString(c), 200);
    openModal('card-qr-modal');
  };
  $('card-qr-dl-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    const qcv = getQrCanvasFromBox($('card-qr-box'));
    if (!qcv) return;
    qcv.toBlob((blob) => { if (blob) downloadBlob(blob, `${(c?.name || 'card').replace(/[^\w-]+/g, '_')}_QR.png`); }, 'image/png');
  };
  $('card-qr-vcf-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (c) shareVCard(c);
  };
  $('detail-fav-btn').onclick = async () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c) return;
    c.favorite = !c.favorite; c.updatedAt = Date.now();
    await persistCard(c);
    $('detail-fav-btn').textContent = c.favorite ? '★' : '☆';
    renderCards(); renderHubStats();
  };
  $('detail-edit-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (c) openCardForm(c);
  };

  // Template send buttons inside Detail
  $('tpl-wa-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (c) launchPhoneAction(c, 'wa', $('detail-tpl-preview').value);
  };
  $('tpl-viber-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (c) launchPhoneAction(c, 'viber', $('detail-tpl-preview').value);
  };
  $('tpl-sms-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (c) launchPhoneAction(c, 'sms', $('detail-tpl-preview').value);
  };
  $('tpl-mail-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c || !c.email) { toast(t().noEmailErr); return; }
    location.href = `mailto:${encodeURIComponent(c.email)}?subject=${encodeURIComponent(c.company || 'Hello')}&body=${encodeURIComponent($('detail-tpl-preview').value)}`;
  };
  $('tpl-copy-btn').onclick = () => copyText($('detail-tpl-preview').value);

  // Follow-up & Notes save
  $('detail-fu-save-btn').onclick = async () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c) return;
    c.followupDate = $('detail-fu-date').value;
    c.followupNote = $('detail-fu-note').value.trim();
    c.followupDone = false;
    c.updatedAt = Date.now();
    await persistCard(c);
    renderFollowups(); renderHubStats();
    $('detail-fu-done-btn').classList.toggle('hidden', !c.followupDate);
    $('detail-fu-done-btn').textContent = t().markDone;
    toast(t().saved);
  };
  $('detail-fu-ics-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (c) {
      if ($('detail-fu-date').value) c.followupDate = $('detail-fu-date').value;
      exportCalendarICS(c);
    }
  };
  $('detail-fu-done-btn').onclick = async () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c) return;
    c.followupDone = !c.followupDone; c.updatedAt = Date.now();
    await persistCard(c);
    renderFollowups(); renderHubStats();
    $('detail-fu-done-btn').textContent = c.followupDone ? t().reopen : t().markDone;
    toast(t().saved);
  };
  $('detail-notes-save-btn').onclick = async () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c) return;
    c.notes = $('detail-notes-input').value.trim(); c.updatedAt = Date.now();
    await persistCard(c);
    toast(t().saved);
  };
  $('detail-vcf-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (c) shareVCard(c);
  };
  $('detail-share-btn').onclick = async () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c) return;
    const summary = formatCardSummary(c);
    if (navigator.share) {
      try { await navigator.share({ title: c.name, text: summary }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    copyText(summary);
  };
  $('detail-delete-btn').onclick = () => {
    const c = state.cards.find((x) => x.id === state.detailCardId);
    if (!c) return;
    confirmDialog({
      title: t().confirmDeleteCardTitle,
      msg: t().confirmDeleteCardMsg(c.name),
      okText: t().delete,
      onOk: async () => {
        await removeCard(c.id);
        closeModal('card-detail-modal');
        renderAll();
        toast(t().deleted);
      }
    });
  };

  // My QR controls
  $('qr-logo-toggle').onchange = (e) => {
    state.qrShowLogo = e.target.checked;
    savePref('qrShowLogo', state.qrShowLogo);
    $('qr-center-mark').classList.toggle('hidden', !state.qrShowLogo);
  };
  $('qr-download-pass-btn').onclick = downloadLuxuryQrPass;
  $('qr-share-vcf-btn').onclick = () => shareVCard(getActiveProfile());
  $('qr-copy-info-btn').onclick = () => copyText(formatCardSummary(getActiveProfile()));
  $('qr-make-card-btn').onclick = () => openMakerModal(getActiveProfile(), false);
  $('new-profile-btn').onclick = () => {
    state.editingProfileId = null;
    $('prof-modal-title').textContent = t().profNewTitle;
    ['pf-label', 'pf-name', 'pf-title', 'pf-company', 'pf-phone', 'pf-email', 'pf-website', 'pf-address'].forEach((id) => { $(id).value = ''; });
    $('pf-delete-btn').classList.add('hidden');
    openModal('profile-modal');
  };
  $('edit-profile-btn').onclick = () => {
    const p = getActiveProfile();
    state.editingProfileId = p.id;
    $('prof-modal-title').textContent = t().profEditTitle;
    $('pf-label').value = p.label || '';
    $('pf-name').value = p.name || '';
    $('pf-title').value = p.title || '';
    $('pf-company').value = p.company || '';
    $('pf-phone').value = p.phone || '';
    $('pf-email').value = p.email || '';
    $('pf-website').value = p.website || '';
    $('pf-address').value = p.address || '';
    $('pf-delete-btn').classList.toggle('hidden', state.profiles.length <= 1);
    openModal('profile-modal');
  };
  $('pf-save-btn').onclick = async () => {
    const name = $('pf-name').value.trim();
    if (!name) { toast(t().nameRequired); return; }
    const prof = {
      id: state.editingProfileId || uid('prof'),
      label: $('pf-label').value.trim() || t().defaultProfileLabel,
      name,
      title: $('pf-title').value.trim(),
      company: $('pf-company').value.trim(),
      phone: $('pf-phone').value.trim(),
      email: $('pf-email').value.trim(),
      website: $('pf-website').value.trim(),
      address: $('pf-address').value.trim()
    };
    await persistProfile(prof);
    state.activeProfileId = prof.id;
    savePref('activeProfileId', prof.id);
    closeModal('profile-modal');
    renderMyQr();
    toast(t().saved);
  };
  $('pf-delete-btn').onclick = () => {
    if (!state.editingProfileId || state.profiles.length <= 1) return;
    confirmDialog({
      title: t().confirmDeleteProfTitle,
      msg: t().confirmDeleteProfMsg,
      okText: t().delete,
      onOk: async () => {
        await removeProfile(state.editingProfileId);
        state.activeProfileId = state.profiles[0].id;
        closeModal('profile-modal');
        renderMyQr();
        toast(t().deleted);
      }
    });
  };

  // Maker events
  ['mk-name', 'mk-title', 'mk-company', 'mk-phone', 'mk-email', 'mk-website'].forEach((id) => {
    $(id).oninput = drawDigitalCardCanvas;
  });
  $('mk-include-qr').onchange = drawDigitalCardCanvas;
  document.querySelectorAll('.style-pill').forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll('.style-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      state.makerStyle = b.dataset.cardstyle;
      drawDigitalCardCanvas();
    };
  });
  $('mk-download-btn').onclick = () => {
    const cv = $('maker-canvas');
    const safe = ($('mk-name').value || 'DigitalCard').replace(/[^\w\u1000-\u109F-]+/g, '_');
    cv.toBlob((blob) => { if (blob) downloadBlob(blob, `${safe}_Card.png`); }, 'image/png');
  };
  $('mk-attach-btn').onclick = () => {
    state.draftFront = $('maker-canvas').toDataURL('image/jpeg', 0.85);
    refreshFormPhotoSlots();
    closeModal('maker-modal');
    toast(t().saved);
  };

  // Hub tools
  $('hub-event-btn').onclick = () => { $('ev-input').value = state.activeEvent; openModal('event-modal'); };
  $('ev-save-btn').onclick = () => {
    state.activeEvent = $('ev-input').value.trim();
    savePref('activeEvent', state.activeEvent);
    renderEventBanner();
    closeModal('event-modal');
    toast(t().saved);
  };
  $('ev-clear-btn').onclick = () => {
    state.activeEvent = '';
    savePref('activeEvent', '');
    renderEventBanner();
    closeModal('event-modal');
  };
  $('hub-templates-btn').onclick = () => {
    $('tpl-editor-card').classList.add('hidden');
    renderTemplatesManager();
    openModal('templates-modal');
  };
  $('tpl-add-new-btn').onclick = () => {
    state.editingTplId = null;
    $('te-name').value = '';
    $('te-body').value = '';
    $('tpl-editor-card').classList.remove('hidden');
  };
  $('te-cancel-btn').onclick = () => $('tpl-editor-card').classList.add('hidden');
  $('te-save-btn').onclick = async () => {
    const nm = $('te-name').value.trim();
    const bd = $('te-body').value.trim();
    if (!nm || !bd) return;
    if (!state.templates.length) {
      for (const tp of t().defaultTemplates) await persistTemplate({ ...tp });
    }
    await persistTemplate({ id: state.editingTplId || uid('tpl'), name: nm, body: bd });
    $('tpl-editor-card').classList.add('hidden');
    renderTemplatesManager();
    toast(t().saved);
  };
  $('hub-duplicates-btn').onclick = () => { renderDuplicatesModal(); openModal('duplicates-modal'); };
  $('hub-digital-maker-btn').onclick = () => openMakerModal(null, false);

  // Exports & Imports
  $('exp-xlsx-btn').onclick = exportExcel;
  $('exp-csv-btn').onclick = exportCSV;
  $('exp-vcf-btn').onclick = exportBulkVCF;
  $('exp-json-btn').onclick = exportJSONBackup;
  $('imp-vcf-btn').onclick = () => $('imp-vcf-input').click();
  $('imp-json-btn').onclick = () => $('imp-json-input').click();
  $('imp-vcf-input').onchange = (e) => { importVCFFile(e.target.files[0]); e.target.value = ''; };
  $('imp-json-input').onchange = (e) => { importJSONBackup(e.target.files[0]); e.target.value = ''; };
  $('hub-load-sample-btn').onclick = loadSamples;
  $('hub-clear-all-btn').onclick = () => {
    confirmDialog({
      title: t().confirmClearTitle,
      msg: t().confirmClearMsg,
      okText: t().delete,
      onOk: async () => { await clearAllVault(); toast(t().deleted); }
    });
  };

  // Auth modal actions (Google + Email/Password fallback for iOS PWA)
  const showAuthErr = (msg) => {
    const e = $('auth-err-msg');
    e.textContent = msg;
    e.classList.toggle('hidden', !msg);
  };
  $('auth-google-btn').onclick = async () => {
    showAuthErr('');
    if (!state.fbReady) { showAuthErr('Firebase not initialized.'); return; }
    try {
      const { GoogleAuthProvider, signInWithPopup } = state.fbMod.auth;
      await signInWithPopup(state.fbAuth, new GoogleAuthProvider());
      closeModal('auth-modal');
      toast(t().syncedMsg);
    } catch (err) {
      showAuthErr(err.message || 'Sign-in failed.');
    }
  };
  $('auth-email-form').onsubmit = async (e) => {
    e.preventDefault();
    showAuthErr('');
    if (!state.fbReady) return;
    try {
      const { signInWithEmailAndPassword } = state.fbMod.auth;
      await signInWithEmailAndPassword(state.fbAuth, $('auth-email').value.trim(), $('auth-password').value);
      closeModal('auth-modal');
      toast(t().syncedMsg);
    } catch (err) { showAuthErr(err.message || 'Sign-in failed.'); }
  };
  $('auth-signup-btn').onclick = async () => {
    showAuthErr('');
    if (!state.fbReady) return;
    try {
      const { createUserWithEmailAndPassword } = state.fbMod.auth;
      await createUserWithEmailAndPassword(state.fbAuth, $('auth-email').value.trim(), $('auth-password').value);
      closeModal('auth-modal');
      toast(t().syncedMsg);
    } catch (err) { showAuthErr(err.message || 'Sign-up failed.'); }
  };
  $('auth-reset-btn').onclick = async () => {
    showAuthErr('');
    if (!state.fbReady) return;
    const em = $('auth-email').value.trim();
    if (!em) { showAuthErr(t().authEmailPh); return; }
    try {
      const { sendPasswordResetEmail } = state.fbMod.auth;
      await sendPasswordResetEmail(state.fbAuth, em);
      toast(t().authResetSent);
    } catch (err) { showAuthErr(err.message || 'Reset failed.'); }
  };

  window.addEventListener('online', () => setSyncStatus(state.user ? 'synced' : 'local'));
  window.addEventListener('offline', () => setSyncStatus('offline'));
}

// ======================= SERVICE WORKER & BOOT =======================
async function boot() {
  bindEvents();
  await loadLocalData();
  applyLanguage();

  // Handle PWA shortcut deep links (#add / #qr)
  if (location.hash === '#add') openModal('add-sheet-modal');
  else if (location.hash === '#qr') switchTab('qr');

  // Register Service Worker on HTTPS / localhost
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW register:', err));
  }

  initFirebaseIfConfigured();
}

boot();
