// التحقق من متغيرات البيئة عند وقت التشغيل فقط — لا أثناء بناء Next.js
// NEXT_PHASE=phase-production-build تعني أننا في مرحلة البناء وليس التشغيل
const NEXT_PHASE = process.env.NEXT_PHASE;
const IS_BUILD = NEXT_PHASE === "phase-production-build";

if (!IS_BUILD) {
  const required = [
    "DATABASE_URL",
    "NEXTAUTH_SECRET",
    "NEXTAUTH_URL",
    "ANTHROPIC_API_KEY",
  ] as const;

  for (const key of required) {
    if (!process.env[key]) {
      // eslint-disable-next-line no-console
      console.error(`[env] Missing required environment variable: ${key}`);
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }

  // متغيرات بيئة ضرورية لميزات محددة — غيابها يُعطّل تلك الميزات لكن لا يوقف التشغيل
  const featureEnvs: Record<string, string> = {
    LEMONSQUEEZY_API_KEY: "الدفع والاشتراكات",
    LEMONSQUEEZY_WEBHOOK_SECRET: "تأكيد webhooks الدفع",
    RESEND_API_KEY: "إرسال البريد الإلكتروني",
    CRON_SECRET: "تأمين مهام الجدولة",
    PASSWORD_RESET_SECRET: "رموز إعادة تعيين كلمة المرور",
  };
  for (const [key, feature] of Object.entries(featureEnvs)) {
    if (!process.env[key]) {
      // eslint-disable-next-line no-console
      console.warn(`[env] Missing optional env var ${key} — ${feature} will not work`);
    }
  }
}
