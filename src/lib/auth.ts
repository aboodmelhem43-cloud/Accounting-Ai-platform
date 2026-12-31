import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { jwtVerify } from "jose";
import { prisma } from "./prisma";
import "./env"; // validates required env vars at startup
import { verifyOtp } from "./otp";
import { isSuperAdmin } from "./admin";

interface ClientBusiness {
  id: string;
  name: string;
  country: string;
  currency: string;
  source?: "practice" | "bookkeeper";
}

function effectiveTrialEnd(trialEndsAt: Date | null, createdAt: Date): Date {
  const fromCreated = new Date(createdAt);
  fromCreated.setDate(fromCreated.getDate() + 14);
  if (!trialEndsAt) return fromCreated;
  return new Date(trialEndsAt) > fromCreated ? new Date(trialEndsAt) : fromCreated;
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "البريد الإلكتروني", type: "email" },
        password: { label: "كلمة المرور", type: "password" },
        otp: { label: "رمز التحقق", type: "text" },
        otpPurpose: { label: "OTP Purpose", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.otp) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
          include: {
            business: {
              select: {
                id: true, name: true, country: true, baseCurrency: true,
                onboardingCompleted: true, plan: true, trialEndsAt: true,
                createdAt: true,
                // مكتب المحاسبة — تحميل عملاء المكتب
                practiceClients: {
                  select: { id: true, name: true, country: true, baseCurrency: true },
                },
              },
            },
            bookkeeperAccesses: {
              where: { status: "ACTIVE" },
              include: {
                business: {
                  select: { id: true, name: true, country: true, baseCurrency: true },
                },
              },
            },
          },
        });

        if (!user) return null;

        // Super-admins are OTP-only — reject any attempt that includes a password
        if (isSuperAdmin(credentials.email) && credentials.password?.trim()) {
          return null;
        }
        // Regular users must pass the password check when one is supplied
        if (!isSuperAdmin(credentials.email) && credentials.password?.trim()) {
          const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
          if (!isValid) return null;
        }

        // Accept either a regular login OTP or the short-lived register-autologin token.
        // The auto-login token is a signed JWT wrapping the OTP — verify it and extract
        // the raw OTP rather than trusting the plaintext value from the client.
        let resolvedOtp = credentials.otp;
        const otpPurpose = (credentials.otpPurpose === "register-autologin") ? "register-autologin" : "login";
        if (otpPurpose === "register-autologin") {
          try {
            const secret = new TextEncoder().encode(process.env.NEXTAUTH_SECRET ?? "");
            const { payload } = await jwtVerify(credentials.otp, secret);
            const tokenEmail = (payload as { otp?: string; email?: string }).email ?? "";
            const tokenOtp = (payload as { otp?: string; email?: string }).otp ?? "";
            if (tokenEmail.toLowerCase() !== credentials.email.toLowerCase() || !tokenOtp) return null;
            resolvedOtp = tokenOtp;
          } catch {
            return null;
          }
        }
        const otpValid = await verifyOtp(credentials.email, resolvedOtp, otpPurpose);
        if (!otpValid) return null;

        const trialEnd = effectiveTrialEnd(
          user.business.trialEndsAt ?? null,
          user.business.createdAt,
        );

        // دمج عملاء المكتب + وصول المحاسب الفردي
        const practiceClients: ClientBusiness[] = user.business.practiceClients.map((c) => ({
          id: c.id,
          name: c.name,
          country: c.country,
          currency: c.baseCurrency,
          source: "practice" as const,
        }));
        const bookkeeperClients: ClientBusiness[] = user.bookkeeperAccesses.map((a) => ({
          id: a.business.id,
          name: a.business.name,
          country: a.business.country,
          currency: a.business.baseCurrency,
          source: "bookkeeper" as const,
        }));
        // Practice clients first, then individual bookkeeper access
        const seen = new Set<string>();
        const clientBusinesses: ClientBusiness[] = [];
        for (const c of [...practiceClients, ...bookkeeperClients]) {
          if (!seen.has(c.id)) { seen.add(c.id); clientBusinesses.push(c); }
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? user.email,
          businessId: user.businessId,
          primaryBusinessId: user.businessId,
          businessName: user.business.name,
          country: user.business.country,
          currency: user.business.baseCurrency,
          role: user.role,
          onboardingCompleted: user.business.onboardingCompleted,
          plan: user.business.plan,
          trialEndsAt: trialEnd.toISOString(),
          clientBusinesses,
          isPractice: practiceClients.length > 0,
        };
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 }, // 30-day cookie; per-role expiry enforced in jwt callback
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (trigger === "update" && session) {
        // Business switcher: bookkeeper switches to a client business
        if (session.activeBusinessId) {
          const targetId = session.activeBusinessId as string;
          const primaryId = (token.primaryBusinessId ?? token.businessId) as string;

          // Allow switching to own business or to an active client business
          // Always validate against live DB — JWT cache may be stale after revocation
          const isOwn = targetId === primaryId;
          let isClient = false;
          if (!isOwn) {
            const userId = token.sub as string;
            const [practiceClient, bookkeeperAccess] = await Promise.all([
              prisma.business.findFirst({
                where: { id: targetId, managedByBusinessId: primaryId },
                select: { id: true },
              }),
              prisma.bookkeeperAccess.findFirst({
                where: { userId, businessId: targetId, status: "ACTIVE" },
                select: { id: true },
              }),
            ]);
            isClient = !!(practiceClient || bookkeeperAccess);
          }

          if (isOwn || isClient) {
            const biz = await prisma.business.findUnique({
              where: { id: targetId },
              select: {
                name: true, country: true, baseCurrency: true,
                onboardingCompleted: true, plan: true, trialEndsAt: true, createdAt: true,
              },
            });
            if (biz) {
              let role = token.role as string;
              if (!isOwn) {
                role = "ACCOUNTANT";
              } else {
                const ownUser = await prisma.user.findUnique({
                  where: { id: token.sub as string },
                  select: { role: true },
                });
                if (ownUser) role = ownUser.role;
              }

              const trialEnd = effectiveTrialEnd(biz.trialEndsAt ?? null, biz.createdAt);
              token.businessId = targetId;
              token.businessName = biz.name;
              token.country = biz.country;
              token.currency = biz.baseCurrency;
              token.onboardingCompleted = biz.onboardingCompleted;
              token.plan = biz.plan;
              token.trialEndsAt = trialEnd.toISOString();
              token.role = role;
            }
          }
        } else {
          // Regular profile/session refresh
          const business = await prisma.business.findUnique({
            where: { id: token.businessId as string },
            select: { name: true, country: true, baseCurrency: true, onboardingCompleted: true, plan: true, trialEndsAt: true },
          });
          if (business) {
            token.businessName = business.name;
            token.country = business.country;
            token.currency = business.baseCurrency;
            token.onboardingCompleted = business.onboardingCompleted;
            token.plan = business.plan;
            token.trialEndsAt = business.trialEndsAt ? business.trialEndsAt.toISOString() : null;
          }
        }
      }
      if (user) {
        const u = user as unknown as {
          businessId: string; primaryBusinessId: string; businessName: string;
          country: string; currency: string; role: string; onboardingCompleted: boolean;
          plan: string; trialEndsAt: string | null; clientBusinesses: ClientBusiness[];
          isPractice: boolean;
        };
        token.businessId = u.businessId;
        token.primaryBusinessId = u.primaryBusinessId;
        token.businessName = u.businessName;
        token.country = u.country;
        token.currency = u.currency;
        token.role = u.role;
        token.onboardingCompleted = u.onboardingCompleted;
        token.plan = u.plan;
        token.trialEndsAt = u.trialEndsAt;
        token.clientBusinesses = u.clientBusinesses;
        token.isPractice = u.isPractice;
        // Record sign-in time for per-role session expiry enforcement
        token.tokenIssuedAt = Math.floor(Date.now() / 1000);
        // Embed passwordChangedAt so we can detect out-of-band password changes
        const freshUser = await prisma.user.findUnique({
          where: { id: user.id as string },
          select: { passwordChangedAt: true },
        });
        token.passwordChangedAt = freshUser?.passwordChangedAt?.toISOString() ?? null;
      } else if (token.sub) {
        // Non-admin users: enforce 1-hour session limit
        if (!isSuperAdmin(token.email as string)) {
          const issuedAt = (token.tokenIssuedAt ?? 0) as number;
          if (Math.floor(Date.now() / 1000) - issuedAt > 3600) {
            return null as never; // session expired — force re-login
          }
        }
        // On every token refresh, compare passwordChangedAt against DB — force re-auth if changed.
        // Race against a 6-second timeout: Neon cold-starts can take 15-30s and Vercel's
        // 10-second function limit would kill the lambda before the catch fires without this.
        try {
          const liveUser = await Promise.race([
            prisma.user.findUnique({
              where: { id: token.sub },
              select: { passwordChangedAt: true },
            }),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("db-timeout")), 6000)
            ),
          ]);
          const liveTs = liveUser?.passwordChangedAt?.toISOString() ?? null;
          if (liveTs !== (token.passwordChangedAt ?? null)) {
            return null as never; // invalidates the session
          }
        } catch {
          // DB unavailable or cold-start timeout — keep the existing session
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.sub as string;
        session.user.businessId = token.businessId as string;
        session.user.primaryBusinessId = token.primaryBusinessId as string;
        session.user.businessName = token.businessName as string;
        session.user.country = token.country as string;
        session.user.currency = token.currency as string;
        session.user.role = token.role as string;
        session.user.onboardingCompleted = token.onboardingCompleted as boolean;
        session.user.plan = token.plan as string;
        session.user.trialEndsAt = token.trialEndsAt as string | null;
        session.user.clientBusinesses = (token.clientBusinesses ?? []) as ClientBusiness[];
        session.user.isPractice = (token.isPractice ?? false) as boolean;
        session.user.isAdmin = isSuperAdmin(session.user.email);
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      businessId: string;
      primaryBusinessId: string;
      businessName: string;
      country: string;
      currency: string;
      role: string;
      onboardingCompleted: boolean;
      plan: string;
      trialEndsAt: string | null;
      clientBusinesses: ClientBusiness[];
      isPractice: boolean;
      isAdmin: boolean;
    };
  }
}
