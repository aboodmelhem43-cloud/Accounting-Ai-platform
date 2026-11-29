"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useLang } from "./LanguageProvider";
import type { SvgIcon } from "./icons";
import {
  IcoDashboard, IcoSparkles, IcoBuilding, IcoFileText, IcoUpload, IcoFilePlus,
  IcoShoppingCart, IcoStore, IcoPlug, IcoZap, IcoUsers, IcoBookOpen, IcoRepeat,
  IcoScale, IcoLock, IcoLayoutList, IcoCreditCard, IcoCheckCircle, IcoPackage,
  IcoBarChart, IcoPercent, IcoArrowLeftRight, IcoFolderOpen, IcoDownload,
  IcoClipboardList, IcoSettings, IcoGem, IcoCpu, IcoShield, IcoGlobe, IcoLogOut,
  IcoUserPlus, IcoBriefcase, IcoLayers, IcoTarget,
} from "./icons";

interface SidebarProps {
  businessName: string;
  country: string;
  currency: string;
  isAdmin?: boolean;
}

interface NavChild {
  href: string;
  label: string;
  icon: SvgIcon;
}

interface NavItem {
  href: string;
  label: string;
  icon: SvgIcon;
  children?: NavChild[];
}

interface NavSection {
  label?: string;
  items: NavItem[];
}

export default function Sidebar({ businessName, country, currency, isAdmin }: SidebarProps) {
  const pathname = usePathname();
  const { t, lang, toggleLang } = useLang();
  const isAr = lang === "ar";
  const { data: session, update } = useSession();
  const [switchingId, setSwitchingId] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const showAdmin = isAdmin;

  const clientBusinesses = session?.user?.clientBusinesses ?? [];
  const primaryBusinessId = session?.user?.primaryBusinessId ?? session?.user?.businessId;
  const activeBusinessId = session?.user?.businessId;
  const isViewingClientBiz = activeBusinessId !== primaryBusinessId;
  const isPractice = session?.user?.isPractice ?? clientBusinesses.some((b) => b.source === "practice");

  const displayName = session?.user?.businessName ?? businessName;
  const displayCountry = session?.user?.country ?? country;
  const displayCurrency = session?.user?.currency ?? currency;

  async function switchBusiness(targetId: string) {
    setSwitchingId(targetId);
    try {
      await update({ activeBusinessId: targetId });
    } finally {
      setSwitchingId(null);
      setSwitcherOpen(false);
    }
  }

  function toggleExpand(href: string) {
    setExpanded((prev) => ({ ...prev, [href]: !prev[href] }));
  }

  const sections: NavSection[] = [
    {
      items: [
        { href: "/dashboard", label: t("nav.dashboard"), icon: IcoDashboard },
        { href: "/chat", label: isAr ? "المساعد الذكي" : "AI Assistant", icon: IcoSparkles },
        { href: "/hq", label: isAr ? "مقر الوكلاء" : "AI HQ", icon: IcoBuilding },
      ],
    },
    {
      label: isAr ? "العمليات" : "Operations",
      items: [
        {
          href: "/invoices",
          label: t("nav.invoices"),
          icon: IcoFileText,
          children: [
            { href: "/invoices/upload", label: t("nav.upload"), icon: IcoUpload },
            { href: "/invoices/create", label: isAr ? "فاتورة مبيعات" : "Sales Invoice", icon: IcoFilePlus },
            { href: "/invoices/create-purchase", label: isAr ? "فاتورة شراء" : "Purchase Invoice", icon: IcoShoppingCart },
          ],
        },
        {
          href: "/sales-sync",
          label: isAr ? "مزامنة المبيعات" : "Sales Sync",
          icon: IcoStore,
          children: [
            { href: "/settings/integrations", label: isAr ? "ربط المتاجر" : "Integrations", icon: IcoPlug },
          ],
        },
        { href: "/expenses", label: isAr ? "مصروف سريع" : "Quick Expense", icon: IcoZap },
        { href: "/contacts", label: isAr ? "العملاء والموردون" : "Contacts", icon: IcoUsers },
      ],
    },
    {
      label: isAr ? "المحاسبة" : "Accounting",
      items: [
        {
          href: "/journal",
          label: t("nav.journal"),
          icon: IcoBookOpen,
          children: [
            { href: "/recurring", label: isAr ? "القيود المتكررة" : "Recurring Entries", icon: IcoRepeat },
            { href: "/opening-balances", label: isAr ? "الأرصدة الافتتاحية" : "Opening Balances", icon: IcoScale },
            { href: "/periods", label: isAr ? "الفترات المحاسبية" : "Accounting Periods", icon: IcoLock },
          ],
        },
        { href: "/accounts", label: isAr ? "دليل الحسابات" : "Chart of Accounts", icon: IcoLayoutList },
        { href: "/cost-centers", label: isAr ? "مراكز التكلفة" : "Cost Centers", icon: IcoLayers },
        { href: "/cost-jobs", label: isAr ? "وظائف التكلفة" : "Cost Jobs", icon: IcoTarget },
        {
          href: "/bank-accounts",
          label: isAr ? "الحسابات البنكية" : "Bank Accounts",
          icon: IcoCreditCard,
          children: [
            { href: "/bank-reconciliation", label: isAr ? "تسوية بنكية" : "Reconciliation", icon: IcoCheckCircle },
          ],
        },
        { href: "/fixed-assets", label: isAr ? "الأصول الثابتة" : "Fixed Assets", icon: IcoPackage },
      ],
    },
    {
      label: isAr ? "التقارير" : "Reports",
      items: [
        {
          href: "/reports",
          label: isAr ? "التقارير المالية" : "Financial Reports",
          icon: IcoBarChart,
          children: [
            { href: "/vat-return", label: isAr ? "إقرار ضريبة القيمة المضافة" : "VAT Return", icon: IcoPercent },
          ],
        },
      ],
    },
    {
      label: isAr ? "أدوات" : "Tools",
      items: [
        { href: "/currency", label: isAr ? "محوّل العملات" : "Currency", icon: IcoArrowLeftRight },
        { href: "/documents", label: isAr ? "المستندات" : "Documents", icon: IcoFolderOpen },
        { href: "/import", label: isAr ? "استيراد البيانات" : "Data Import", icon: IcoDownload },
        { href: "/audit-log", label: isAr ? "سجل المراجعة" : "Audit Trail", icon: IcoClipboardList },
      ],
    },
    {
      label: isAr ? "الحساب" : "Account",
      items: [
        {
          href: "/settings",
          label: isAr ? "الإعدادات" : "Settings",
          icon: IcoSettings,
          children: (() => {
            if (isViewingClientBiz) return undefined;
            const sub: NavChild[] = [];
            if (session?.user?.plan === "PRO" || session?.user?.plan === "BUSINESS") {
              sub.push({ href: "/settings/team", label: isAr ? "الفريق" : "Team", icon: IcoUserPlus });
            }
            if (isPractice) {
              sub.push({ href: "/settings/clients", label: isAr ? "عملاء المكتب" : "Clients", icon: IcoBriefcase });
            }
            return sub.length > 0 ? sub : undefined;
          })(),
        },
        ...(!isViewingClientBiz ? [{ href: "/pricing", label: isAr ? "الخطط والأسعار" : "Pricing", icon: IcoGem }] : []),
        ...(showAdmin && !isViewingClientBiz ? [
          { href: "/agents", label: isAr ? "الفريق التنفيذي" : "AI Executive", icon: IcoCpu },
          { href: "/admin", label: isAr ? "لوحة الإدارة" : "Admin", icon: IcoShield },
        ] : []),
      ],
    },
  ];

  function isItemActive(item: NavItem) {
    if (pathname === item.href) return true;
    if (item.children) return item.children.some((c) => pathname === c.href || pathname.startsWith(c.href + "/"));
    return pathname.startsWith(item.href + "/");
  }

  function isOpen(item: NavItem) {
    return isItemActive(item) || !!expanded[item.href];
  }

  return (
    <aside className="hidden md:flex w-60 bg-[#0f172a] border-e border-slate-700/40 flex-col h-screen sticky top-0">
      {/* Header */}
      <div className="px-4 py-4 border-b border-slate-700/40">
        <Link href="/" className="text-lg font-bold text-blue-400 hover:text-blue-300 transition-colors block">
          {t("app.name")}
        </Link>

        {clientBusinesses.length > 0 ? (
          <div className="mt-2 relative">
            <button
              onClick={() => setSwitcherOpen((o) => !o)}
              className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 transition-colors"
            >
              <div className="min-w-0 flex-1 text-start">
                <div className="text-xs font-semibold text-slate-200 truncate">{displayName}</div>
                <div className="text-xs text-slate-400">{displayCountry} · {displayCurrency}</div>
              </div>
              <span className="text-slate-500 flex-shrink-0 text-xs">{switcherOpen ? "▲" : "▼"}</span>
            </button>

            {switcherOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-xl shadow-xl z-50 overflow-hidden">
                <button
                  onClick={() => switchBusiness(primaryBusinessId!)}
                  disabled={switchingId === primaryBusinessId}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-start hover:bg-slate-700 transition-colors ${activeBusinessId === primaryBusinessId ? "bg-slate-700" : ""}`}
                >
                  <IcoBuilding size={14} className="text-slate-400" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-200 truncate">
                      {isAr ? "منشأتي" : "My Business"}
                    </div>
                  </div>
                  {activeBusinessId === primaryBusinessId && <span className="text-blue-400 text-xs">✓</span>}
                </button>
                {clientBusinesses.length > 0 && (
                  <div className="border-t border-slate-700">
                    <div className="px-3 py-1 text-xs font-medium text-slate-500 uppercase tracking-wide">
                      {isAr ? "عملاء" : "Clients"}
                    </div>
                    {clientBusinesses.map((biz) => (
                      <button
                        key={biz.id}
                        onClick={() => switchBusiness(biz.id)}
                        disabled={switchingId === biz.id}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-start hover:bg-slate-700 transition-colors ${activeBusinessId === biz.id ? "bg-slate-700" : ""}`}
                      >
                        <IcoBuilding size={13} className="text-slate-400 flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-medium text-slate-200 truncate">{biz.name}</div>
                          <div className="text-xs text-slate-400">{biz.country} · {biz.currency}</div>
                        </div>
                        {activeBusinessId === biz.id && <span className="text-blue-400 text-xs">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-1.5">
            <div className="text-xs font-medium text-slate-200 truncate">{displayName}</div>
            <div className="text-xs text-slate-400">{displayCountry} · {displayCurrency}</div>
          </div>
        )}

        {isViewingClientBiz && (
          <div className="mt-2 flex items-center justify-between bg-purple-900/20 border border-purple-700/40 rounded-lg px-2 py-1">
            <span className="text-xs text-purple-300 font-medium">
              {isAr ? "وضع العميل" : "Client mode"}
            </span>
            <button
              onClick={() => switchBusiness(primaryBusinessId!)}
              className="text-xs text-purple-400 hover:text-purple-200 font-medium"
            >
              {isAr ? "رجوع" : "Back"}
            </button>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3">
        {sections.map((section, si) => (
          <div key={si} className={si > 0 ? "mt-2" : ""}>
            {section.label && (
              <div className="px-4 pt-1 pb-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {section.label}
                </span>
              </div>
            )}
            <div className="px-2 space-y-0.5">
              {section.items.map((item) => {
                const active = isItemActive(item);
                const open = isOpen(item);
                const hasChildren = item.children && item.children.length > 0;
                const NavIcon = item.icon;

                return (
                  <div key={item.href}>
                    <div className="flex items-center">
                      <Link
                        href={item.href}
                        className={`flex-1 flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm transition-colors ${
                          active
                            ? "bg-blue-600/15 text-blue-400 font-semibold"
                            : "text-slate-100 font-semibold hover:bg-slate-800/60 hover:text-white"
                        }`}
                      >
                        <NavIcon
                          size={18}
                          strokeWidth={1.75}
                          className={active ? "text-blue-400" : "text-slate-300"}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                      {hasChildren && (
                        <button
                          onClick={() => toggleExpand(item.href)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-slate-800 transition-colors flex-shrink-0"
                          aria-label="toggle submenu"
                        >
                          <svg className={`w-3 h-3 transition-transform ${open ? "rotate-90" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      )}
                    </div>

                    {hasChildren && open && (
                      <div className={`mt-0.5 mb-0.5 ${isAr ? "mr-3 border-r-2" : "ml-3 border-l-2"} border-slate-700 space-y-0.5 py-0.5`}>
                        {item.children!.map((child) => {
                          const childActive = pathname === child.href || pathname.startsWith(child.href + "/");
                          const ChildIcon = child.icon;
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={`flex items-center gap-2 ${isAr ? "pr-3" : "pl-3"} py-1.5 rounded-lg text-xs transition-colors ${
                                childActive
                                  ? "bg-blue-600/15 text-blue-400 font-semibold"
                                  : "text-slate-300 font-medium hover:bg-slate-800/60 hover:text-white"
                              }`}
                            >
                              <ChildIcon
                                size={15}
                                strokeWidth={1.75}
                                className={childActive ? "text-blue-400" : "text-slate-300"}
                              />
                              <span className="truncate">{child.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            {si < sections.length - 1 && (
              <div className="mx-4 mt-3 border-t border-slate-700/40" />
            )}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-2 py-2 border-t border-slate-700/40 space-y-0.5">
        <button
          onClick={toggleLang}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-semibold text-slate-100 hover:bg-slate-800/60 hover:text-blue-400 transition-colors"
        >
          <IcoGlobe size={18} strokeWidth={1.75} className="text-slate-300" />
          {t("nav.lang_toggle")}
        </button>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-semibold text-slate-100 hover:bg-red-900/20 hover:text-red-400 transition-colors"
        >
          <IcoLogOut size={18} strokeWidth={1.75} className="text-slate-300" />
          {t("nav.signout")}
        </button>
      </div>
    </aside>
  );
}
