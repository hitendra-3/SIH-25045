import type { Language, LanguageStrings } from "./types"

export const translations: LanguageStrings = {
  // Navigation
  "nav.home": {
    en: "Home",
    hi: "होम",
    or: "ଘର",
    kn: "ಮನೆ",
  },
  "nav.dashboard": {
    en: "Dashboard",
    hi: "डैशबोर्ड",
    or: "ଡ୍ୟାସବୋର୍ଡ",
    kn: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
  },
  "nav.logout": {
    en: "Logout",
    hi: "लॉग आउट",
    or: "ଲଗ୍ ଆଉଟ୍",
    kn: "ಲಾಗ್ ಔಟ್",
  },

  // Authentication
  "auth.login": {
    en: "Login",
    hi: "लॉगिन",
    or: "ଲଗିନ୍",
    kn: "ಲಾಗಿನ್",
  },
  "auth.register": {
    en: "Register",
    hi: "रजिस्टर",
    or: "ରେଜିଷ୍ଟର",
    kn: "ನೋಂದಣಿ",
  },
  "auth.email": {
    en: "Email",
    hi: "ईमेल",
    or: "ଇମେଲ",
    kn: "ಇಮೇಲ್",
  },
  "auth.password": {
    en: "Password",
    hi: "पासवर्ड",
    or: "ପାସୱାର୍ଡ",
    kn: "ಪಾಸ್‌ವರ್ಡ್",
  },
  "auth.role": {
    en: "Role",
    hi: "भूमिका",
    or: "ଭୂମିକା",
    kn: "ಪಾತ್ರ",
  },

  // Roles
  "role.farmer": {
    en: "Farmer",
    hi: "किसान",
    or: "କୃଷକ",
    kn: "ರೈತ",
  },
  "role.fpo": {
    en: "FPO/Cooperative",
    hi: "एफपीओ/सहकारी",
    or: "ଏଫପିଓ/ସହକାରୀ",
    kn: "ಎಫ್‌ಪಿಒ/ಸಹಕಾರ",
  },
  "role.distributor": {
    en: "Distributor",
    hi: "वितरक",
    or: "ବିତରଣକାରୀ",
    kn: "ವಿತರಕ",
  },
  "role.retailer": {
    en: "Retailer",
    hi: "खुदरा विक्रेता",
    or: "ଖୁଚୁରା ବିକ୍ରେତା",
    kn: "ಚಿಲ್ಲರೆ ವ್ಯಾಪಾರಿ",
  },
  "role.consumer": {
    en: "Consumer",
    hi: "उपभोक्ता",
    or: "ଗ୍ରାହକ",
    kn: "ಗ್ರಾಹಕ",
  },
  "role.government": {
    en: "Government",
    hi: "सरकार",
    or: "ସରକାର",
    kn: "ಸರ್ಕಾರ",
  },

  // Common
  "common.save": {
    en: "Save",
    hi: "सेव",
    or: "ସେଭ୍",
    kn: "ಉಳಿಸು",
  },
  "common.cancel": {
    en: "Cancel",
    hi: "रद्द",
    or: "ବାତିଲ୍",
    kn: "ರದ್ದುಮಾಡು",
  },
  "common.submit": {
    en: "Submit",
    hi: "जमा करें",
    or: "ଦାଖଲ କରନ୍ତୁ",
    kn: "ಸಲ್ಲಿಸು",
  },
  "common.loading": {
    en: "Loading...",
    hi: "लोड हो रहा है...",
    or: "ଲୋଡ୍ ହେଉଛି...",
    kn: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
  },

  // Status
  "status.registered": {
    en: "Registered",
    hi: "पंजीकृत",
    or: "ପଞ୍ଜୀକୃତ",
    kn: "ನೋಂದಾಯಿತ",
  },
  "status.approved": {
    en: "Approved",
    hi: "अनुमोदित",
    or: "ଅନୁମୋଦିତ",
    kn: "ಅನುಮೋದಿತ",
  },
  "status.rejected": {
    en: "Rejected",
    hi: "अस्वीकृत",
    or: "ପ୍ରତ୍ୟାଖ୍ୟାତ",
    kn: "ತಿರಸ್ಕರಿಸಲಾಗಿದೆ",
  },
  "status.in-transit": {
    en: "In Transit",
    hi: "ट्रांजिट में",
    or: "ଗମନାଗମନରେ",
    kn: "ಸಾಗಣೆಯಲ್ಲಿ",
  },
  "status.delivered": {
    en: "Delivered",
    hi: "वितरित",
    or: "ବିତରଣ",
    kn: "ವಿತರಿಸಲಾಗಿದೆ",
  },
  "status.sold": {
    en: "Sold",
    hi: "बेचा गया",
    or: "ବିକ୍ରି",
    kn: "ಮಾರಾಟವಾಗಿದೆ",
  },
}

export function useTranslation(language: Language) {
  return {
    t: (key: string): string => {
      const translation = translations[key]
      if (!translation) return key
      return translation[language] || translation.en || key
    },
  }
}

export const languageOptions = [
  { code: "en" as Language, name: "English", nativeName: "English" },
  { code: "hi" as Language, name: "Hindi", nativeName: "हिन्दी" },
  { code: "or" as Language, name: "Odia", nativeName: "ଓଡ଼ିଆ" },
  { code: "kn" as Language, name: "Kannada", nativeName: "ಕನ್ನಡ" },
]
