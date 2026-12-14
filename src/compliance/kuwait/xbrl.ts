// Kuwait XBRL Compliance — Phase 2 Blueprint
//
// هذا الملف يُحدّد الواجهة البرمجية المطلوبة لتنفيذ امتثال XBRL الكويتي.
// لا يحتوي على تنفيذ فعلي — يُنفَّذ في المرحلة الثانية (Phase 2).
//
// المراجع:
//   - Ifsah 2 (CMA): https://ifsah2.cma.gov.kw
//   - Qayd (MoCI): وزارة التجارة والصناعة
//   - IFRS Taxonomy: https://www.ifrs.org/issued-standards/ifrs-taxonomy/
//   - CMA منشور رقم 9/2026 (توجيهات IFRS 18)

// ─────────────────────────────────────────────────────────────────────────────
// 1. أنواع البيانات الأساسية
// ─────────────────────────────────────────────────────────────────────────────

/** نظام XBRL المستهدف للإيداع */
export type XbrlSystem = "IFSAH2" | "QAYD";

/** نوع الكيان المُبلِّغ */
export type ReportingEntityType =
  | "LISTED_COMPANY"      // شركة مدرجة في بورصة الكويت → Ifsah 2 + Qayd
  | "LICENSED_PERSON"     // وسيط / مدير صندوق / مراجع → Ifsah 2
  | "INVESTMENT_FUND"     // صندوق استثمار → Ifsah 2
  | "REGISTERED_ENTITY";  // كيان قانوني مسجل → Qayd فقط (من 2027)

/** فترة التقرير */
export interface ReportingPeriod {
  startDate: Date;
  endDate: Date;
  periodType: "ANNUAL" | "SEMI_ANNUAL" | "QUARTERLY";
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. تعيين تصنيف IFRS (Taxonomy Mapping)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * عنصر XBRL واحد من تصنيف IFRS
 * التصنيف يحتوي على 900+ عنصر — هذا نموذج مبسّط للعناصر الأساسية
 */
export interface XbrlElement {
  /** معرّف العنصر في تصنيف IFRS مثل: ifrs-full:Revenue */
  elementId: string;
  /** وصف العنصر بالإنجليزي */
  labelEn: string;
  /** وصف العنصر بالعربي */
  labelAr: string;
  /** نوع البيانات: monetary / string / date / integer */
  dataType: "monetary" | "string" | "date" | "integer" | "decimal";
  /** هل هو مدين (+) أو دائن (-) بطبيعته */
  balanceType: "debit" | "credit" | null;
  /** القائمة المالية التي ينتمي إليها */
  statement: "BALANCE_SHEET" | "INCOME_STATEMENT" | "CASH_FLOW" | "EQUITY" | "NOTES";
}

/**
 * تعيين حساب في دليل الحسابات إلى عنصر XBRL
 * يُخزَّن في قاعدة البيانات لكل منشأة
 */
export interface AccountXbrlMapping {
  accountId: string;       // معرّف الحساب في الدفتر الكبير
  accountCode: string;     // رمز الحساب
  xbrlElementId: string;   // معرّف العنصر في تصنيف IFRS
  dimensionValues?: Record<string, string>; // أبعاد XBRL إن وجدت
}

/**
 * TODO (Phase 2): تنفيذ هذه الدالة
 * تُولّد تعيينًا تلقائيًا مقترحًا بمساعدة الذكاء الاصطناعي،
 * يراجعه المحاسب قبل الاعتماد.
 */
export async function suggestTaxonomyMapping(
  _accountCode: string,
  _accountName: string,
  _accountType: string,
): Promise<XbrlElement[]> {
  throw new Error("Not implemented — Phase 2");
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. مولّد iXBRL
// ─────────────────────────────────────────────────────────────────────────────

export interface IxbrlGeneratorInput {
  businessId: string;
  period: ReportingPeriod;
  system: XbrlSystem;
  entityType: ReportingEntityType;
  /** تصنيف IFRS المستخدم — افتراضي: IFRS 2023 مع توجيهات IFRS 18 */
  taxonomyVersion?: string;
}

export interface IxbrlGeneratorOutput {
  /** ملف iXBRL كامل (HTML + XBRL مضمن) */
  iXbrlHtml: string;
  /** ملف XBRL منفصل (instance document) */
  xbrlXml: string;
  /** تقرير التحقق */
  validationReport: XbrlValidationReport;
}

export interface XbrlValidationReport {
  isValid: boolean;
  errors: Array<{ elementId: string; message: string; severity: "ERROR" | "WARNING" }>;
  generatedAt: Date;
  taxonomyVersion: string;
}

/**
 * TODO (Phase 2): تنفيذ هذه الدالة
 * تُولّد ملف iXBRL من بيانات الدفتر الكبير والتعيينات المحفوظة
 */
export async function generateIxbrl(
  _input: IxbrlGeneratorInput,
): Promise<IxbrlGeneratorOutput> {
  throw new Error("Not implemented — Phase 2");
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. تكامل بوابة Ifsah 2 (هيئة أسواق المال)
// ─────────────────────────────────────────────────────────────────────────────

export interface Ifsah2SubmissionRequest {
  iXbrlContent: string;
  reportingEntityCRN: string;    // رقم السجل التجاري
  disclosureType: string;        // نوع الإفصاح
  period: ReportingPeriod;
}

export interface Ifsah2SubmissionResponse {
  submissionId: string;
  status: "ACCEPTED" | "REJECTED" | "PENDING";
  referenceNumber?: string;
  rejectionReasons?: string[];
  submittedAt: Date;
}

/**
 * TODO (Phase 2): تنفيذ هذه الدالة
 * ترسل ملف iXBRL إلى بوابة Ifsah 2 (CMA)
 * تتطلب: بيانات اعتماد API من CMA + شهادة رقمية
 */
export async function submitToIfsah2(
  _request: Ifsah2SubmissionRequest,
): Promise<Ifsah2SubmissionResponse> {
  throw new Error("Not implemented — Phase 2");
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. تكامل بوابة Qayd (وزارة التجارة والصناعة)
// ─────────────────────────────────────────────────────────────────────────────

export interface QaydSubmissionRequest {
  iXbrlContent: string;
  commercialRegistrationNo: string;
  fiscalYear: number;
}

export interface QaydSubmissionResponse {
  submissionId: string;
  status: "ACCEPTED" | "REJECTED" | "PENDING";
  acknowledgementNumber?: string;
  rejectionReasons?: string[];
  submittedAt: Date;
}

/**
 * TODO (Phase 2): تنفيذ هذه الدالة
 * ترسل البيانات المالية إلى بوابة Qayd (وزارة التجارة)
 * الإلزام: 1 يناير 2027 لجميع الكيانات القانونية في الكويت
 */
export async function submitToQayd(
  _request: QaydSubmissionRequest,
): Promise<QaydSubmissionResponse> {
  throw new Error("Not implemented — Phase 2");
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. جدول زمني التنفيذ (للمرجعية)
// ─────────────────────────────────────────────────────────────────────────────
//
// Q1 2027:
//   [ ] تصميم شاشة تعيين حسابات XBRL (account → IFRS element)
//   [ ] بناء محرك التعيين بمساعدة Claude AI (suggestTaxonomyMapping)
//   [ ] مولّد iXBRL الأساسي (generateIxbrl)
//   [ ] واجهة مراجعة iXBRL (عرض قابل للقراءة + تحقق)
//
// Q2 2027:
//   [ ] تكامل Qayd (وزارة التجارة) — الأولوية: كل الكيانات ملزمة
//   [ ] تكامل Ifsah 2 (CMA) — للشركات المدرجة
//   [ ] اختبار + حصول على شهادة من الجهات المختصة
//
// Q3 2027:
//   [ ] إطلاق خطة اشتراك Kuwait XBRL (سعر مختلف عن الباقات الأساسية)
//   [ ] دعم IFRS 18 (بدلًا من IAS 1 في تقرير الدخل)
