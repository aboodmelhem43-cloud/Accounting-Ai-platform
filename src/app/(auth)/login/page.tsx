"use client";
import { useState, Suspense, useEffect, useRef } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";

type Step = "credentials" | "otp";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isExpired = searchParams.get("expired") === "1";
  const { t, toggleLang, lang } = useLang();
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [passwordless, setPasswordless] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState<number | null>(null);
  const isAutoRetrying = useRef(false);
  const submitRef = useRef<() => Promise<void>>(async () => {});

  // Pre-warm the DB on page load so Neon isn't cold when the user submits
  useEffect(() => {
    fetch("/api/ping").catch(() => {});
  }, []);

  // Countdown ticker — counts down every second
  useEffect(() => {
    if (retryCountdown === null || retryCountdown <= 0) return;
    const id = setTimeout(() => setRetryCountdown((c) => (c ?? 1) - 1), 1000);
    return () => clearTimeout(id);
  }, [retryCountdown]);

  // When countdown hits 0, trigger retry via ref (avoids stale closure)
  useEffect(() => {
    if (retryCountdown !== 0) return;
    setRetryCountdown(null);
    submitRef.current();
  }, [retryCountdown]);

  async function submitOtpRequest() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: passwordless ? "" : password, lang }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.error === "invalid_credentials") {
          isAutoRetrying.current = false;
          setError(lang === "ar" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : "Incorrect email or password.");
        } else if (data.error === "too_many_requests" || data.error === "otp_rate_limited") {
          isAutoRetrying.current = false;
          setError(lang === "ar" ? "طلبت رموزاً كثيرة جداً، يرجى الانتظار 15 دقيقة والمحاولة مجدداً." : "Too many OTP requests. Please wait 15 minutes and try again.");
        } else if (!isAutoRetrying.current) {
          // DB cold-start: auto-retry once after 15 seconds
          isAutoRetrying.current = true;
          setRetryCountdown(15);
        } else {
          // Second failure — show actual error
          isAutoRetrying.current = false;
          setError(t("common.error"));
        }
        return;
      }

      setStep("otp");
      setOtpSent(true);
      isAutoRetrying.current = false;
    } catch {
      if (!isAutoRetrying.current) {
        isAutoRetrying.current = true;
        setRetryCountdown(15);
      } else {
        isAutoRetrying.current = false;
        setError(t("common.error"));
      }
    } finally {
      setLoading(false);
    }
  }

  // Keep submitRef pointing at the latest closure so the countdown effect is never stale
  submitRef.current = submitOtpRequest;

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    isAutoRetrying.current = false;
    setRetryCountdown(null);
    await submitOtpRequest();
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      otp,
      redirect: false,
    });

    if (result?.error) {
      setError(t("otp.invalid"));
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  }

  async function handleResend() {
    setError("");
    setOtpSent(false);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, lang }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error === "invalid_credentials"
          ? (lang === "ar" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : "Incorrect email or password.")
          : t("common.error"));
      } else {
        setOtpSent(true);
      }
    } catch {
      setError(t("common.error"));
    } finally {
      setLoading(false);
    }
  }

  if (step === "otp") {
    return (
      <div className="card">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3">📧</div>
          <h1 className="text-2xl font-bold text-gray-800">{t("otp.title_login")}</h1>
          <p className="text-sm text-gray-500 mt-2">
            {t("otp.subtitle")}{" "}
            <span className="font-medium text-gray-700">{email}</span>
          </p>
        </div>

        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <label className="label">{t("otp.label")}</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              className="input text-center text-2xl font-bold tracking-[0.5em]"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder={t("otp.placeholder")}
              required
              autoFocus
              autoComplete="one-time-code"
            />
            <p className="text-xs text-gray-500 mt-1 text-center">{t("otp.expiry")}</p>
          </div>

          {otpSent && !error && (
            <p className="text-green-600 text-sm bg-green-50 p-3 rounded-lg text-center">
              {t("otp.sent_success")}
            </p>
          )}
          {error && <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>}

          <button type="submit" className="btn-primary w-full" disabled={loading || otp.length !== 6}>
            {loading ? t("otp.verifying_login") : t("otp.verify_login")}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            onClick={() => { setStep("credentials"); setOtp(""); setError(""); }}
            className="text-gray-500 hover:text-gray-700"
          >
            ← {t("otp.back")}
          </button>
          <button onClick={handleResend} disabled={loading} className="text-blue-600 hover:underline disabled:opacity-50">
            {t("otp.resend")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      {isExpired && (
        <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-800 text-sm rounded-lg px-4 py-3">
          {lang === "ar" ? "انتهت جلستك. يرجى تسجيل الدخول مجدداً." : "Your session has expired. Please sign in again."}
        </div>
      )}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t("login.title")}</h1>
        <button onClick={toggleLang} className="text-xs text-gray-400 hover:text-blue-600 border border-gray-200 rounded px-2 py-1">
          🌐 {t("nav.lang_toggle")}
        </button>
      </div>
      <form onSubmit={handleSendOtp} className="space-y-4">
        <div>
          <label className="label">{t("login.email")}</label>
          <input
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@domain.com"
            required
            autoComplete="email"
          />
        </div>
        {!passwordless && (
          <div>
            <label className="label">{t("login.password")}</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!passwordless}
              autoComplete="current-password"
            />
          </div>
        )}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => { setPasswordless((v) => !v); setPassword(""); setError(""); }}
            className="text-xs text-blue-600 hover:underline text-start"
          >
            {passwordless
              ? (lang === "ar" ? "← تسجيل الدخول بكلمة المرور" : "← Login with password instead")
              : (lang === "ar" ? "تسجيل الدخول بدون كلمة مرور (رمز التحقق فقط)" : "Login without password (OTP only)")}
          </button>
          {!passwordless && (
            <Link href="/forgot-password" className="text-xs text-gray-500 hover:text-blue-600">
              {lang === "ar" ? "نسيت كلمة المرور؟" : "Forgot password?"}
            </Link>
          )}
        </div>
        {retryCountdown !== null ? (
          <p className="text-amber-700 text-sm bg-amber-50 border border-amber-200 p-3 rounded-lg text-center">
            {lang === "ar"
              ? `⏳ الخادم يستيقظ، جاري إعادة المحاولة بعد ${retryCountdown} ثانية...`
              : `⏳ Server waking up, retrying in ${retryCountdown}s...`}
          </p>
        ) : error ? (
          <p className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">{error}</p>
        ) : null}
        <button type="submit" className="btn-primary w-full" disabled={loading || retryCountdown !== null}>
          {retryCountdown !== null
            ? (lang === "ar" ? `إعادة المحاولة... ${retryCountdown}` : `Retrying... ${retryCountdown}`)
            : loading ? t("login.sending") : t("login.send_otp")}
        </button>
      </form>
      <p className="text-center text-sm text-gray-500 mt-4">
        {t("login.no_account")}{" "}
        <Link href="/register" className="text-blue-600 font-medium hover:underline">
          {t("login.register_link")}
        </Link>
      </p>
    </div>
  );
}
