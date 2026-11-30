"use client";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[global] unhandled error:", error.digest ?? error.message);
  }, [error]);

  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", background: "#0f172a", color: "#f8fafc" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", textAlign: "center", padding: "2rem", gap: "1rem" }}>
          <div style={{ fontSize: "3rem" }}>⚠️</div>
          <h1 style={{ fontSize: "1.25rem", fontWeight: "bold", margin: 0 }}>حدث خطأ غير متوقع</h1>
          <p style={{ color: "#94a3b8", fontSize: "0.875rem", maxWidth: "24rem", margin: 0 }}>
            Something went wrong. Try refreshing or contact support if the issue persists.
          </p>
          {error.digest && (
            <p style={{ color: "#64748b", fontSize: "0.75rem", fontFamily: "monospace", background: "#1e293b", border: "1px solid #334155", borderRadius: "0.5rem", padding: "0.5rem 0.75rem" }}>
              Error ID: {error.digest}
            </p>
          )}
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
            <button
              onClick={reset}
              style={{ padding: "0.5rem 1.25rem", background: "#2563eb", color: "#fff", border: "none", borderRadius: "0.5rem", cursor: "pointer", fontSize: "0.875rem", fontWeight: "600" }}
            >
              Try again
            </button>
            <a
              href="/"
              style={{ padding: "0.5rem 1.25rem", background: "#1e293b", color: "#cbd5e1", border: "1px solid #334155", borderRadius: "0.5rem", textDecoration: "none", fontSize: "0.875rem" }}
            >
              Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
