export interface BlogPost {
  slug: string;
  date: string;
  readMinutes: number;
  category: { ar: string; en: string };
  title: { ar: string; en: string };
  excerpt: { ar: string; en: string };
  content: { ar: string; en: string };
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "افضل-برنامج-محاسبة-للمشاريع-الصغيرة",
    date: "2025-10-01",
    readMinutes: 6,
    category: { ar: "محاسبة", en: "Accounting" },
    title: {
      ar: "أفضل برنامج محاسبة للمشاريع الصغيرة في 2025",
      en: "Best Accounting Software for Small Businesses in 2025",
    },
    excerpt: {
      ar: "يبحث كثير من أصحاب المشاريع الصغيرة عن برنامج محاسبة يوفر عليهم الوقت والجهد دون الحاجة إلى خبرة محاسبية متعمقة. في هذا المقال نستعرض أهم المعايير التي يجب أن تتوفر في نظام المحاسبة المناسب لعملك. كما نقدم لك مقارنة عملية تساعدك على اتخاذ القرار الصحيح.",
      en: "Many small business owners search for accounting software that saves time and effort without requiring deep accounting expertise. In this article we review the key criteria for choosing the right accounting system for your business, along with a practical comparison to help you decide.",
    },
    content: {
      ar: `<h2>لماذا تحتاج مشروعك الصغير إلى برنامج محاسبة؟</h2>
<p>سواء كنت تدير مطعمًا صغيرًا في الرياض، أو محلًا تجاريًا في القاهرة، أو مكتب خدمات في عمّان، فإن تتبع الإيرادات والمصروفات يدويًا يكلفك ساعات ثمينة كل أسبوع. برنامج المحاسبة الجيد لا يحلّ محل المحاسب فحسب، بل يمنحك صورة واضحة عن وضع نشاطك المالي في أي لحظة.</p>

<h2>المعايير الأساسية لاختيار نظام محاسبة للشركات الصغيرة</h2>
<ul>
  <li><strong>السهولة في الاستخدام:</strong> لا ينبغي أن تحتاج إلى دورة تدريبية طويلة لتبدأ. الواجهة البسيطة تعني وقتًا أقل في التعلم ووقتًا أكثر في العمل.</li>
  <li><strong>المحاسبة السحابية:</strong> الوصول إلى بياناتك من أي مكان وعلى أي جهاز يُعدّ ضرورة لا رفاهية في عام 2025. احرص على اختيار نظام محاسبة سحابي يتيح لك ذلك.</li>
  <li><strong>الامتثال الضريبي المحلي:</strong> في السعودية تحتاج إلى دعم فاتورة ZATCA، وفي مصر إلى منظومة الفاتورة الإلكترونية. تأكد أن البرنامج يتوافق مع متطلبات بلدك.</li>
  <li><strong>التكامل مع أدوات أخرى:</strong> الربط مع بوابات الدفع والمتجر الإلكتروني يوفر عليك إدخال البيانات مرتين.</li>
  <li><strong>التسعير المناسب:</strong> كثير من الحلول الدولية مكلفة وغير مُعرَّبة. ابحث عن برنامج محاسبة للشركات الصغيرة يناسب ميزانيتك ولغتك.</li>
</ul>

<h2>مقارنة بين الخيارات المتاحة في السوق العربي</h2>
<p>تنقسم الخيارات المتاحة بين برامج محلية عربية وأخرى دولية معرَّبة جزئيًا. البرامج الدولية كـ QuickBooks وZoho Books توفر ميزات واسعة لكنها لا تدعم دائمًا متطلبات الفاتورة الإلكترونية المحلية. في المقابل، الحلول العربية المتخصصة كـ <strong>محاسب Ai</strong> تُبنى من الأساس لتلبية احتياجات السوق العربي، مع دعم كامل للغة العربية والتقويم الهجري وأنظمة الضرائب المحلية.</p>

<h3>ما يميز محاسب Ai عن غيره</h3>
<p>يعتمد <strong>محاسب Ai</strong> على نظام القيد المزدوج لضمان دقة البيانات، مع واجهة مبسطة لا تتطلب خلفية محاسبية. يمكنك إصدار الفواتير، تتبع المصروفات، وعرض التقارير المالية في دقائق. الذكاء الاصطناعي المدمج يقرأ صور الفواتير ويقترح التصنيف المحاسبي تلقائيًا، مما يختصر وقتًا كبيرًا في الإدخال اليدوي.</p>

<h2>نصائح عملية قبل الاختيار</h2>
<ul>
  <li>جرّب النسخة التجريبية المجانية قبل الاشتراك، وتحقق من سهولة الاستخدام الفعلي.</li>
  <li>اسأل عن دعم العملاء: هل يوجد دعم باللغة العربية؟ وما أوقات التواصل؟</li>
  <li>تحقق من سياسة النسخ الاحتياطي وأمان البيانات — بياناتك المالية لا تُعوَّض.</li>
  <li>ابدأ بالأساسيات: فواتير، مصروفات، تقارير. لا تدفع مقابل ميزات لن تستخدمها.</li>
</ul>

<h2>الخلاصة</h2>
<p>اختيار برنامج المحاسبة المناسب قرار استراتيجي يؤثر على كفاءة عملك اليومي وامتثالك القانوني. قيّم احتياجاتك أولًا، ثم اختر نظام محاسبة سحابيًا يدعم لغتك وسوقك المحلي. إذا كنت في السعودية أو مصر أو الإمارات أو الأردن، فإن <strong>محاسب Ai</strong> مُصمَّم خصيصًا لك — ابدأ تجربتك المجانية اليوم واكتشف كيف تتحول المحاسبة من عبء إلى أداة نمو.</p>`,

      en: `<h2>Why Does Your Small Business Need Accounting Software?</h2>
<p>Whether you run a small restaurant in Riyadh, a retail shop in Cairo, or a service office in Amman, tracking income and expenses manually costs you precious hours every week. Good accounting software doesn't just replace the accountant — it gives you a clear picture of your financial position at any moment.</p>

<h2>Key Criteria for Choosing an Accounting System for Small Businesses</h2>
<ul>
  <li><strong>Ease of use:</strong> You shouldn't need a long training course to get started. A simple interface means less time learning and more time working.</li>
  <li><strong>Cloud accounting:</strong> Accessing your data from anywhere, on any device, is a necessity — not a luxury — in 2025. Make sure you choose a cloud-based accounting system that enables this.</li>
  <li><strong>Local tax compliance:</strong> In Saudi Arabia you need ZATCA e-invoice support; in Egypt you need the national e-invoice system. Verify that the software meets your country's requirements.</li>
  <li><strong>Integration with other tools:</strong> Connecting with payment gateways and e-commerce stores saves you from entering data twice.</li>
  <li><strong>Appropriate pricing:</strong> Many international solutions are expensive and only partially Arabized. Look for accounting software for small businesses that fits your budget and language.</li>
</ul>

<h2>Comparing Available Options in the Arab Market</h2>
<p>Options range from local Arabic software to partially Arabized international platforms. International tools like QuickBooks and Zoho Books offer broad features but don't always support local e-invoice requirements. Purpose-built Arabic solutions like <strong>MohasabAi</strong> are designed from the ground up for the Arab market, with full Arabic-language support, Hijri calendar compatibility, and local tax compliance.</p>

<h3>What Sets MohasabAi Apart</h3>
<p><strong>MohasabAi</strong> is built on a double-entry ledger for data accuracy, wrapped in a simplified interface that requires no accounting background. You can issue invoices, track expenses, and view financial reports in minutes. The built-in AI reads invoice images and suggests accounting classifications automatically, saving significant manual entry time.</p>

<h2>Practical Tips Before You Choose</h2>
<ul>
  <li>Try the free trial before subscribing — verify the actual ease of use for yourself.</li>
  <li>Ask about customer support: Is Arabic support available, and during what hours?</li>
  <li>Check the backup policy and data security — your financial data is irreplaceable.</li>
  <li>Start with the basics: invoices, expenses, reports. Don't pay for features you won't use.</li>
</ul>

<h2>Conclusion</h2>
<p>Choosing the right accounting software is a strategic decision that affects your daily efficiency and legal compliance. Assess your needs first, then choose a cloud accounting system that supports your language and local market. If you're in Saudi Arabia, Egypt, the UAE, or Jordan, <strong>MohasabAi</strong> is built specifically for you — start your free trial today and discover how accounting transforms from a burden into a growth tool.</p>`,
    },
  },

  {
    slug: "ما-هي-فاتورة-zatca-وكيف-تلتزم-بها",
    date: "2025-11-15",
    readMinutes: 7,
    category: { ar: "ضرائب", en: "Tax & Compliance" },
    title: {
      ar: "ما هي فاتورة ZATCA وكيف تلتزم بها؟ دليل شامل 2025",
      en: "What is ZATCA E-Invoice and How to Comply? Complete Guide 2025",
    },
    excerpt: {
      ar: "فرضت هيئة الزكاة والضريبة والجمارك السعودية (ZATCA) نظام الفوترة الإلكترونية على جميع المنشآت المسجلة في ضريبة القيمة المضافة. إذا كنت تعمل في السعودية ولا تزال تصدر فواتير ورقية، فأنت في خطر مخالفات قد تكون مكلفة. هذا الدليل الشامل يوضح لك كل ما تحتاج معرفته للامتثال بسهولة.",
      en: "Saudi Arabia's Zakat, Tax and Customs Authority (ZATCA) has mandated electronic invoicing for all VAT-registered businesses. If you still issue paper invoices in Saudi Arabia, you risk costly penalties. This complete guide explains everything you need to know to comply with ease.",
    },
    content: {
      ar: `<h2>ما هي فاتورة ZATCA؟</h2>
<p>فاتورة ZATCA هي الفاتورة الإلكترونية التي تشترطها هيئة الزكاة والضريبة والجمارك في المملكة العربية السعودية. تختلف عن الفاتورة الورقية أو ملف PDF العادي في أنها تُنشأ بصيغة XML مهيكلة ومُوقَّعة رقميًا، وتُرسَل إلى منصة "فاتورة" التابعة لـ ZATCA للتحقق منها أو الإخطار بها. الهدف الرئيسي من النظام هو رقمنة الاقتصاد، وتعزيز الامتثال الضريبي، وتقليص التهرب من ضريبة القيمة المضافة.</p>

<h2>مراحل تطبيق نظام الفوترة الإلكترونية في السعودية</h2>
<ul>
  <li><strong>المرحلة الأولى (التوليد):</strong> بدأت في ديسمبر 2021، وأصبح إلزاميًا على جميع المنشآت المسجلة في ضريبة القيمة المضافة إصدار فواتيرها إلكترونيًا بدلًا من الورق.</li>
  <li><strong>المرحلة الثانية (الربط والتكامل):</strong> بدأت تدريجيًا من يناير 2023، وتشترط ربط نظام الفوترة مباشرةً بمنصة ZATCA لإرسال الفواتير للتحقق (Clearance) أو الإخطار (Reporting) في الوقت الفعلي.</li>
</ul>

<h2>الفرق بين فاتورة الضريبية وفاتورة ضريبة مبسطة</h2>
<p>يميز نظام e-invoice Saudi Arabia بين نوعين رئيسيين: الفاتورة الضريبية (B2B) التي تصدر في المعاملات بين الشركات وتستلزم خضوع المشتري للضريبة، والفاتورة المبسطة (B2C) التي تُصدَر للأفراد وعادةً ما يحتوي عليها رمز QR. كل نوع له متطلبات حقول مختلفة يجب استيفاؤها لضمان القبول.</p>

<h2>العناصر الإلزامية في فاتورة ZATCA</h2>
<ul>
  <li>الرقم الضريبي للبائع والمشتري (للفواتير الضريبية)</li>
  <li>تاريخ ووقت الإصدار</li>
  <li>وصف السلعة أو الخدمة</li>
  <li>مبلغ ضريبة القيمة المضافة ونسبتها</li>
  <li>الإجمالي شاملًا الضريبة</li>
  <li>رمز QR (للفواتير المبسطة على الأقل)</li>
  <li>التوقيع الرقمي المعتمد</li>
</ul>

<h2>كيف تلتزم بمتطلبات ZATCA بدون صداع؟</h2>
<p>الخطأ الشائع هو محاولة إنشاء ملفات XML يدويًا أو استخدام Excel. الحل العملي هو استخدام برنامج فوترة إلكترونية معتمد يتكفل بكل التفاصيل التقنية. <strong>محاسب Ai</strong> مُهيَّأ لمتطلبات ZATCA الكاملة: يُنشئ الفواتير بصيغة XML المعتمدة، يوقّعها رقميًا، ويُرسلها تلقائيًا إلى منصة ZATCA للتحقق أو الإخطار، ويحتفظ بسجل كامل قابل للمراجعة في أي وقت.</p>

<h3>خطوات البدء الفورية</h3>
<ul>
  <li>تحقق من تسجيلك في ضريبة القيمة المضافة لدى ZATCA إن لم تكن قد فعلت.</li>
  <li>احصل على شهادة CSID من منصة ZATCA لربط نظامك.</li>
  <li>اختر برنامجًا معتمدًا يدعم الربط التلقائي مع المنصة.</li>
  <li>درّب فريقك على إصدار الفواتير بالطريقة الجديدة.</li>
  <li>احتفظ بنسخ احتياطية من جميع الفواتير الصادرة لمدة لا تقل عن خمس سنوات.</li>
</ul>

<h2>العقوبات على عدم الامتثال</h2>
<p>المخالفات تبدأ من غرامات مالية وقد تصل إلى إيقاف النشاط التجاري في حالات التكرار. لا تنتظر حتى تأتيك مخالفة — الامتثال اليوم أرخص بكثير من الغرامات غدًا. مع <strong>محاسب Ai</strong>، يمكنك التحقق من امتثال كل فاتورة قبل إرسالها، مما يقضي على القلق من الأخطاء غير المقصودة.</p>

<h2>خلاصة</h2>
<p>نظام فاتورة ZATCA ليس خيارًا بل إلزامًا قانونيًا لكل منشأة مسجلة في ضريبة القيمة المضافة بالمملكة. الامتثال الصحيح يحميك من الغرامات ويرفع مصداقية نشاطك أمام عملائك وشركائك. ابدأ بالخطوات العملية المذكورة أعلاه، واستعن بحل تقني موثوق يريحك من التفاصيل التقنية.</p>`,

      en: `<h2>What is a ZATCA E-Invoice?</h2>
<p>A ZATCA e-invoice is the electronic invoice mandated by Saudi Arabia's Zakat, Tax and Customs Authority. Unlike a paper invoice or a regular PDF, it is generated as a structured XML file, digitally signed, and submitted to the ZATCA "Fatoora" platform for clearance or reporting. The system's primary goal is to digitize the economy, strengthen VAT compliance, and reduce tax evasion.</p>

<h2>Phases of Saudi Arabia's E-Invoicing Rollout</h2>
<ul>
  <li><strong>Phase 1 (Generation):</strong> Launched December 2021. All VAT-registered businesses must issue invoices electronically instead of on paper.</li>
  <li><strong>Phase 2 (Integration):</strong> Rolling out gradually since January 2023. Businesses must integrate their invoicing system directly with ZATCA's platform to submit invoices for real-time clearance (B2B) or reporting (B2C).</li>
</ul>

<h2>Tax Invoice vs. Simplified Tax Invoice</h2>
<p>Saudi Arabia's e-invoice system distinguishes two main types: the Tax Invoice (B2B), issued in business-to-business transactions where the buyer is VAT-registered; and the Simplified Tax Invoice (B2C), issued to individual consumers and typically carrying a QR code. Each type has different mandatory field requirements that must be met for ZATCA to accept the invoice.</p>

<h2>Mandatory Fields in a ZATCA Invoice</h2>
<ul>
  <li>VAT registration number of seller and buyer (for tax invoices)</li>
  <li>Issue date and time</li>
  <li>Description of goods or services</li>
  <li>VAT amount and applicable rate</li>
  <li>Total including VAT</li>
  <li>QR code (required at minimum for simplified invoices)</li>
  <li>Approved digital signature</li>
</ul>

<h2>How to Comply with ZATCA Without the Headache</h2>
<p>A common mistake is trying to produce XML files manually or use Excel. The practical solution is a certified e-invoicing platform that handles all technical details for you. <strong>MohasabAi</strong> is fully configured for ZATCA requirements: it generates invoices in the approved XML format, digitally signs them, and automatically submits them to the ZATCA platform for clearance or reporting — keeping a complete, auditable record at all times.</p>

<h3>Immediate Action Steps</h3>
<ul>
  <li>Confirm your VAT registration with ZATCA if you haven't already.</li>
  <li>Obtain a CSID certificate from the ZATCA platform to link your system.</li>
  <li>Choose a certified software that supports automatic platform integration.</li>
  <li>Train your team on the new invoicing workflow.</li>
  <li>Keep backup copies of all issued invoices for at least five years.</li>
</ul>

<h2>Penalties for Non-Compliance</h2>
<p>Violations start with financial fines and can escalate to business suspension for repeat offenders. Don't wait for a fine to arrive — compliance today is far cheaper than penalties tomorrow. With <strong>MohasabAi</strong>, every invoice is validated before submission, eliminating anxiety about accidental errors.</p>

<h2>Conclusion</h2>
<p>The ZATCA e-invoice system is not optional — it is a legal obligation for every VAT-registered business in the Kingdom. Proper compliance protects you from fines and raises your credibility with customers and partners. Follow the practical steps above and use a reliable technical solution to handle the details for you.</p>`,
    },
  },

  {
    slug: "كيف-تدير-فواتير-شركتك-بشكل-احترافي",
    date: "2026-01-10",
    readMinutes: 5,
    category: { ar: "فواتير", en: "Invoicing" },
    title: {
      ar: "كيف تدير فواتير شركتك بشكل احترافي وتوفر وقتك",
      en: "How to Manage Your Business Invoices Professionally and Save Time",
    },
    excerpt: {
      ar: "إدارة الفواتير بشكل فوضوي تعني ضياع إيرادات، تأخير في التحصيل، وأخطاء ضريبية مكلفة. في هذا المقال تتعلم كيف تبني نظامًا احترافيًا لإدارة فواتيرك الإلكترونية يوفر عليك ساعات كل شهر. النتيجة: تدفق نقدي أفضل واطمئنان أكبر.",
      en: "Chaotic invoice management means lost revenue, delayed collections, and costly tax errors. In this article you'll learn how to build a professional system for managing your electronic invoices that saves you hours every month — resulting in better cash flow and greater peace of mind.",
    },
    content: {
      ar: `<h2>المشكلة: لماذا تعاني كثير من الشركات الصغيرة من فوضى الفواتير؟</h2>
<p>تبدأ المشكلة عادةً بطريقة بسيطة: فاتورة تُرسَل عبر واتساب، وأخرى عبر الإيميل، وثالثة مطبوعة ومحفوظة في درج. مع نمو العمل تتضاعف الفواتير، ويصبح تتبعها كابوسًا. من لم يدفع؟ ماذا كان إجمالي المبيعات الشهر الماضي؟ كم ضريبة قيمة مضافة يجب تسديدها؟ هذه أسئلة يجب أن تجيب عنها بياناتك لا ذاكرتك.</p>

<h2>أساسيات نظام إدارة الفواتير الاحترافي</h2>
<h3>١. استخدم برنامج فواتير موحدًا</h3>
<p>أول خطوة هي مركزة كل الفواتير في مكان واحد. برنامج فواتير مخصص يتيح لك إنشاء الفاتورة، إرسالها للعميل، تتبع حالتها (مرسلة، مُشاهَدة، مدفوعة، متأخرة)، وأرشفتها تلقائيًا. هذا وحده يُلغي معظم الفوضى.</p>

<h3>٢. عيّن رقمًا تسلسليًا لكل فاتورة</h3>
<p>الترقيم المتسلسل ليس مجرد ترتيب — هو اشتراط قانوني في كثير من الدول. تأكد أن كل فاتورة لها رقم فريد لا يتكرر، يسهل الرجوع إليه عند النزاعات أو المراجعات الضريبية.</p>

<h3>٣. حدد شروط الدفع بوضوح</h3>
<p>فاتورة بلا تاريخ استحقاق واضح هي دعوة للتأخير. اكتب دائمًا: "يستحق الدفع خلال 30 يومًا من تاريخ الإصدار" أو أي شرط تتفق عليه مع عميلك مسبقًا. بعض المنشآت تضيف رسوم تأخير — وهذا حقك القانوني ويجب تحديده في الفاتورة.</p>

<h3>٤. أرسل تذكيرات تلقائية قبل الاستحقاق وبعده</h3>
<p>المتابعة اليدوية مرهقة ومحرجة أحيانًا. نظام الفواتير الإلكترونية الجيد يُرسل تذكيرات تلقائية بالبريد الإلكتروني قبل موعد الدفع وبعده. هذا وحده يحسّن معدل التحصيل بشكل ملحوظ.</p>

<h2>إدارة فواتير المشتريات أيضًا</h2>
<p>إدارة الفواتير لا تعني فقط فواتير البيع. فواتير المشتريات التي تستلمها من مورديك يجب أرشفتها أيضًا، ومطابقتها مع أوامر الشراء، والتأكد من تسجيل ضريبة القيمة المضافة المدفوعة بشكل صحيح لاسترداد ما يستحق منها.</p>

<h2>كيف يساعدك محاسب Ai في إدارة الفواتير</h2>
<p>يتيح لك <strong>محاسب Ai</strong> إنشاء فواتير احترافية بالعربية والإنجليزية في ثوانٍ، مع قوالب قابلة للتخصيص تعكس هوية علامتك التجارية. يمكنك تتبع حالة كل فاتورة في لوحة تحكم واحدة، وإرسال تذكيرات تلقائية للعملاء، ورؤية تقرير التدفق النقدي لحظيًا. الذكاء الاصطناعي يقرأ فواتير الموردين الواردة ويقترح القيد المحاسبي تلقائيًا — أنت فقط تؤكد.</p>

<h2>نصائح سريعة لتحصيل أسرع</h2>
<ul>
  <li>أرسل الفاتورة فور إتمام الخدمة أو التسليم — لا تنتظر نهاية الشهر.</li>
  <li>وفّر طرق دفع متعددة: تحويل بنكي، بطاقة ائتمان، محافظ رقمية.</li>
  <li>كافئ العملاء على الدفع المبكر بخصم صغير (مثلاً 2% خصم إذا دفع خلال 7 أيام).</li>
  <li>راجع تقرير "الفواتير المتأخرة" أسبوعيًا وتواصل مع العملاء المتأخرين فورًا.</li>
</ul>

<h2>خلاصة</h2>
<p>إدارة الفواتير الاحترافية ليست ترفًا — هي عصب التدفق النقدي لنشاطك. النظام الصحيح يعني تحصيلًا أسرع، وامتثالًا ضريبيًا دقيقًا، وصورة أوضح عن وضعك المالي. جرّب <strong>محاسب Ai</strong> مجانًا وابدأ بإصدار فواتيرك الإلكترونية باحترافية من اليوم الأول.</p>`,

      en: `<h2>The Problem: Why Do Small Businesses Struggle with Invoice Chaos?</h2>
<p>It usually starts simply: one invoice sent via WhatsApp, another by email, a third printed and filed in a drawer. As the business grows, invoices multiply and tracking them becomes a nightmare. Who hasn't paid? What were last month's total sales? How much VAT needs to be remitted? These are questions your data should answer — not your memory.</p>

<h2>Essentials of a Professional Invoice Management System</h2>
<h3>1. Use a Unified Invoicing Platform</h3>
<p>The first step is centralizing all invoices in one place. Dedicated invoicing software lets you create an invoice, send it to the client, track its status (sent, viewed, paid, overdue), and archive it automatically. This alone eliminates most of the chaos.</p>

<h3>2. Assign a Sequential Number to Every Invoice</h3>
<p>Sequential numbering is not just organization — it's a legal requirement in many countries. Make sure every invoice carries a unique, non-repeating number that's easy to reference in disputes or tax audits.</p>

<h3>3. State Payment Terms Clearly</h3>
<p>An invoice without a clear due date is an invitation for delay. Always write: "Payment due within 30 days of issue date" or whatever term you agreed with your client in advance. Some businesses also add late-payment fees — which is your legal right and should be stated on the invoice.</p>

<h3>4. Send Automatic Reminders Before and After the Due Date</h3>
<p>Manual follow-up is exhausting and sometimes awkward. A good electronic invoicing system sends automatic email reminders before and after the payment date. This alone noticeably improves collection rates.</p>

<h2>Managing Purchase Invoices Too</h2>
<p>Invoice management is not just about sales invoices. Purchase invoices you receive from suppliers must also be archived, matched against purchase orders, and properly recorded for VAT reclaim purposes.</p>

<h2>How MohasabAi Helps You Manage Invoices</h2>
<p><strong>MohasabAi</strong> lets you create professional invoices in Arabic and English in seconds, with customizable templates that reflect your brand identity. Track every invoice's status in a single dashboard, send automatic client reminders, and view a real-time cash flow report instantly. The built-in AI reads incoming supplier invoices and suggests the accounting entry automatically — you simply confirm.</p>

<h2>Quick Tips for Faster Collection</h2>
<ul>
  <li>Send the invoice immediately after completing a service or delivery — don't wait until the end of the month.</li>
  <li>Offer multiple payment methods: bank transfer, credit card, digital wallets.</li>
  <li>Reward early-paying clients with a small discount (e.g., 2% off if paid within 7 days).</li>
  <li>Review the "overdue invoices" report weekly and contact late payers immediately.</li>
</ul>

<h2>Conclusion</h2>
<p>Professional invoice management is not a luxury — it is the lifeblood of your cash flow. The right system means faster collection, accurate tax compliance, and a clearer picture of your financial position. Try <strong>MohasabAi</strong> for free and start issuing professional electronic invoices from day one.</p>`,
    },
  },

  {
    slug: "ما-هو-القيد-المزدوج-في-المحاسبة",
    date: "2026-03-05",
    readMinutes: 6,
    category: { ar: "تعليم محاسبي", en: "Accounting Basics" },
    title: {
      ar: "ما هو القيد المزدوج في المحاسبة وكيف يفيد نشاطك التجاري؟",
      en: "What is Double-Entry Accounting and How Does It Benefit Your Business?",
    },
    excerpt: {
      ar: "مبدأ القيد المزدوج هو العمود الفقري لأي نظام محاسبي موثوق، وهو ما تستخدمه كبرى الشركات في العالم منذ قرون. لا تحتاج إلى أن تكون محاسبًا متخصصًا لتفهمه وتستفيد منه. هذا المقال يشرح المفهوم بأمثلة عملية تتعلق بك كصاحب مشروع.",
      en: "The double-entry principle is the backbone of any reliable accounting system, used by the world's largest companies for centuries. You don't need to be a professional accountant to understand it and benefit from it. This article explains the concept with practical examples relevant to you as a business owner.",
    },
    content: {
      ar: `<h2>ما هو القيد المزدوج؟</h2>
<p>مبدأ القيد المزدوج (Double-Entry Accounting) يقوم على فكرة بسيطة: كل عملية مالية تؤثر على جانبين في نفس الوقت — جانب المدين (ما يدخل أو ما يزيد في الأصول) وجانب الدائن (ما يخرج أو مصدر هذا الأصل). والقاعدة الذهبية هي أن مجموع المدين يساوي دائمًا مجموع الدائن في كل قيد.</p>
<p>هذا المبدأ لم يُخترع حديثًا — يعود تاريخه إلى القرن الخامس عشر في إيطاليا، وطوّره الراهب الرياضي لوكا باتشيولي. اليوم هو المعيار المحاسبي المقبول دوليًا في معايير IFRS وغيرها.</p>

<h2>مثال عملي: شراء معدات لمشروعك</h2>
<p>لنقل إنك اشتريت حاسوبًا لمكتبك بقيمة 5,000 ريال نقدًا. في نظام القيد المزدوج:</p>
<ul>
  <li><strong>مدين — الأصول الثابتة (المعدات):</strong> 5,000 ريال (ارتفع رصيدك من المعدات)</li>
  <li><strong>دائن — النقدية:</strong> 5,000 ريال (انخفض رصيدك النقدي)</li>
</ul>
<p>المجموع متوازن. ميزانيتك العمومية لم تتغير في إجماليها — فقط انتقلت قيمة من شكل إلى آخر.</p>

<h2>لماذا القيد المزدوج أهم من القيد الفردي؟</h2>
<p>بعض برامج المحاسبة البسيطة أو جداول Excel تعتمد على تسجيل الإيرادات والمصروفات فقط (قيد فردي). هذا الأسلوب كافٍ لمعرفة الربح والخسارة لكنه يفشل في:</p>
<ul>
  <li>رصد الأصول والخصوم بدقة</li>
  <li>اكتشاف الأخطاء والاحتيال المالي</li>
  <li>إنتاج ميزانية عمومية صحيحة</li>
  <li>الامتثال لمعايير المحاسبة الدولية</li>
</ul>
<p>نظام دفتر اليومية المبني على القيد المزدوج يضمن أن كل ريال له مصدر ومصب، مما يجعل الأخطاء مكشوفة على الفور عند عدم التوازن.</p>

<h2>المعادلة المحاسبية الأساسية</h2>
<p>كل نظام قيد مزدوج يقوم على هذه المعادلة:</p>
<p><strong>الأصول = الخصوم + حقوق الملكية</strong></p>
<p>كل قيد يجب أن يحافظ على توازن هذه المعادلة. إذا اختلت، فهناك خطأ في مكان ما.</p>

<h2>كيف يطبّق محاسب Ai مبدأ القيد المزدوج؟</h2>
<p>يعتمد <strong>محاسب Ai</strong> على محرك قيد مزدوج داخلي كامل — لكنه يُخفي التعقيد التقني عن صاحب المشروع غير المحاسب. حين تصدر فاتورة بيع، يُسجَّل القيد تلقائيًا (مدين ذمم مدينة، دائن إيرادات). حين تدفع فاتورة مورّد، يُسجَّل القيد المقابل. وفي حالة استخدام الذكاء الاصطناعي لاقتراح قيود الفواتير المستوردة، تظهر لك شاشة مراجعة للتأكيد قبل أي حفظ — لأن دقة القيود مسؤوليتك أنت في نهاية المطاف.</p>

<h2>نصائح عملية لأصحاب المشاريع</h2>
<ul>
  <li>لا تخلط بين حسابك الشخصي والحساب التجاري — هذا الخلط يُفسد دقة القيود تمامًا.</li>
  <li>سجّل كل عملية فور حدوثها، لا في نهاية الشهر — التسويف يُراكم الأخطاء.</li>
  <li>راجع ميزان المراجعة شهريًا للتأكد من أن المدين يساوي الدائن.</li>
  <li>اطلب من محاسبك أو برنامجك توضيح القيد لكل عملية — الفهم يحمي أموالك.</li>
</ul>

<h2>خلاصة</h2>
<p>مبدأ القيد المزدوج ليس مجرد مصطلح أكاديمي — هو ضمانة دقة بياناتك المالية. عندما تعرف أن كل ريال في نشاطك التجاري موثق بجانبين متوازنين، تصبح ثقتك في تقاريرك المالية أعلى، وقراراتك أفضل. <strong>محاسب Ai</strong> يوفر لك هذا الأساس المتين مع واجهة يفهمها أي شخص.</p>`,

      en: `<h2>What is Double-Entry Accounting?</h2>
<p>The double-entry accounting principle is built on a simple idea: every financial transaction affects two sides simultaneously — the debit side (what comes in or increases in assets) and the credit side (what goes out or the source of that asset). The golden rule is that the total of debits always equals the total of credits in every journal entry.</p>
<p>This principle wasn't invented recently — it dates back to 15th-century Italy and was formalized by mathematician-monk Luca Pacioli. Today it is the internationally accepted accounting standard underpinning IFRS and other frameworks.</p>

<h2>A Practical Example: Buying Equipment for Your Business</h2>
<p>Suppose you bought a computer for your office for SAR 5,000 in cash. In a double-entry system:</p>
<ul>
  <li><strong>Debit — Fixed Assets (Equipment):</strong> SAR 5,000 (your equipment balance increases)</li>
  <li><strong>Credit — Cash:</strong> SAR 5,000 (your cash balance decreases)</li>
</ul>
<p>The entry is balanced. Your balance sheet total hasn't changed — value simply moved from one form to another.</p>

<h2>Why Double-Entry Beats Single-Entry</h2>
<p>Some simple accounting apps or Excel sheets only record income and expenses (single-entry). This is enough to know profit and loss, but it fails at:</p>
<ul>
  <li>Accurately tracking assets and liabilities</li>
  <li>Detecting errors and financial fraud</li>
  <li>Producing a correct balance sheet</li>
  <li>Complying with international accounting standards</li>
</ul>
<p>A journal-based double-entry system ensures every monetary unit has a source and a destination, making errors immediately visible whenever the books don't balance.</p>

<h2>The Fundamental Accounting Equation</h2>
<p>Every double-entry system rests on this equation:</p>
<p><strong>Assets = Liabilities + Owner's Equity</strong></p>
<p>Every entry must preserve this balance. If it breaks, there's an error somewhere.</p>

<h2>How MohasabAi Applies the Double-Entry Principle</h2>
<p><strong>MohasabAi</strong> runs a full double-entry ledger engine internally — but hides the technical complexity from the non-accountant business owner. When you issue a sales invoice, the entry is recorded automatically (debit accounts receivable, credit revenue). When you pay a supplier invoice, the corresponding entry is made. When AI suggests entries for imported invoices, a review screen appears for your confirmation before anything is saved — because the accuracy of your records is ultimately your responsibility.</p>

<h2>Practical Tips for Business Owners</h2>
<ul>
  <li>Never mix your personal account with your business account — this mixing completely ruins the accuracy of your records.</li>
  <li>Record every transaction when it happens, not at the end of the month — procrastination compounds errors.</li>
  <li>Review the trial balance monthly to confirm that debits equal credits.</li>
  <li>Ask your accountant or software to explain the entry behind each transaction — understanding protects your money.</li>
</ul>

<h2>Conclusion</h2>
<p>The double-entry principle is not just an academic term — it is your guarantee of accurate financial data. When you know that every riyal in your business is documented on two balanced sides, your confidence in your financial reports grows and your decisions improve. <strong>MohasabAi</strong> gives you this solid foundation wrapped in an interface anyone can understand.</p>`,
    },
  },

  {
    slug: "قائمة-الدخل-والميزانية-العمومية",
    date: "2026-06-01",
    readMinutes: 7,
    category: { ar: "تقارير مالية", en: "Financial Reports" },
    title: {
      ar: "كيف تقرأ قائمة الدخل والميزانية العمومية لنشاطك التجاري",
      en: "How to Read Your Income Statement and Balance Sheet",
    },
    excerpt: {
      ar: "التقارير المالية ليست حكرًا على المحاسبين — كل صاحب مشروع يجب أن يفهم قائمة الدخل والميزانية العمومية ليتخذ قرارات مبنية على أرقام حقيقية لا على الحدس. في هذا المقال نشرح القراءة العملية لهذين التقريرين الأساسيين بأسلوب مبسط.",
      en: "Financial reports are not reserved for accountants — every business owner should understand the income statement and balance sheet to make decisions based on real numbers, not intuition. In this article we explain how to practically read these two essential reports in a straightforward way.",
    },
    content: {
      ar: `<h2>لماذا تحتاج إلى قراءة التقارير المالية؟</h2>
<p>كثير من أصحاب المشاريع الصغيرة يقيسون نجاح نشاطهم بحركة الحساب البنكي فقط. لكن الحساب البنكي يكذب أحيانًا: ربما لديك رصيد جيد لأنك لم تسدد الموردين بعد، أو ربما رصيدك منخفض رغم أن لديك أرباحًا كبيرة في الفواتير غير المحصلة. التقارير المالية تعطيك الحقيقة الكاملة.</p>

<h2>أولًا: قائمة الدخل (Income Statement)</h2>
<p>قائمة الدخل تجيب على سؤال واحد: هل نشاطي التجاري يحقق ربحًا أم خسارة في فترة معينة؟ هي تقرير للفترة الزمنية (شهر، ربع، سنة) وتُبنى من الأعلى إلى الأسفل:</p>
<ul>
  <li><strong>الإيرادات (المبيعات):</strong> إجمالي ما بعته من منتجات أو خدمات.</li>
  <li><strong>تكلفة البضاعة المباعة:</strong> التكلفة المباشرة لإنتاج ما بعته.</li>
  <li><strong>مجمل الربح = الإيرادات − التكلفة المباشرة.</strong></li>
  <li><strong>المصروفات التشغيلية:</strong> الإيجار، الرواتب، التسويق، الاتصالات، وغيرها.</li>
  <li><strong>صافي الربح = مجمل الربح − المصروفات التشغيلية.</strong></li>
</ul>
<p>صافي الربح هو الرقم الأهم: إذا كان موجبًا فنشاطك مربح، وإذا كان سالبًا فثمة مشكلة تستدعي البحث في أسبابها سريعًا.</p>

<h3>ماذا تراقب في قائمة الدخل؟</h3>
<ul>
  <li>هامش الربح الإجمالي: نسبة مجمل الربح إلى الإيرادات. كلما ارتفع كان أفضل.</li>
  <li>المصروفات المتزايدة: هل ترتفع بشكل أسرع من الإيرادات؟ هذا إشارة تحذير.</li>
  <li>مقارنة الأشهر: هل المبيعات تنمو؟ هل مصروف معين قفز فجأة؟</li>
</ul>

<h2>ثانيًا: الميزانية العمومية (Balance Sheet)</h2>
<p>الميزانية العمومية تجيب على سؤال مختلف: ما هو وضع نشاطي المالي في لحظة معينة؟ هي صورة فورية (snapshot) لا تقرير فترة. تنقسم إلى ثلاثة أقسام:</p>
<ul>
  <li><strong>الأصول:</strong> كل ما تملكه — نقدية، مخزون، ذمم مدينة (فواتير لم تُحصَّل بعد)، معدات، عقارات.</li>
  <li><strong>الخصوم:</strong> كل ما عليك — قروض، ذمم دائنة (فواتير لم تدفعها بعد)، رواتب مستحقة.</li>
  <li><strong>حقوق الملكية:</strong> ما تبقى لك بعد طرح الخصوم من الأصول. هذا هو صافي ثروة نشاطك.</li>
</ul>
<p>المعادلة الدائمة: <strong>الأصول = الخصوم + حقوق الملكية.</strong></p>

<h3>ماذا تراقب في الميزانية العمومية؟</h3>
<ul>
  <li><strong>نسبة السيولة:</strong> هل الأصول المتداولة (النقدية + الذمم المدينة + المخزون) تكفي لسداد الخصوم المتداولة؟</li>
  <li><strong>الذمم المدينة المتراكمة:</strong> فواتير قديمة غير محصّلة تعني مشكلة في التحصيل.</li>
  <li><strong>نمو حقوق الملكية:</strong> إذا كانت ترتفع من سنة إلى أخرى، نشاطك ينمو فعلًا.</li>
</ul>

<h2>العلاقة بين التقريرين</h2>
<p>صافي الربح من قائمة الدخل ينتقل إلى الميزانية العمومية ويزيد من حقوق الملكية. الخسارة تقلصها. هذا الربط هو ما يجعل نظام القيد المزدوج متسقًا ودقيقًا — لا أرقام معزولة.</p>

<h2>كيف يُسهّل عليك محاسب Ai فهم تقاريرك المالية</h2>
<p>يُنشئ <strong>محاسب Ai</strong> قائمة الدخل والميزانية العمومية تلقائيًا من القيود اليومية دون أن تُدخل أي أرقام يدويًا. لوحة التحكم تعرض مؤشرات رئيسية لحظية: الإيرادات حتى اليوم، صافي الربح، الفواتير المعلقة، والرصيد النقدي — كل ذلك في مكان واحد. يمكنك تصدير التقارير PDF لمشاركتها مع المستثمرين أو البنوك أو مكتب الضرائب بنقرة واحدة.</p>

<h2>خلاصة</h2>
<p>قراءة التقارير المالية مهارة يمكن لأي صاحب مشروع اكتسابها. ابدأ بقائمة الدخل لتعرف ربحيتك، ثم انظر في الميزانية العمومية لتفهم وضعك المالي العام. مع منصة <strong>محاسب Ai</strong>، هذه التقارير متاحة دائمًا ومحدّثة لحظيًا — لا انتظار لنهاية الشهر ولا حاجة لطلب تقرير من محاسبك في كل مرة.</p>`,

      en: `<h2>Why Do You Need to Read Financial Reports?</h2>
<p>Many small business owners measure their success solely by their bank account balance. But the bank balance can be misleading: you might have a healthy balance because you haven't paid your suppliers yet, or your balance might be low even though you have significant profits sitting in uncollected invoices. Financial reports give you the complete truth.</p>

<h2>Part One: The Income Statement</h2>
<p>The income statement answers one question: is my business making a profit or a loss over a given period? It covers a time period (month, quarter, year) and flows from top to bottom:</p>
<ul>
  <li><strong>Revenue (Sales):</strong> Total of everything you sold — products or services.</li>
  <li><strong>Cost of Goods Sold:</strong> The direct cost of producing what you sold.</li>
  <li><strong>Gross Profit = Revenue − Direct Costs.</strong></li>
  <li><strong>Operating Expenses:</strong> Rent, salaries, marketing, utilities, and other overheads.</li>
  <li><strong>Net Profit = Gross Profit − Operating Expenses.</strong></li>
</ul>
<p>Net profit is the most important number: positive means your business is profitable; negative means there's a problem that demands immediate investigation.</p>

<h3>What to Monitor in the Income Statement</h3>
<ul>
  <li>Gross margin: gross profit as a percentage of revenue. Higher is better.</li>
  <li>Rising expenses: are they growing faster than revenue? That's a warning sign.</li>
  <li>Month-over-month comparison: is revenue growing? Did a particular expense spike suddenly?</li>
</ul>

<h2>Part Two: The Balance Sheet</h2>
<p>The balance sheet answers a different question: what is my business's financial position at a specific moment? It is a snapshot in time, not a period report. It has three sections:</p>
<ul>
  <li><strong>Assets:</strong> Everything you own — cash, inventory, accounts receivable (uncollected invoices), equipment, property.</li>
  <li><strong>Liabilities:</strong> Everything you owe — loans, accounts payable (unpaid supplier invoices), accrued salaries.</li>
  <li><strong>Owner's Equity:</strong> What remains after subtracting liabilities from assets. This is the net worth of your business.</li>
</ul>
<p>The permanent equation: <strong>Assets = Liabilities + Owner's Equity.</strong></p>

<h3>What to Monitor in the Balance Sheet</h3>
<ul>
  <li><strong>Liquidity ratio:</strong> Do current assets (cash + receivables + inventory) cover current liabilities?</li>
  <li><strong>Aging receivables:</strong> Old uncollected invoices signal a collection problem.</li>
  <li><strong>Owner's equity growth:</strong> If it rises year over year, your business is genuinely growing.</li>
</ul>

<h2>The Connection Between the Two Reports</h2>
<p>Net profit from the income statement flows into the balance sheet and increases owner's equity. A loss shrinks it. This linkage is what makes the double-entry system consistent and accurate — no isolated numbers.</p>

<h2>How MohasabAi Makes Your Financial Reports Easy to Understand</h2>
<p><strong>MohasabAi</strong> generates the income statement and balance sheet automatically from daily journal entries — with no manual number entry required from you. The dashboard displays real-time key indicators: revenue to date, net profit, pending invoices, and cash balance — all in one place. Export reports to PDF to share with investors, banks, or the tax authority with a single click.</p>

<h2>Conclusion</h2>
<p>Reading financial reports is a skill any business owner can develop. Start with the income statement to understand your profitability, then look at the balance sheet to grasp your overall financial position. With <strong>MohasabAi</strong>, these reports are always available and updated in real time — no waiting until month end, no need to request a report from your accountant every time.</p>`,
    },
  },
  // ─── ENGLISH-SLUG ARTICLES (target English search keywords) ───
  {
    slug: "ai-accounting-software-middle-east",
    date: "2026-07-01",
    readMinutes: 7,
    category: { ar: "ذكاء اصطناعي", en: "AI & Technology" },
    title: {
      ar: "أفضل برنامج محاسبة بالذكاء الاصطناعي للشرق الأوسط",
      en: "Best AI Accounting Software for Middle East Businesses in 2026",
    },
    excerpt: {
      ar: "كيف تستخدم الشركات في السعودية ومصر والإمارات الذكاء الاصطناعي لأتمتة المحاسبة وتوفير الوقت وتقليل الأخطاء.",
      en: "How businesses across Saudi Arabia, Egypt, and UAE are using AI accounting software to automate bookkeeping, save time, and reduce costly errors.",
    },
    content: {
      ar: `<h2>الذكاء الاصطناعي في المحاسبة — ليس مستقبلاً بل حاضراً</h2>
<p>باتت برامج المحاسبة بالذكاء الاصطناعي توفر على الشركات الصغيرة والمتوسطة في منطقة الشرق الأوسط ساعات عمل أسبوعية كانت تُهدر في الإدخال اليدوي. تقرأ الفواتير تلقائياً، تقترح القيود المحاسبية، وتُعدّ التقارير المالية في ثوانٍ.</p>
<h2>ما الذي يفعله الذكاء الاصطناعي في المحاسبة؟</h2>
<ul>
<li><strong>قراءة الفواتير:</strong> تحميل صورة أو PDF وتستخرج البيانات تلقائياً</li>
<li><strong>تصنيف المعاملات:</strong> يُعرف نمط إنفاقك ويصنفه بدقة</li>
<li><strong>اقتراح القيود:</strong> يقترح القيد المحاسبي الصحيح — أنت تؤكد فقط</li>
<li><strong>الإجابة على الأسئلة المالية:</strong> اسأله "ما هو صافي ربحي هذا الشهر؟" واحصل على الجواب فوراً</li>
</ul>
<h2>لماذا محاسب Ai؟</h2>
<p>مبني من الأساس للسوق العربي مع دعم ZATCA وETA وJoFotara. جرّب 14 يوماً مجاناً.</p>`,
      en: `<h2>AI Accounting Is No Longer the Future — It's Now</h2>
<p>Businesses across Saudi Arabia, Egypt, UAE, and Jordan are saving 5–10 hours per week by switching to AI-powered accounting software. Instead of typing invoice data manually, uploading a photo is enough. Instead of asking your accountant for a profit figure, you ask the chatbot. The technology has matured — and the results are measurable.</p>

<h2>What Does AI Actually Do in Accounting Software?</h2>
<ul>
  <li><strong>Invoice reading (OCR + AI):</strong> Upload a photo or PDF of any invoice — the software extracts supplier name, date, line items, VAT, and total automatically.</li>
  <li><strong>Transaction classification:</strong> The AI learns your spending patterns and classifies new transactions against your chart of accounts with high accuracy.</li>
  <li><strong>Journal entry suggestions:</strong> Instead of deciding which accounts to debit and credit, the AI proposes the entry — you review and confirm.</li>
  <li><strong>Financial Q&A:</strong> Ask "what is my gross margin this quarter?" or "show me overdue invoices over SAR 10,000" in plain language and get an immediate answer.</li>
  <li><strong>Anomaly detection:</strong> Flags unusual transactions, duplicate invoices, and amounts that break your historical patterns before they become a problem.</li>
</ul>

<h2>Why Middle East Businesses Need AI Accounting — Not Generic Software</h2>
<p>Most AI accounting tools on the market are built for the US or Europe. They don't handle Arabic right-to-left text, they lack ZATCA e-invoice integration for Saudi Arabia, and they have no support for Egypt's ETA system or Jordan's JoFotara. An AI accounting tool built for the MENA market handles all of this natively.</p>

<h2>Key Features to Look for in AI Accounting Software</h2>
<table>
<thead><tr><th>Feature</th><th>Why It Matters</th></tr></thead>
<tbody>
<tr><td>Native Arabic UI</td><td>Accounting terms must be accurate in Arabic — partial translations cause confusion</td></tr>
<tr><td>Local tax compliance</td><td>ZATCA / ETA / JoFotara built-in, not an add-on</td></tr>
<tr><td>AI invoice scanning</td><td>Eliminates manual data entry — the #1 time sink for small teams</td></tr>
<tr><td>Double-entry ledger engine</td><td>Ensures financial reports are always accurate and balanced</td></tr>
<tr><td>Real-time financial statements</td><td>Income statement and balance sheet updated with every transaction</td></tr>
<tr><td>Cloud-based access</td><td>Work from any device — no software installation</td></tr>
</tbody>
</table>

<h2>How MohasabAI Uses AI Across the Platform</h2>
<p><strong>MohasabAI</strong> integrates Claude AI (Anthropic) throughout the accounting workflow:</p>
<ul>
  <li>The invoice scanner reads Arabic and English invoices with high accuracy, handling handwritten amounts in many cases.</li>
  <li>The AI assistant answers financial questions in both Arabic and English, pulling live data from your ledger.</li>
  <li>Journal entry suggestions appear automatically when you upload a document, with a review screen before anything is posted — the AI assists, you decide.</li>
  <li>Recurring entries are detected and automated after the first manual entry.</li>
</ul>

<h2>ROI of AI Accounting Software: A Real Example</h2>
<p>A small trading company in Riyadh with 200 invoices per month spent roughly 20 hours on manual data entry. With AI invoice scanning, this dropped to under 3 hours — a 85% reduction. At SAR 50/hour for a bookkeeper, that's SAR 850 saved monthly — more than the software subscription cost.</p>

<h2>Getting Started</h2>
<p>If you're evaluating AI accounting software for your Middle East business, start with a free trial. MohasabAI offers a 14-day free trial — card required upfront, no charge until the trial ends — with full access to AI invoice scanning, the financial assistant, and all reports. <a href="/register">Start your free trial today</a>.</p>`,
    },
  },
  {
    slug: "cloud-accounting-software-saudi-arabia",
    date: "2026-07-10",
    readMinutes: 6,
    category: { ar: "محاسبة سحابية", en: "Cloud Accounting" },
    title: {
      ar: "أفضل برامج المحاسبة السحابية للشركات في السعودية 2026",
      en: "Best Cloud Accounting Software for Saudi Arabia Businesses in 2026",
    },
    excerpt: {
      ar: "مقارنة بين أفضل برامج المحاسبة السحابية المتاحة للشركات في المملكة العربية السعودية مع التركيز على دعم فاتورة ZATCA.",
      en: "A practical comparison of cloud accounting software options available to Saudi businesses — with real focus on ZATCA compliance, Arabic support, and local pricing.",
    },
    content: {
      ar: `<h2>لماذا المحاسبة السحابية ضرورة في السعودية 2026؟</h2>
<p>مع تطبيق المرحلة الثانية من نظام ZATCA التي تشترط الربط الإلكتروني المباشر مع منصة فاتورة، أصبح برنامج المحاسبة السحابي ضرورة تشغيلية لا خياراً. البرامج المحلية غير المتصلة لا تلبي هذه المتطلبات.</p>
<h2>المعايير الأساسية</h2>
<ul>
<li>دعم ZATCA المرحلة الأولى والثانية</li>
<li>واجهة عربية حقيقية</li>
<li>تسعير بالريال السعودي أو الدولار بسعر معقول</li>
<li>دعم فني باللغة العربية</li>
</ul>
<h2>محاسب Ai للسوق السعودي</h2>
<p>مُصمَّم من الأساس لمتطلبات السوق السعودي. <a href="/sa">تعرف على خصائص نسخة السعودية</a> أو <a href="/register">ابدأ تجربتك المجانية</a>.</p>`,
      en: `<h2>Why Cloud Accounting Is Now a Requirement in Saudi Arabia</h2>
<p>With ZATCA's Phase 2 e-invoicing rollout mandating real-time electronic integration between business systems and the Fatoora platform, cloud accounting software has moved from a convenience to an operational necessity. A desktop system or a spreadsheet simply cannot fulfill these requirements.</p>

<h2>What to Look for in Cloud Accounting Software for Saudi Arabia</h2>
<ul>
  <li><strong>ZATCA Phase 1 & 2 compliance:</strong> The software must generate properly signed XML invoices and submit them to ZATCA's Fatoora platform automatically.</li>
  <li><strong>Native Arabic interface:</strong> Not a translated English UI — a purpose-built Arabic interface with correct accounting terminology.</li>
  <li><strong>VAT calculation at 15%:</strong> Automatic VAT calculation on every invoice and a VAT return summary.</li>
  <li><strong>Arabic customer support:</strong> When something goes wrong with a tax filing, you need support in your language — fast.</li>
  <li><strong>Saudi Riyal pricing:</strong> Avoid software priced only in USD, which creates unnecessary currency exposure.</li>
</ul>

<h2>Top Options Compared</h2>
<table>
<thead><tr><th>Software</th><th>ZATCA Support</th><th>Arabic UI</th><th>AI Features</th><th>Trial</th></tr></thead>
<tbody>
<tr><td><strong>MohasabAI</strong></td><td>✅ Full Phase 1 & 2</td><td>✅ Native</td><td>✅ Invoice scanning + chat</td><td>14 days free</td></tr>
<tr><td>QuickBooks</td><td>❌</td><td>❌ Translated</td><td>Limited</td><td>30 days</td></tr>
<tr><td>Zoho Books</td><td>Partial</td><td>Partial</td><td>Limited</td><td>14 days</td></tr>
<tr><td>Odoo</td><td>Via module</td><td>✅</td><td>Limited</td><td>Free tier</td></tr>
</tbody>
</table>

<h2>Why Saudi Small Businesses Prefer MohasabAI</h2>
<p>MohasabAI was built from the ground up for the Arab market — Saudi Arabia, Egypt, UAE, and Jordan — not adapted from a foreign product. This means ZATCA compliance is native (not a plugin), Arabic is the primary language (not an afterthought), and support is provided in Arabic during Gulf business hours.</p>
<p>The AI invoice scanner reads Arabic supplier invoices with high accuracy, automatically extracting VAT amounts, supplier tax numbers, and line items — eliminating the most time-consuming part of bookkeeping for most Saudi SMEs.</p>

<h2>Free Trial — No Credit Card Required</h2>
<p>MohasabAI offers a 14-day free trial with full access to all features including ZATCA invoicing, the AI assistant, financial reports, and bank reconciliation. <a href="/register">Start your Saudi Arabia free trial today</a> or <a href="/sa">learn more about MohasabAI for Saudi Arabia</a>.</p>`,
    },
  },
  {
    slug: "accounting-software-for-startups-mena",
    date: "2026-07-20",
    readMinutes: 6,
    category: { ar: "ريادة الأعمال", en: "Entrepreneurship" },
    title: {
      ar: "برنامج المحاسبة الأنسب للشركات الناشئة في الشرق الأوسط",
      en: "Best Accounting Software for MENA Startups in 2026",
    },
    excerpt: {
      ar: "ما الذي تحتاجه الشركات الناشئة في السعودية ومصر والإمارات من برنامج محاسبة؟ وكيف تختار الأداة المناسبة في مراحل النمو المختلفة؟",
      en: "What do MENA startups actually need from accounting software? How to choose the right tool at each growth stage — from pre-revenue to Series A.",
    },
    content: {
      ar: `<h2>الشركات الناشئة تختلف عن الشركات الراسخة في احتياجاتها المحاسبية</h2>
<p>عندما تكون في المرحلة الأولى، لا تحتاج إلى نظام معقد — تحتاج إلى شيء سريع، رخيص، وسهل يتيح لك التركيز على المنتج لا على الإدارة.</p>
<h2>محاسب Ai للشركات الناشئة</h2>
<p>يبدأ مجانياً، يكبر معك، ولا يحتاج محاسباً متخصصاً لتشغيله. <a href="/register">ابدأ مجاناً</a>.</p>`,
      en: `<h2>What MENA Startups Actually Need from Accounting Software</h2>
<p>A startup's accounting needs are fundamentally different from an established business. You need speed over comprehensiveness, simplicity over power, and flexibility over rigid processes. The wrong choice at the early stage creates technical debt that's expensive to unwind later.</p>

<h2>Stage-by-Stage Guide</h2>

<h3>Pre-Revenue / Idea Stage</h3>
<p>At this stage you need: expense tracking, basic invoicing, and a clean record for potential investors. You don't need payroll, multi-currency consolidation, or complex inventory. A simple cloud accounting tool with a free tier covers you here. Focus on keeping clean books from day one — investors will ask for at least 12 months of financial history before writing a check.</p>

<h3>Early Revenue (First 20 Customers)</h3>
<p>Now you need: professional invoicing, accounts receivable tracking, basic P&L, and local tax compliance. In Saudi Arabia this means ZATCA invoicing; in Egypt, ETA invoicing. Most international accounting tools fail here — they don't support these requirements without expensive add-ons.</p>

<h3>Growth Stage (50–200 Customers)</h3>
<p>At this stage you need: multi-user access (founder + accountant), bank reconciliation, proper financial statements for your Series A data room, and reliable historical data. This is also when an AI accounting tool pays for itself — 200+ invoices per month is too much for manual entry.</p>

<h2>Why MENA Startups Specifically Need Local Accounting Software</h2>
<ul>
  <li><strong>Tax authority integration:</strong> Saudi ZATCA, Egyptian ETA, and Jordanian JoFotara are non-negotiable for any revenue-stage startup. Building workarounds costs engineering time you don't have.</li>
  <li><strong>Arabic financial statements:</strong> When presenting to local investors or banks, Arabic-language reports are often required or strongly preferred.</li>
  <li><strong>Regional investor expectations:</strong> MENA VCs and angels are familiar with local accounting standards — your books should match what they expect to see.</li>
  <li><strong>Support timezone:</strong> If your books break on a Sunday (a workday in the Gulf), you need support that responds on Sunday.</li>
</ul>

<h2>MohasabAI for MENA Startups</h2>
<p><strong>MohasabAI</strong> is designed precisely for this use case: an Arab-market startup that needs professional accounting without a full-time CFO. Features that matter most to founders:</p>
<ul>
  <li>Start on the free trial — card required, cancel anytime</li>
  <li>AI invoice scanner eliminates manual data entry from day one</li>
  <li>Financial statements always available for investor due diligence</li>
  <li>ZATCA / ETA / JoFotara compliance built in</li>
  <li>Scales from 1 user to a full team without data migration</li>
  <li>Arabic + English — present to any audience</li>
</ul>

<h2>Pricing for Startups</h2>
<p>MohasabAI's Starter plan covers everything most pre-Series A startups need. The 14-day free trial gives enough time to properly evaluate the platform before committing. <a href="/pricing">See pricing</a> or <a href="/register">start your free trial now</a>.</p>`,
    },
  },
  {
    slug: "small-business-accounting-uae-egypt",
    date: "2026-08-01",
    readMinutes: 5,
    category: { ar: "محاسبة", en: "Accounting" },
    title: {
      ar: "نظام محاسبة للشركات الصغيرة في الإمارات ومصر",
      en: "Small Business Accounting Software for UAE and Egypt",
    },
    excerpt: {
      ar: "ما الفرق بين متطلبات المحاسبة في الإمارات ومصر؟ وما هو أفضل برنامج يدعم البلدين معاً؟",
      en: "What's different about accounting for UAE vs. Egypt businesses — and which software handles both correctly out of the box?",
    },
    content: {
      ar: `<h2>الإمارات ومصر — نفس الحاجة، لوائح مختلفة</h2>
<p>الشركات التي تعمل في البلدين تحتاج إلى برنامج يفهم متطلبات كل دولة بشكل منفصل.</p>
<h2>الإمارات: ضريبة قيمة مضافة 5%</h2>
<p>ضريبة القيمة المضافة في الإمارات 5% وتُسدَّد كل ربع سنة. الفوترة الإلكترونية إلزامية للشركات الكبيرة.</p>
<h2>مصر: منظومة ETA</h2>
<p>منظومة الفاتورة الإلكترونية المصرية (ETA) إلزامية للشركات المسجلة في ضريبة القيمة المضافة. نسبة الضريبة 14%.</p>
<h2>محاسب Ai يدعم البلدين</h2>
<p>نسخة واحدة، دعم كامل لمتطلبات UAE وETA مصر. <a href="/register">ابدأ مجاناً</a>.</p>`,
      en: `<h2>UAE and Egypt: Same Need, Different Rules</h2>
<p>Running a business in the UAE and Egypt — whether separately or as part of a regional operation — means navigating two different tax systems, two different e-invoicing requirements, and two different VAT rates. Most international accounting software handles neither correctly.</p>

<h2>UAE Accounting Requirements</h2>
<ul>
  <li><strong>VAT rate:</strong> 5% (since January 2018)</li>
  <li><strong>VAT filing:</strong> Quarterly, submitted to the Federal Tax Authority (FTA)</li>
  <li><strong>E-invoicing:</strong> Mandatory rollout in progress — businesses should implement now</li>
  <li><strong>Currency:</strong> AED (UAE Dirham)</li>
  <li><strong>Language:</strong> English is primary for business, Arabic required on tax documents</li>
</ul>

<h2>Egypt Accounting Requirements</h2>
<ul>
  <li><strong>VAT rate:</strong> 14% (standard rate)</li>
  <li><strong>E-invoicing:</strong> ETA (Egyptian Tax Authority) mandate — required for all VAT-registered businesses</li>
  <li><strong>Currency:</strong> EGP (Egyptian Pound)</li>
  <li><strong>Language:</strong> Arabic is required on official documents</li>
  <li><strong>Fiscal year:</strong> Can be calendar year or a 12-month fiscal year starting any month</li>
</ul>

<h2>What Good Multi-Country Accounting Software Should Do</h2>
<p>If your business operates in both UAE and Egypt (or serves clients in both), your accounting software should:</p>
<ul>
  <li>Support both ETA and UAE FTA requirements natively</li>
  <li>Handle multi-currency transactions between AED and EGP</li>
  <li>Generate compliant invoices for each jurisdiction automatically</li>
  <li>Produce financial statements in both Arabic and English</li>
  <li>Separate business entities cleanly if you have separate legal entities</li>
</ul>

<h2>MohasabAI for UAE and Egypt</h2>
<p><strong>MohasabAI</strong> handles both markets in one platform. When you set up a business, you select your country — UAE or Egypt — and the platform automatically applies the correct VAT rate, invoicing format, and tax authority integration. If you're an accounting firm managing clients in both countries, the practice mode lets you manage each client's entity independently from one login.</p>

<p>The AI invoice scanner reads Arabic invoices (common in both markets) with high accuracy, cutting data entry time dramatically for businesses that receive large volumes of supplier invoices.</p>

<h2>Start Free — UAE or Egypt</h2>
<p>MohasabAI offers a 14-day free trial — card required, no charge until the trial ends. Choose your country at setup and get a fully configured accounting environment for your market. <a href="/ae">MohasabAI for UAE</a> · <a href="/eg">MohasabAI for Egypt</a> · <a href="/register">Start your free trial</a>.</p>`,
    },
  },
  // ─── ARABIC-SLUG ARTICLES ───
  {
    slug: "بديل-quickbooks-للشركات-العربية",
    date: "2026-01-15",
    readMinutes: 7,
    category: { ar: "مقارنة برامج", en: "Software Comparison" },
    title: {
      ar: "أفضل بديل لـ QuickBooks للشركات في السعودية ومصر والإمارات",
      en: "Best QuickBooks Alternative for Businesses in Saudi Arabia, Egypt & UAE",
    },
    excerpt: {
      ar: "هل تبحث عن بديل لـ QuickBooks يناسب بيئة العمل العربية؟ نقارن أشهر البدائل ونوضح لماذا برنامج مبني من الأساس للسوق العربي هو الخيار الأفضل.",
      en: "Looking for a QuickBooks alternative built for the Arab business environment? We compare the top options and explain why MENA-native software wins.",
    },
    content: {
      ar: `<h2>لماذا يبحث أصحاب الأعمال العرب عن بديل لـ QuickBooks؟</h2>
<p>QuickBooks الأشهر عالمياً لكنه يعاني من مشاكل جوهرية في السوق العربي: واجهة مترجمة وليست عربية حقيقية، لا يدعم ZATCA أو ETA، وتكلفته مرتفعة بالدولار مع دعم فني بالإنجليزي فقط.</p>
<h2>مقارنة سريعة</h2>
<table><thead><tr><th>الميزة</th><th>QuickBooks</th><th>Zoho Books</th><th>محاسب Ai</th></tr></thead>
<tbody>
<tr><td>واجهة عربية حقيقية</td><td>❌</td><td>جزئي</td><td>✅</td></tr>
<tr><td>فاتورة ZATCA</td><td>❌</td><td>❌</td><td>✅</td></tr>
<tr><td>فاتورة ETA (مصر)</td><td>❌</td><td>❌</td><td>✅</td></tr>
<tr><td>ذكاء اصطناعي لقراءة الفواتير</td><td>❌</td><td>❌</td><td>✅</td></tr>
<tr><td>تجربة مجانية</td><td>30 يوم</td><td>14 يوم</td><td>14 يوم</td></tr>
</tbody></table>
<h2>الخلاصة</h2>
<p>إذا كنت تبحث عن بديل يفهم السوق العربي فعلاً، فإن <strong>محاسب Ai</strong> هو الخيار الأنسب. <a href="/register">جرّبه مجاناً 14 يوماً</a>.</p>`,
      en: `<h2>Why Arab Business Owners Seek a QuickBooks Alternative</h2>
<p>QuickBooks is popular globally but fails Arab users: no native Arabic UI, no ZATCA/ETA compliance, USD-only pricing, English-only support.</p>
<h2>Quick Comparison</h2>
<table><thead><tr><th>Feature</th><th>QuickBooks</th><th>Zoho Books</th><th>MohasabAI</th></tr></thead>
<tbody>
<tr><td>Native Arabic UI</td><td>❌</td><td>Partial</td><td>✅</td></tr>
<tr><td>ZATCA Invoice</td><td>❌</td><td>❌</td><td>✅</td></tr>
<tr><td>ETA Invoice (Egypt)</td><td>❌</td><td>❌</td><td>✅</td></tr>
<tr><td>AI Invoice Reading</td><td>❌</td><td>❌</td><td>✅</td></tr>
<tr><td>Free Trial</td><td>30 days</td><td>14 days</td><td>14 days</td></tr>
</tbody></table>
<h2>Conclusion</h2>
<p>For a QuickBooks alternative that genuinely understands the Arab market, <strong>MohasabAI</strong> is the right choice. <a href="/register">Try it free for 14 days</a>.</p>`,
    },
  },
  {
    slug: "كيف-تحسب-ضريبة-القيمة-المضافة",
    date: "2026-02-01",
    readMinutes: 5,
    category: { ar: "ضرائب", en: "Tax" },
    title: {
      ar: "كيف تحسب ضريبة القيمة المضافة في السعودية ومصر والإمارات",
      en: "How to Calculate VAT in Saudi Arabia, Egypt & UAE",
    },
    excerpt: {
      ar: "دليل عملي لحساب ضريبة القيمة المضافة (15% في السعودية، 14% في مصر، 5% في الإمارات) مع أمثلة عملية على كل حالة.",
      en: "A practical guide to calculating VAT across MENA — 15% in Saudi Arabia, 14% in Egypt, 5% in UAE — with worked examples.",
    },
    content: {
      ar: `<h2>نسب ضريبة القيمة المضافة</h2>
<ul><li><strong>السعودية:</strong> 15%</li><li><strong>مصر:</strong> 14%</li><li><strong>الإمارات:</strong> 5%</li><li><strong>الأردن:</strong> 16%</li><li><strong>البحرين:</strong> 10%</li></ul>
<h2>كيف تحسب الضريبة؟</h2>
<p><strong>الضريبة = السعر قبل الضريبة × نسبة الضريبة</strong></p>
<p>مثال سعودي: 1,000 ريال × 15% = 150 ريال ضريبة → الإجمالي 1,150 ريال</p>
<p>مثال مصري: 5,000 جنيه × 14% = 700 جنيه ضريبة → الإجمالي 5,700 جنيه</p>
<h2>استخراج الضريبة من سعر شامل</h2>
<p>الضريبة = السعر الشامل ÷ (1 + نسبة الضريبة) × نسبة الضريبة</p>
<p>مثال: 1,150 ريال ÷ 1.15 × 0.15 = 150 ريال</p>
<h2>محاسب Ai يحسبها تلقائياً</h2>
<p>محاسب Ai يحسب ضريبة القيمة المضافة على كل فاتورة بناءً على دولتك ويُعدّ الإقرار الضريبي جاهزاً. <a href="/register">جرّبه مجاناً</a>.</p>`,
      en: `<h2>VAT Rates Across MENA</h2>
<ul><li>Saudi Arabia: 15%</li><li>Egypt: 14%</li><li>UAE: 5%</li><li>Jordan: 16%</li><li>Bahrain: 10%</li></ul>
<h2>How to Calculate VAT</h2>
<p>VAT = Pre-tax Price × VAT Rate</p>
<p>Saudi example: SAR 1,000 × 15% = SAR 150 tax → Total SAR 1,150</p>
<p>Egypt example: EGP 5,000 × 14% = EGP 700 tax → Total EGP 5,700</p>
<h2>Extracting VAT from an Inclusive Price</h2>
<p>VAT = Inclusive Price ÷ (1 + Rate) × Rate</p>
<h2>MohasabAI Auto-Calculates VAT</h2>
<p>MohasabAI calculates VAT on every invoice for your country and prepares your periodic return. <a href="/register">Try it free</a>.</p>`,
    },
  },
  {
    slug: "محاسبة-الشركات-الناشئة-دليل-المؤسسين",
    date: "2026-02-15",
    readMinutes: 8,
    category: { ar: "ريادة الأعمال", en: "Entrepreneurship" },
    title: {
      ar: "محاسبة الشركات الناشئة — دليل كامل لكل مؤسس",
      en: "Startup Accounting — A Complete Guide for Every Founder",
    },
    excerpt: {
      ar: "لا تحتاج خبرة محاسبية لإدارة حسابات شركتك الناشئة. هذا الدليل يشرح الأساسيات: دليل الحسابات، القوائم المالية، والأخطاء الشائعة التي تُكلّف الشركات.",
      en: "You don't need accounting expertise to manage your startup's books. This guide covers the essentials: chart of accounts, financial statements, and common costly mistakes.",
    },
    content: {
      ar: `<h2>لماذا تُهمل معظم الشركات الناشئة المحاسبة؟</h2>
<p>المستثمرون يطلبون القوائم المالية قبل أي استثمار. البنوك تطلبها للقروض. ومصلحة الضرائب لا تنتظر. تأجيل المحاسبة هو أحد أكثر الأخطاء تكلفةً في عالم الشركات الناشئة.</p>
<h2>الأساسيات الثلاثة</h2>
<h3>1. دليل الحسابات</h3>
<p>قائمة منظمة بحسابات شركتك: أصول، خصوم، حقوق ملكية، إيرادات، ومصروفات.</p>
<h3>2. القوائم المالية الثلاث</h3>
<ul><li>قائمة الدخل: الإيرادات − المصروفات = الربح أو الخسارة</li><li>الميزانية العمومية: الأصول = الخصوم + حقوق الملكية</li><li>قائمة التدفقات النقدية</li></ul>
<h2>أخطاء شائعة</h2>
<ul><li>❌ خلط الأموال الشخصية بأموال الشركة</li><li>❌ الاعتماد على Excel فقط</li><li>❌ نسيان توفير مبالغ للضرائب</li></ul>
<h2>كيف يُساعدك محاسب Ai؟</h2>
<p>يُعدّ دليل الحسابات تلقائياً، يقرأ فواتيرك بالذكاء الاصطناعي، ويُنشئ القوائم المالية في أي وقت. <a href="/register">ابدأ مجاناً</a>.</p>`,
      en: `<h2>Why Most Startups Neglect Accounting</h2>
<p>Investors demand financials before investing. Banks require them for loans. Tax authorities don't wait. Delaying accounting is one of the most costly startup mistakes.</p>
<h2>The Three Essentials</h2>
<ul><li><strong>Income Statement:</strong> Revenue − Expenses = Profit or Loss</li><li><strong>Balance Sheet:</strong> Assets = Liabilities + Equity</li><li><strong>Cash Flow Statement:</strong> Money in and out</li></ul>
<h2>Common Mistakes</h2>
<ul><li>❌ Mixing personal and business finances</li><li>❌ Relying only on Excel</li><li>❌ Forgetting tax provisions</li></ul>
<h2>How MohasabAI Helps</h2>
<p>Auto-creates your chart of accounts, reads invoices with AI, generates all three statements on demand. <a href="/register">Start free</a>.</p>`,
    },
  },
  {
    slug: "الفرق-بين-المدين-والدائن",
    date: "2026-03-01",
    readMinutes: 5,
    category: { ar: "محاسبة", en: "Accounting" },
    title: {
      ar: "الفرق بين المدين والدائن في المحاسبة — شرح مبسط",
      en: "Debit vs Credit in Accounting — A Simple Explanation",
    },
    excerpt: {
      ar: "يربك الكثير من أصحاب الأعمال الفرق بين المدين والدائن. نشرح الفكرة بأمثلة واقعية من العمليات اليومية — بدون مصطلحات معقدة.",
      en: "Many business owners find debit vs. credit confusing. We explain it with real-world daily transaction examples — no jargon.",
    },
    content: {
      ar: `<h2>القاعدة الذهبية</h2>
<p><strong>مجموع المدين = مجموع الدائن في كل قيد دائماً.</strong></p>
<h2>تأثير المدين والدائن على كل نوع حساب</h2>
<table><thead><tr><th>نوع الحساب</th><th>المدين</th><th>الدائن</th></tr></thead>
<tbody>
<tr><td>الأصول</td><td>زيادة ↑</td><td>نقصان ↓</td></tr>
<tr><td>الخصوم</td><td>نقصان ↓</td><td>زيادة ↑</td></tr>
<tr><td>الإيرادات</td><td>نقصان ↓</td><td>زيادة ↑</td></tr>
<tr><td>المصروفات</td><td>زيادة ↑</td><td>نقصان ↓</td></tr>
</tbody></table>
<h2>أمثلة</h2>
<p>بيع نقدي 500 ريال: مدين النقدية 500 / دائن الإيرادات 500</p>
<p>شراء معدات بالآجل 2,000 ريال: مدين المعدات 2,000 / دائن الدائنون 2,000</p>
<p>دفع إيجار 1,500 ريال: مدين مصروف الإيجار 1,500 / دائن النقدية 1,500</p>
<h2>محاسب Ai يتكفل بالقيود تلقائياً</h2>
<p>الذكاء الاصطناعي يقترح القيود الصحيحة وأنت تراجع فقط. <a href="/register">جرّبه مجاناً</a>.</p>`,
      en: `<h2>The Golden Rule</h2>
<p><strong>Total Debits = Total Credits in every entry, always.</strong></p>
<h2>Effect on Each Account Type</h2>
<table><thead><tr><th>Account Type</th><th>Debit</th><th>Credit</th></tr></thead>
<tbody>
<tr><td>Assets</td><td>Increase ↑</td><td>Decrease ↓</td></tr>
<tr><td>Liabilities</td><td>Decrease ↓</td><td>Increase ↑</td></tr>
<tr><td>Revenue</td><td>Decrease ↓</td><td>Increase ↑</td></tr>
<tr><td>Expenses</td><td>Increase ↑</td><td>Decrease ↓</td></tr>
</tbody></table>
<h2>Examples</h2>
<p>Cash sale SAR 500: Debit Cash 500 / Credit Revenue 500</p>
<p>Buy equipment on credit SAR 2,000: Debit Equipment 2,000 / Credit Payable 2,000</p>
<p>Pay rent SAR 1,500: Debit Rent Expense 1,500 / Credit Cash 1,500</p>
<h2>MohasabAI Suggests the Right Entries</h2>
<p>The AI proposes journal entries automatically — you just review and confirm. <a href="/register">Try it free</a>.</p>`,
    },
  },
  {
    slug: "كيفية-عمل-ميزانية-للشركة",
    date: "2026-03-15",
    readMinutes: 6,
    category: { ar: "تخطيط مالي", en: "Financial Planning" },
    title: {
      ar: "كيفية عمل ميزانية للشركة — دليل عملي خطوة بخطوة",
      en: "How to Create a Business Budget — A Practical Step-by-Step Guide",
    },
    excerpt: {
      ar: "الميزانية التشغيلية هي خارطة الطريق المالية لشركتك. نشرح كيف تبني ميزانية واقعية خطوة بخطوة لأي حجم عمل.",
      en: "A business budget is your financial roadmap. We walk you through building a realistic budget step by step for any business size.",
    },
    content: {
      ar: `<h2>لماذا الشركات الصغيرة تحتاج ميزانية أكثر من الكبيرة؟</h2>
<p>هامش الخطأ لدى الشركات الصغيرة أضيق. بدون ميزانية، لا تعرف متى ستنفد السيولة ولا ما هو الحد الأدنى للمبيعات لتغطية التكاليف.</p>
<h2>الخطوات الست</h2>
<p><strong>1.</strong> اجمع بيانات 12 شهراً الماضية أو استخدم تقديرات السوق.</p>
<p><strong>2.</strong> حدد التكاليف الثابتة: إيجار، رواتب، اشتراكات.</p>
<p><strong>3.</strong> قدّر التكاليف المتغيرة: تكلفة البضاعة، تسويق، عمالة إضافية.</p>
<p><strong>4.</strong> احسب نقطة التعادل = التكاليف الثابتة ÷ هامش المساهمة للوحدة.</p>
<p><strong>5.</strong> ضع 3 سيناريوهات: متفائل، واقعي، متحفظ.</p>
<p><strong>6.</strong> راجع شهرياً وقارن الفعلي بالمخطط.</p>
<h2>كيف يُساعدك محاسب Ai؟</h2>
<p>يُعدّ تقارير الإيرادات والمصروفات الشهرية تلقائياً لمقارنة الأداء بأهدافك. <a href="/register">ابدأ مجاناً</a>.</p>`,
      en: `<h2>Why Small Businesses Need Budgets More</h2>
<p>Their margin for error is smallest. Without a budget, you don't know when cash runs out or the minimum sales to cover costs.</p>
<h2>Six Steps</h2>
<p><strong>1.</strong> Gather 12 months of data or market-based estimates.</p>
<p><strong>2.</strong> Identify fixed costs: rent, core salaries, subscriptions.</p>
<p><strong>3.</strong> Estimate variable costs: COGS, marketing, extra labor.</p>
<p><strong>4.</strong> Calculate break-even = Fixed Costs ÷ Contribution Margin Per Unit.</p>
<p><strong>5.</strong> Build 3 scenarios: optimistic, realistic, conservative.</p>
<p><strong>6.</strong> Review monthly — actual vs. planned.</p>
<h2>How MohasabAI Helps</h2>
<p>Auto-generates monthly revenue and expense reports so you can track actual vs. target at any time. <a href="/register">Start free</a>.</p>`,
    },
  },
];