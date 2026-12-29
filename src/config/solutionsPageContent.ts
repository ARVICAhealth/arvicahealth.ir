import type { IndustryId } from './solutionsConfig';

/** Extra copy for the /solutions/ page ("Four Islands", concept C, 2026-12-21).
 *  Challenges, paths, modules and benefits come from INDUSTRY_SOLUTIONS in solutionsConfig.ts.
 *  Guardrails: no metrics or customer claims; everything is configured after a needs assessment;
 *  sensitive steps keep human confirmation. */

export interface SolutionsIndustryExtra {
  /** Short label shown on the island chip */
  islandLabel: string;
  /** One-paragraph explanation for the explorer panel */
  intro: string;
  /** Agent roles worth reviewing for this kind of center (from the Products page) */
  agentRoles: string[];
}

export const SOLUTIONS_PAGE_HERO = {
  kicker: 'راهکارهای آرویکا',
  title: 'راهکارهای پذیرش و پیگیری',
  titleAccent: 'برای آزمایشگاه و کلینیک',
  lede:
    'تیم پذیرش چطور می‌تواند به سؤال‌های تکراری مراجعان پاسخ دهد و درخواست‌ها را پیگیری کند؟ نوع مرکز خود را انتخاب کنید تا مسیر پیشنهادی آرویکا را برای آزمایشگاه، بیمارستان، کلینیک یا شبکه چندمرکزی ببینید.',
  primaryCta: 'مرکز خود را انتخاب کنید',
  secondaryCta: 'درخواست دمو',
  mapHint: 'روی هر جزیره بزنید',
};

export const SOLUTIONS_INDUSTRY_EXTRA: Record<IndustryId, SolutionsIndustryExtra> = {
  'diagnostic-labs': {
    islandLabel: 'آزمایشگاه تشخیصی',
    intro:
      'در آزمایشگاه‌های مستقل، بیشترین فشار معمولاً روی پذیرش، پیگیری جواب‌ها و پاسخ به سؤال‌های تکراری مراجعان است. آرویکا این بخش‌ها را در یک مسیر دیجیتال قابل پیکربندی کنار هم می‌گذارد تا تیم وقت بیشتری برای کار تخصصی داشته باشد.',
    agentRoles: ['دستیار مراجع', 'دستیار پذیرش', 'دستیار کارشناس آزمایشگاه'],
  },
  hospitals: {
    islandLabel: 'بیمارستان',
    intro:
      'در بیمارستان، آزمایشگاه با بخش‌های بستری، پرستاری و اورژانس در ارتباط دائمی است. تمرکز ما بر شناخت همین ارتباط‌ها و طراحی مسیری است که در آن دسترسی‌ها، مسئولیت‌ها و مرحله‌های نیازمند تأیید انسانی روشن باشند.',
    agentRoles: ['دستیار کارشناس آزمایشگاه', 'دستیار مدیر'],
  },
  clinics: {
    islandLabel: 'کلینیک و مرکز درمانی',
    intro:
      'کلینیک‌ها با صف پذیرش، درخواست‌های پراکنده پزشکان و پیگیری تلفنی مراجعان روبه‌رو هستند. درگاه دیجیتال و دستیارهای پذیرش و مراجع، پس از بررسی تناسب، می‌توانند بخشی از این کارهای تکراری را سبک‌تر کنند.',
    agentRoles: ['دستیار مراجع', 'دستیار پذیرش'],
  },
  'lab-networks': {
    islandLabel: 'شبکه آزمایشگاهی',
    intro:
      'در شبکه‌های چندمرکزی، هر شعبه شیوه کار خودش را دارد. پیکربندی مرحله‌ای کمک می‌کند نیاز هر مرکز و کل شبکه با هم دیده شود و گردش اطلاعات بر اساس مجوزهای تعریف‌شده پیش برود.',
    agentRoles: ['دستیار مدیر', 'دستیار پذیرش'],
  },
};

export const SOLUTIONS_EXPLORER_COPY = {
  kicker: 'کاوشگر راهکار',
  title: 'مرکز شما کدام است؟',
  todayLabel: 'امروز',
  arvicaLabel: 'با آرویکا',
  modulesLabel: 'ماژول‌های مرتبط',
  agentsLabel: 'نقش‌های دستیار برای بررسی',
  note: 'نمونه مفهومی؛ ماژول‌ها و نقش‌ها پس از نیازسنجی و بر اساس طرح انتخاب می‌شوند.',
};

export const SOLUTIONS_STEPS = {
  kicker: 'شیوه همکاری',
  title: 'از نیاز تا راه‌اندازی، در سه گام',
  steps: [
    {
      id: 'discover',
      icon: 'dna' as const,
      title: 'شناخت گردش‌کار',
      text: 'در یک گفت‌وگوی نیازسنجی، مسیر فعلی پذیرش، نمونه، گزارش و ارتباط با مراجع را با هم مرور می‌کنیم و نقاطی را که فشار بیشتری دارند مشخص می‌کنیم.',
    },
    {
      id: 'configure',
      icon: 'layers' as const,
      title: 'پیکربندی ماژول‌ها و نقش‌ها',
      text: 'ماژول‌های پلتفرم و نقش دستیارهای هوشمند بر اساس همان نیاز انتخاب می‌شوند؛ دسترسی‌ها و مرحله‌های نیازمند تأیید انسانی از ابتدا تعریف می‌شوند.',
    },
    {
      id: 'launch',
      icon: 'review' as const,
      title: 'راه‌اندازی مرحله‌ای و بازبینی',
      text: 'راه‌اندازی گام‌به‌گام انجام می‌شود تا تیم با مسیر جدید هماهنگ شود و تنظیمات بر اساس بازخورد واقعی همان مجموعه اصلاح شوند.',
    },
  ],
};

export const SOLUTIONS_PRINCIPLES = [
  { id: 'human', title: 'تأیید انسانی', text: 'گام‌های حساس با تأیید تیم شما انجام می‌شوند.' },
  { id: 'access', title: 'دسترسی تعریف‌شده', text: 'هر دستیار فقط در محدوده‌ای که تعیین می‌کنید کار می‌کند.' },
  { id: 'fit', title: 'متناسب، نه یکسان', text: 'پیکربندی بر اساس نیاز هر مرکز، نه یک بسته ثابت.' },
];

export const SOLUTIONS_BENEFITS_COPY = {
  kicker: 'آنچه می‌توان انتظار داشت',
  titlePrefix: 'فرصت‌های قابل بررسی برای',
  note: 'این موارد فرصت‌هایی برای بررسی در نیازسنجی‌اند، نه نتیجه تضمین‌شده.',
};

export const SOLUTIONS_CTA = {
  title: 'مسیر مرکز شما از کجا شروع می‌شود؟',
  text: 'در یک گفت‌وگوی کوتاه، گردش‌کار فعلی شما را مرور می‌کنیم و نقطه شروع مناسب را با هم پیدا می‌کنیم.',
  primary: 'درخواست دمو',
  secondary: 'مشاوره رایگان',
};
