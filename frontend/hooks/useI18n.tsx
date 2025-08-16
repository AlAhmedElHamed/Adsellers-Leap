import { useState, useEffect, createContext, useContext, ReactNode } from "react";

type Language = "en" | "ar";
type Direction = "ltr" | "rtl";

interface I18nContextType {
  language: Language;
  direction: Direction;
  t: (key: string, params?: Record<string, string | number>) => string;
  setLanguage: (lang: Language) => void;
  isRTL: boolean;
}

const translations = {
  en: {
    // Navigation
    "nav.dashboard": "Dashboard",
    "nav.campaigns": "Campaigns",
    "nav.leads": "Leads",
    "nav.analytics": "Analytics",
    "nav.team": "Team",
    "nav.settings": "Settings",
    "nav.logout": "Log out",
    "nav.profile": "Profile",
    "nav.billing": "Billing",
    "nav.integrations": "Integrations",
    "nav.projects": "Projects",
    "nav.userManagement": "User Management",
    "nav.systemHealth": "System Health",
    "nav.creativeStudio": "Creative Studio",
    "nav.optimization": "Optimization",
    
    // Dashboard
    "dashboard.title": "Dashboard",
    "dashboard.welcome": "Welcome back",
    "dashboard.overview": "Overview",
    "dashboard.performance": "Performance",
    
    // Campaigns
    "campaigns.title": "Campaigns",
    "campaigns.create": "Create Campaign",
    "campaigns.name": "Campaign Name",
    "campaigns.platform": "Platform",
    "campaigns.budget": "Budget",
    "campaigns.status": "Status",
    "campaigns.active": "Active",
    "campaigns.paused": "Paused",
    "campaigns.completed": "Completed",
    "campaigns.cancelled": "Cancelled",
    
    // Notifications
    "notifications.title": "Notifications",
    "notifications.markAllRead": "Mark all read",
    "notifications.noNotifications": "No notifications yet",
    "notifications.budgetWarning": "Budget Warning",
    "notifications.budgetCritical": "Critical Budget Alert",
    "notifications.budgetExceeded": "Budget Exceeded",
    "notifications.campaignCompleted": "Campaign Completed",
    "notifications.settings": "Notification Settings",
    "notifications.markAsRead": "Mark as read",
    
    // Authentication
    "auth.login": "Sign in",
    "auth.register": "Sign up",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.confirmPassword": "Confirm Password",
    "auth.firstName": "First Name",
    "auth.lastName": "Last Name",
    "auth.companyName": "Company Name",
    "auth.forgotPassword": "Forgot password?",
    "auth.rememberMe": "Remember me",
    "auth.dontHaveAccount": "Don't have an account?",
    "auth.alreadyHaveAccount": "Already have an account?",
    "auth.createAccount": "Create account",
    "auth.signIn": "Sign in",
    "auth.backToLogin": "Back to login",
    "auth.sendResetLink": "Send reset link",
    "auth.checkEmail": "Check your email",
    "auth.emailVerified": "Email verified!",
    "auth.verificationFailed": "Verification failed",
    "auth.resendVerification": "Resend verification email",
    
    // Common
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.create": "Create",
    "common.update": "Update",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
    "common.warning": "Warning",
    "common.info": "Info",
    "common.yes": "Yes",
    "common.no": "No",
    "common.close": "Close",
    "common.back": "Back",
    "common.next": "Next",
    "common.previous": "Previous",
    "common.submit": "Submit",
    "common.reset": "Reset",
    "common.clear": "Clear",
    "common.all": "All",
    "common.none": "None",
    "common.select": "Select",
    "common.actions": "Actions",
    "common.status": "Status",
    "common.date": "Date",
    "common.time": "Time",
    "common.name": "Name",
    "common.description": "Description",
    "common.type": "Type",
    "common.category": "Category",
    "common.priority": "Priority",
    "common.high": "High",
    "common.medium": "Medium",
    "common.low": "Low",
    "common.urgent": "Urgent",
    
    // Roles
    "roles.superadmin": "Super Admin",
    "roles.admin": "Admin",
    "roles.agency": "Agency",
    "roles.mediaBuyer": "Media Buyer",
    "roles.support": "Support",
    
    // Language
    "language.english": "English",
    "language.arabic": "العربية",
    "language.switchTo": "Switch to {{language}}",
  },
  ar: {
    // Navigation
    "nav.dashboard": "لوحة التحكم",
    "nav.campaigns": "الحملات",
    "nav.leads": "العملاء المحتملون",
    "nav.analytics": "التحليلات",
    "nav.team": "الفريق",
    "nav.settings": "الإعدادات",
    "nav.logout": "تسجيل الخروج",
    "nav.profile": "الملف الشخصي",
    "nav.billing": "الفواتير",
    "nav.integrations": "التكاملات",
    "nav.projects": "المشاريع",
    "nav.userManagement": "إدارة المستخدمين",
    "nav.systemHealth": "صحة النظام",
    "nav.creativeStudio": "استوديو الإبداع",
    "nav.optimization": "التحسين",
    
    // Dashboard
    "dashboard.title": "لوحة التحكم",
    "dashboard.welcome": "مرحباً بعودتك",
    "dashboard.overview": "نظرة عامة",
    "dashboard.performance": "الأداء",
    
    // Campaigns
    "campaigns.title": "الحملات",
    "campaigns.create": "إنشاء حملة",
    "campaigns.name": "اسم الحملة",
    "campaigns.platform": "المنصة",
    "campaigns.budget": "الميزانية",
    "campaigns.status": "الحالة",
    "campaigns.active": "نشطة",
    "campaigns.paused": "متوقفة",
    "campaigns.completed": "مكتملة",
    "campaigns.cancelled": "ملغية",
    
    // Notifications
    "notifications.title": "الإشعارات",
    "notifications.markAllRead": "تحديد الكل كمقروء",
    "notifications.noNotifications": "لا توجد إشعارات بعد",
    "notifications.budgetWarning": "تحذير الميزانية",
    "notifications.budgetCritical": "تنبيه حرج للميزانية",
    "notifications.budgetExceeded": "تجاوز الميزانية",
    "notifications.campaignCompleted": "اكتملت الحملة",
    "notifications.settings": "إعدادات الإشعارات",
    "notifications.markAsRead": "تحديد كمقروء",
    
    // Authentication
    "auth.login": "تسجيل الدخول",
    "auth.register": "إنشاء حساب",
    "auth.email": "البريد الإلكتروني",
    "auth.password": "كلمة المرور",
    "auth.confirmPassword": "تأكيد كلمة المرور",
    "auth.firstName": "الاسم الأول",
    "auth.lastName": "اسم العائلة",
    "auth.companyName": "اسم الشركة",
    "auth.forgotPassword": "نسيت كلمة المرور؟",
    "auth.rememberMe": "تذكرني",
    "auth.dontHaveAccount": "ليس لديك حساب؟",
    "auth.alreadyHaveAccount": "لديك حساب بالفعل؟",
    "auth.createAccount": "إنشاء حساب",
    "auth.signIn": "تسجيل الدخول",
    "auth.backToLogin": "العودة لتسجيل الدخول",
    "auth.sendResetLink": "إرسال رابط إعادة التعيين",
    "auth.checkEmail": "تحقق من بريدك الإلكتروني",
    "auth.emailVerified": "تم التحقق من البريد الإلكتروني!",
    "auth.verificationFailed": "فشل التحقق",
    "auth.resendVerification": "إعادة إرسال بريد التحقق",
    
    // Common
    "common.save": "حفظ",
    "common.cancel": "إلغاء",
    "common.delete": "حذف",
    "common.edit": "تعديل",
    "common.create": "إنشاء",
    "common.update": "تحديث",
    "common.search": "بحث",
    "common.filter": "تصفية",
    "common.loading": "جاري التحميل...",
    "common.error": "خطأ",
    "common.success": "نجح",
    "common.warning": "تحذير",
    "common.info": "معلومات",
    "common.yes": "نعم",
    "common.no": "لا",
    "common.close": "إغلاق",
    "common.back": "رجوع",
    "common.next": "التالي",
    "common.previous": "السابق",
    "common.submit": "إرسال",
    "common.reset": "إعادة تعيين",
    "common.clear": "مسح",
    "common.all": "الكل",
    "common.none": "لا شيء",
    "common.select": "اختيار",
    "common.actions": "الإجراءات",
    "common.status": "الحالة",
    "common.date": "التاريخ",
    "common.time": "الوقت",
    "common.name": "الاسم",
    "common.description": "الوصف",
    "common.type": "النوع",
    "common.category": "الفئة",
    "common.priority": "الأولوية",
    "common.high": "عالية",
    "common.medium": "متوسطة",
    "common.low": "منخفضة",
    "common.urgent": "عاجل",
    
    // Roles
    "roles.superadmin": "مدير النظام الرئيسي",
    "roles.admin": "مدير",
    "roles.agency": "وكالة",
    "roles.mediaBuyer": "مشتري الإعلانات",
    "roles.support": "الدعم الفني",
    
    // Language
    "language.english": "English",
    "language.arabic": "العربية",
    "language.switchTo": "التبديل إلى {{language}}",
  },
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "en";
  });

  const direction: Direction = language === "ar" ? "rtl" : "ltr";
  const isRTL = direction === "rtl";

  useEffect(() => {
    // Update document direction and language
    document.documentElement.dir = direction;
    document.documentElement.lang = language;
    
    // Update body class for RTL styling
    if (isRTL) {
      document.body.classList.add("rtl");
    } else {
      document.body.classList.remove("rtl");
    }
    
    // Load appropriate fonts
    if (language === "ar") {
      // Load Arabic fonts
      const link = document.createElement("link");
      link.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@300;400;500;600;700&display=swap";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
  }, [language, direction, isRTL]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    let translation = translations[language][key as keyof typeof translations[typeof language]] || key;
    
    if (params) {
      Object.entries(params).forEach(([param, value]) => {
        translation = translation.replace(`{{${param}}}`, String(value));
      });
    }
    
    return translation;
  };

  const value: I18nContextType = {
    language,
    direction,
    t,
    setLanguage,
    isRTL,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}
