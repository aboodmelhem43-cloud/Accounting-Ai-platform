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
}
