"use client";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useLang } from "@/components/LanguageProvider";
import { PageAnimations } from "@/components/PageAnimations";
import { PLANS, trialDaysLeft, isTrialExpired } from "@/lib/plans";
import type { PlanId } from "@/lib/plans";

const FEATURES: Record<PlanId, { ar: string[]; en: string[] }> = {
  FREE_TRIAL: {
    ar: ["20 فاتورة", "10 أسئلة AI", "لوحة التحكم", "قائمة الدخل", "14 يوم مجاناً"],
    en: ["20 invoices", "10 AI queries", "Dashboard", "Income report", "14 days free"],
  },
  STARTER: {
    ar: ["50 فاتورة/شهر", "50 سؤال AI/شهر", "رفع فواتير بالذكاء الاصطناعي", "إنشاء فواتير مبيعات وشراء", "دفتر اليومية والتقارير", "دعم عملاء"],
    en: ["50 invoices/month", "50 AI queries/month", "AI invoice scanning", "Sales & purchase invoices", "Journal & financial reports", "Customer support"],
  },
  PRO: {
    ar: ["500 فاتورة/شهر", "AI غير محدود", "كل مميزات Starter", "3 مستخدمين", "تقارير متقدمة + تسوية بنكية", "تكاملات متاجر"],
    en: ["500 invoices/month", "Unlimited AI", "All Starter features", "3 users", "Advanced reports + bank reconciliation", "Store integrations"],
  },
  BUSINESS: {
    ar: ["فواتير غير محدودة", "AI غير محدود", "كل مميزات Pro", "10 مستخدمين", "API access + تكامل متاجر", "دعم VIP"],
    en: ["Unlimited invoices", "Unlimited AI", "All Pro features", "10 users", "API access + store integrations", "VIP support"],
  },
};

const YEARLY_PRICES: Record<string, number> = {
  STARTER: 120,  // $10/mo billed annually (save $60 vs monthly)
  PRO: 280,      // ~$23/mo billed annually (save $140 vs monthly)
  BUSINESS: 549, // ~$46/mo billed annually (save $279 vs monthly)
};

const PLAN_ORDER: PlanId[] = ["FREE_TRIAL", "STARTER", "PRO", "BUSINESS"];

function PricingContent() {
  const { data: session } = useSession();
  const { lang } = useLang();
  const isAr = lang === "ar";
  const searchParams = useSearchParams();
  const isNewAccount = searchParams.get("newAccount") === "1";
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentPlan = session?.user.plan as PlanId | undefined;
  const trialEndsAt = session?.user.trialEndsAt;
  const daysLeft = trialDaysLeft(trialEndsAt ? new Date(trialEndsAt) : null);
  const expired = isTrialExpired(trialEndsAt ? new Date(trialEndsAt) : null);

  async function handleUpgrade(plan: PlanId) {
    setError(null);
    setLoading(plan);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, billing }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? (isAr ? "حدث خطأ" : "An error occurred"));
        return;
      }
      window.location.href = data.url;
    } catch {
      setError(isAr ? "تعذر الاتصال بالخادم" : "Could not connect to server");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-8" dir={isAr ? "rtl" : "ltr"}>
      <PageAnimations />

      {isNewAccount && (
        <div className="rounded-xl bg-blue-600 text-white p-4 flex items-start gap-3 shadow-lg">
          <span className="text-2xl flex-shrink-0">🎉</span>
          <div>
            <p className="font-bold text-lg">
              {isAr ? "مرحباً بك في MohasabAi!" : "Welcome to MohasabAi!"}
            </p>
            <p className="text-blue-100 text-sm mt-0.5">
              {isAr
                ? "اختر خطتك الآن وابدأ تجربتك المجانية 14 يوماً. لن تُشحن قبل انتهاء التجربة."
                : "Choose your plan now and start your 14-day free trial. No charge until the trial ends."}
            </p>
          </div>
        </div>
      )}

      <div className="gsap-page-header">
        <h1 className="text-2xl font-bold text-gray-900">{isAr ? "خطط الاشتراك" : "Pricing Plans"}</h1>
        <p className="text-gray-500 text-sm mt-1">
          {isAr ? "اختر الخطة المناسبة لأعمالك" : "Choose the plan that fits your business"}
        </p>
        {currentPlan === "FREE_TRIAL" && !expired && (
          <div className="mt-2 inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 text-sm px-3 py-1.5 rounded-lg">
            ⏳{" "}
            {isAr
              ? daysLeft === 1
                ? "تبقى يوم واحد من تجربتك المجانية"
                : daysLeft === 2
                ? "تبقى يومان من تجربتك المجانية"
                : `تبقى ${daysLeft} أيام من تجربتك المجانية`
              : `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left in your free trial`}
          </div>
        )}
        {currentPlan === "FREE_TRIAL" && expired && (
          <div className="mt-2 flex items-center gap-2 bg-red-50 border border-red-200 text-red-800 text-sm px-3 py-2 rounded-lg">
            🔒{" "}
            {isAr
              ? "انتهت فترة التجربة المجانية. اختر خطة للاستمرار."
              : "Your free trial has expired. Choose a plan to continue."}
          </div>
        )}
        {error && (
          <div className="mt-2 bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2 rounded-lg">
            {error}
          </div>
        )}
      </div>

      {/* Billing toggle */}
      <div className="gsap-page-controls flex justify-center">
        <div className="inline-flex items-center bg-gray-100 rounded-xl p-1 gap-1">
          <button
            onClick={() => setBilling("monthly")}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              billing === "monthly" ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {isAr ? "شهري" : "Monthly"}
          </button>
          <button
            onClick={() => setBilling("yearly")}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 ${
              billing === "yearly" ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {isAr ? "سنوي" : "Yearly"}
            <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
              {isAr ? "شهران مجاناً" : "2 months free"}
            </span>
          </button>
        </div>
      </div>

      <div className="gsap-page-content grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {PLAN_ORDER.map((planId) => {
          const plan = PLANS[planId];
          const features = FEATURES[planId];
          const isCurrent = currentPlan === planId && !(planId === "FREE_TRIAL" && expired);
          const isPro = planId === "PRO";
          const isFreeTrial = planId === "FREE_TRIAL";
          const isLoadingThis = loading === planId;
          const yearlyPrice = YEARLY_PRICES[planId];
          const monthlySaving = yearlyPrice != null ? plan.price * 12 - yearlyPrice : 0;

          return (
            <div
              key={planId}
              className={`gsap-page-card relative rounded-2xl border-2 p-6 flex flex-col ${
                isPro
                  ? "border-blue-600 shadow-lg shadow-blue-100"
                  : isCurrent
                  ? "border-green-400"
                  : "border-gray-200"
              }`}
            >
              {isPro && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {isAr ? "الأكثر شعبية" : "Most Popular"}
                </div>
              )}
              {isCurrent && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {isAr ? "خطتك الحالية" : "Current Plan"}
                </div>
              )}

              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900">
                  {isAr ? plan.nameAr : plan.nameEn}
                </h2>
                <div className="mt-2">
                  {plan.price === 0 ? (
                    <span className="text-3xl font-bold text-gray-900">{isAr ? "مجاني" : "Free"}</span>
                  ) : billing === "monthly" ? (
                    <div>
                      <span className="text-3xl font-bold text-gray-900">${plan.price}</span>
                      <span className="text-gray-400 text-sm">/{isAr ? "شهر" : "mo"}</span>
                    </div>
                  ) : (
                    <div>
                      <span className="text-3xl font-bold text-gray-900">${yearlyPrice}</span>
                      <span className="text-gray-400 text-sm">/{isAr ? "سنة" : "yr"}</span>
                      <p className="text-green-600 text-xs font-semibold mt-1">
                        {isAr ? `وفّر $${monthlySaving}` : `Save $${monthlySaving}`}
                      </p>
                    </div>
                  )}
                  {isFreeTrial && (
                    <p className="text-xs text-amber-600 mt-1">
                      {isAr ? "14 يوم مجاناً — لن تُشحن قبل انتهاء التجربة" : "14 days free — no charge until trial ends"}
                    </p>
                  )}
                </div>
              </div>

              <ul className="space-y-2.5 flex-1 mb-6">
                {(isAr ? features.ar : features.en).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <div className="w-full text-center py-2.5 rounded-xl bg-green-50 text-green-700 font-medium text-sm border border-green-200">
                  {isAr ? "خطتك الحالية" : "Your Current Plan"}
                </div>
              ) : isFreeTrial && currentPlan === "FREE_TRIAL" ? (
                // Logged-in expired-trial user — don't send them to /register
                <div className="w-full text-center py-2.5 rounded-xl bg-gray-50 text-gray-500 font-medium text-sm border border-gray-200">
                  {isAr ? "انتهت فترة التجربة" : "Trial Ended"}
                </div>
              ) : isFreeTrial ? (
                <a
                  href="/register"
                  className="block w-full text-center py-2.5 rounded-xl font-semibold text-sm bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                >
                  {isAr ? "ابدأ مجاناً ←" : "Start Free →"}
                </a>
              ) : (
                <button
                  disabled={isLoadingThis || !!loading}
                  className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                    isPro
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-900 text-white hover:bg-gray-800"
                  }`}
                  onClick={() => handleUpgrade(planId)}
                >
                  {isLoadingThis
                    ? (isAr ? "جارٍ التحويل..." : "Redirecting...")
                    : (isAr ? "ترقية" : "Upgrade")}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800 flex items-start gap-3">
        <span className="text-lg flex-shrink-0">🎁</span>
        <div>
          <p className="font-semibold">
            {isAr ? "14 يوم مجاناً مع كل خطة" : "14-day free trial on every plan"}
          </p>
          <p className="mt-0.5 text-green-700">
            {isAr
              ? "بطاقة بنكية مطلوبة — لن تُشحن قبل انتهاء 14 يوم. يمكنك الإلغاء في أي وقت."
              : "Credit card required — you won't be charged until after 14 days. Cancel anytime."}
          </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
        {isAr
          ? "💳 الدفع آمن عبر Lemon Squeezy — يدعم بطاقات الكويت والسعودية والإمارات وجميع دول العالم."
          : "💳 Secure payment via Lemon Squeezy — supports cards from Kuwait, Saudi Arabia, UAE and worldwide."}
      </div>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense>
      <PricingContent />
    </Suspense>
  );
}
