// @ts-nocheck
'use client'
/* Ported from the Figma Make design (App.vue). Markup and styles are kept identical to the design; edit with care. */
/* eslint-disable */
import { Fragment, type ReactNode } from 'react'
import { ref, elRef, computed, watch, watchEffect, onMounted, onBeforeUnmount, onUnmounted, nextTick, reactive, shallowRef, useRoute, useRouter, RouterLink, Dyn, Transition, cx, sx, vb, vfor, ds } from './vue-compat'
import { useSiteIndex, useSiteContent, useHomeMedia } from './site-data'
import './App.css'
import HomeMedia from './HomeMedia'
import { CountUp } from './Motion'
import { nbLines, nbShare, nbPct, nbPerDay, nbDay } from './budget-figures'

/* Security-print geometry retained for the budget and Minister sections. */
const guillocheRing = (r0: number, amp: number, freq: number, phase: number, n = 720) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n * Math.PI * 2;
    const r = r0 + amp * Math.sin(freq * t + phase);
    d += (i ? 'L' : 'M') + (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1);
  }
  return d + 'Z';
};
/* Banknote language: horizontal guilloche bands (budget note, footer edge) */

/* Banknote language: horizontal guilloche bands (budget note, footer edge) */
const guillocheBand = (count: number, w: number, h: number, amp: number, freq: number) => Array.from({
  length: count
}, (_, k) => {
  let d = '';
  for (let i = 0; i <= 260; i++) {
    const x = i / 260 * w;
    const p = x / w * Math.PI * 2;
    const y = h / 2 + amp * Math.sin(p * freq + k * 0.42) + amp * 0.32 * Math.sin(p * freq * 3.1 + k * 0.84);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
});

const noteWaves = guillocheBand(14, 600, 200, 44, 2);
/* Banknote language II: corner rosette */

/* Banknote language II: corner rosette */
const cornerRose = Array.from({
  length: 9
}, (_, k) => guillocheRing(150, 16, 18, k * Math.PI / 4.5)).concat(Array.from({
  length: 7
}, (_, k) => guillocheRing(215, 12, 30, k * Math.PI / 3.5)));
/* Minister portrait: banknote-style oval vignette */

/* Minister portrait: banknote-style oval vignette */
export const mmOval = [...Array.from({
  length: 6
}, (_, k) => ({
  d: guillocheRing(326, 7, 40, k * Math.PI / 3),
  c: 'o1'
})), ...Array.from({
  length: 7
}, (_, k) => ({
  d: guillocheRing(366, 12, 24, k * Math.PI / 3.5),
  c: 'o2'
}))];

export const mmUnder = guillocheBand(8, 1600, 640, 110, 2);

const mmRose = [...Array.from({
  length: 8
}, (_, k) => guillocheRing(560, 34, 18, k * Math.PI / 4, 900))];

const LOGO = '/images/mof-logo.png';

type Language = 'EN' | 'AM' | 'OR';

// Amharic and Afaan Oromo only translate the menu so far; hidden until full translations exist.
const showLanguages = false;

const languages: {
  code: Language;
  label: string;
}[] = [{
  code: 'EN',
  label: 'EN'
}, {
  code: 'AM',
  label: 'አማ'
}, {
  code: 'OR',
  label: 'OR'
}];

type HeaderLink = {
  title: string;
  path: string;
};

type HeaderSection = {
  title: string;
  links: HeaderLink[];
};

type HeaderGroup = {
  id: string;
  title: string;
  path: string;
  overview: string;
  sections: HeaderSection[];
};

const headerGroups: HeaderGroup[] = [{
  id: 'about',
  title: 'About the Ministry',
  path: '/ministry-en/',
  overview: 'Ministry overview',
  sections: [{
    title: 'The Ministry',
    links: [{
      title: 'About Us',
      path: '/ministry-en/about-ministry/'
    }, {
      title: 'Our Structure',
      path: '/ministry-en/our-structure/'
    }, {
      title: 'Our Directorates',
      path: '/ministry-en/directorates/'
    }]
  }, {
    title: 'Leadership',
    links: [{
      title: 'Message from the Minister',
      path: '/minister-message/'
    }, {
      title: 'Minister & State Ministers',
      path: '/ministers/'
    }, {
      title: 'State Minister — Fiscal Policy & Public Finance',
      path: '/ministers/state-minister-of-fiscal-policy-and-public-finance/'
    }, {
      title: 'State Minister — Economic Cooperation',
      path: '/ministers/state-minister-of-finance-for-economic-cooperation/'
    }]
  }]
}, {
  id: 'finance',
  title: 'Budget & Finance',
  path: '/resources/',
  overview: 'View all publications',
  sections: [{
    title: 'Public Finance',
    links: [{
      title: 'Budget Documents',
      path: '/resources/budget/'
    }, {
      title: 'Public Debt & Bulletins',
      path: '/resources/bulletin/'
    }, {
      title: 'Government Accounts',
      path: '/resources/government-account/'
    }, {
      title: 'Tax Policy',
      path: '/resources/tax-policy/'
    }, {
      title: 'Proclamations',
      path: '/resources/proclamation/'
    }, {
      title: 'Investment laws',
      path: '/resources/investment-laws/'
    }]
  }, {
    title: 'Documents',
    links: [{
      title: 'Directorate Documents',
      path: '/resources/directorate-resource/'
    }]
  }]
}, {
  id: 'programmes',
  title: 'Programmes & Reforms',
  path: '/programmes-projects/',
  overview: 'View all programmes',
  sections: [{
    title: 'Programmes',
    links: [{
      title: 'Climate Resilient Green Economy (CRGE)',
      path: '/programmes-projects/crge-facility/'
    }, {
      title: 'Public–Private Partnerships (PPP)',
      path: '/programmes-projects/ppp/'
    }, {
      title: 'Integrated Financial Management Information System (IFMIS)',
      path: '/programmes-projects/ifmis/'
    }, {
      title: 'Financial Transparency & Accountability (FTA)',
      path: '/programmes-projects/fta/'
    }, {
      title: 'Channel One Programme',
      path: '/programmes-projects/channel-one-program-coordinating-directorate/'
    }]
  }, {
    title: 'Reforms & Programme Documents',
    links: [{
      title: 'Homegrown Economic Reform',
      path: '/reform/'
    }, {
      title: 'Financial Transparency & Accountability Resources',
      path: '/resources/fta-resource/'
    }, {
      title: 'Response, Recovery & Resilience Resources',
      path: '/resources/response-recovery-resilience-for-conflict-affected-communities-in-ethiopia/'
    }]
  }]
}, {
  id: 'laws',
  title: 'Laws & Directives',
  path: '/mof-directive/',
  overview: 'View all directives',
  sections: [{
    title: 'Laws & Tax',
    links: [{
      title: 'Tax Directives',
      path: '/mof-directive/tax-directive/'
    }, {
      title: 'Customs Directives',
      path: '/mof-directive/customs-directive/'
    }, {
      title: 'Investment Incentives',
      path: '/mof-directive/investment-incentive/'
    }]
  }, {
    title: 'Administration & Procurement',
    links: [{
      title: 'Financial Administration',
      path: '/mof-directive/financial-administration/'
    }, {
      title: 'Public Procurement',
      path: '/mof-directive/public-procurement/'
    }, {
      title: 'PPP Directives',
      path: '/mof-directive/ppp/'
    }]
  }]
}, {
  id: 'media',
  title: 'News & Media',
  path: '/press-media/',
  overview: 'View all news & media',
  sections: [{
    title: 'Updates',
    links: [{
      title: 'News',
      path: '/press-media/news/'
    }]
  }, {
    title: 'Media',
    links: [{
      title: 'Photo Gallery',
      path: '/press-media/photo-gallery/'
    }, {
      title: 'Videos',
      path: '/press-media/video/'
    }]
  }]
}];

const translatedNavigation = {
  AM: ['ስለ ሚኒስቴሩ', 'በጀትና ፋይናንስ', 'ፕሮግራሞችና ማሻሻያዎች', 'ሕጎችና መመሪያዎች', 'ዜናና ሚዲያ'],
  OR: ['Waa’ee Ministeerichaa', 'Baajataa fi Faayinaansii', 'Sagantaalee fi Fooyya’iinsa', 'Seerotaa fi Qajeelfamoota', 'Oduu fi Miidiyaa']
};

const normalizedNavPath = (path: string) => path.replace(/\/+$/, '') || '/';

function fullImage(url: string) {
  return url.replace('/filer_public_thumbnails/', '/').replace(/__\d+x\d+.*$/, '');
}

/* Budget at a glance — FY 2019 E.C. (2026/27). Total approved 7 July 2026; breakdown from the June 2026 budget proposal. */
const stats = [{
  label: 'Total budget',
  value: '2.34 tn',
  delta: '+21.3% on FY 2018 E.C.'
}, {
  label: 'Tax revenue target',
  value: '1.49 tn',
  delta: '+36%'
}, {
  label: 'Capital spending',
  value: '568.2 bn',
  delta: '+36.8%'
}, {
  label: 'Regional subsidies',
  value: '520.6 bn',
  delta: '+19.1%'
}, {
  label: 'Debt service',
  value: '542.1 bn',
  delta: '30% of federal spending'
}];

const tasks = [{
  title: 'Budget documents',
  description: 'Proclamations, budget speeches and performance reviews',
  path: '/resources/budget/',
  icon: 'doc'
}, {
  title: 'Directives & laws',
  description: 'MoF directives, tax laws and PPP regulations',
  path: '/mof-directive/',
  icon: 'shield'
}, {
  title: 'Tenders & bids',
  description: 'Open procurement notices and expressions of interest',
  path: '/bid/',
  icon: 'building'
}, {
  title: 'Treasury & debt',
  description: 'Government accounts, T-bill auctions and the debt bulletin',
  path: '/resources/government-account/',
  icon: 'calendar'
}, {
  title: 'Vacancies',
  description: 'Careers at the Ministry and its programmes',
  path: '/vacancies/',
  icon: 'briefcase'
}, {
  title: 'Complaints & feedback',
  description: 'Contact a directorate or submit a complaint',
  path: '/contact/',
  icon: 'chat'
}];

function shortDate(date: string) {
  return date.replace('Sept.', 'Sep').replace('.', '');
}

const resourceFilters = ['All', 'Budget', 'Reports', 'Directives'];

const DOC_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const docAdded = (iso: string) => {
  const [y, m, day] = iso.split('-').map(Number);
  return day + ' ' + DOC_MONTHS[m - 1] + ' ' + y;
};

// Budget at a glance — FY 2019 E.C. (2026/27), figures as announced at approval (7 July 2026)
const budgetLines = [{
  key: 'rec',
  label: 'Recurrent Expenditure',
  note: 'Salaries, operations and debt service',
  amount: '1.24',
  unit: 'trn',
  share: 52.86,
  tone: 'navy'
}, {
  key: 'cap',
  label: 'Capital Expenditure',
  note: 'Investment in infrastructure and public assets',
  amount: '568.3',
  unit: 'bn',
  share: 24.29,
  tone: 'blue'
}, {
  key: 'reg',
  label: 'Subsidy Appropriation to Regions',
  note: 'Transfers to regions and city administrations',
  amount: '520.6',
  unit: 'bn',
  share: 22.25,
  tone: 'gold'
}, {
  key: 'sdg',
  label: 'Support for Achievement of Sustainable Development Goals',
  note: 'Sustainable Development Goals',
  amount: '14.0',
  unit: 'bn',
  share: 0.6,
  tone: 'bronze'
}];

const budgetPct = (s: number) => s < 1 ? '<1%' : Math.round(s) + '%';

// Drill-down: what each part of the budget pays for (per-day = annual ÷ 365)
const budgetMore: Record<string, {
  perDay: string;
  about: string;
  inner?: {
    label: string;
    amount: string;
    share: number;
  }[];
}> = {
  rec: {
    perDay: 'ETB 3.4 billion',
    about: 'Pays the running costs of the federal government: civil-service salaries, the operations of ministries and agencies, and interest and repayments on public debt.'
  },
  cap: {
    perDay: 'ETB 1.6 billion',
    about: 'Builds long-lasting public assets such as roads, power, water and irrigation schemes and public buildings, which keep serving citizens for years after they are paid for.'
  },
  reg: {
    perDay: 'ETB 1.4 billion',
    about: 'Transferred from the federal government to regional states and city administrations, which decide how to spend it on local services such as schools, health posts and roads.'
  },
  sdg: {
    perDay: 'ETB 38 million',
    about: 'Dedicated funding directed at Ethiopia’s Sustainable Development Goals targets.'
  }
};

let bgtObserver: IntersectionObserver | null = null;

// Ethiopian calendar (E.C.) labels
const EC_MONTHS = ['Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];

const GC_MON: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11
};

function ecDate(input?: string) {
  if (!input) return '';
  const s = String(input).trim();
  let d: Date | null = null;
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const mdy = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/);
  const dmy = s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/);
  if (iso) d = new Date(Date.UTC(+iso[1], +iso[2] - 1, +iso[3]));else if (mdy && GC_MON[mdy[1].slice(0, 3).toLowerCase()] !== undefined) d = new Date(Date.UTC(+mdy[3], GC_MON[mdy[1].slice(0, 3).toLowerCase()], +mdy[2]));else if (dmy && GC_MON[dmy[2].slice(0, 3).toLowerCase()] !== undefined) d = new Date(Date.UTC(+dmy[3], GC_MON[dmy[2].slice(0, 3).toLowerCase()], +dmy[1]));
  if (!d || isNaN(d.getTime())) return '';
  const jdn = Math.floor(d.getTime() / 86400000) + 2440588;
  const r = (jdn - 1723856) % 1461;
  const n = r % 365 + 365 * Math.floor(r / 1460);
  const year = 4 * Math.floor((jdn - 1723856) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  return EC_MONTHS[Math.floor(n / 30)] + ' ' + (n % 30 + 1) + ', ' + year + ' E.C.';
}

const quickLinks = [{
  title: 'Budget documents',
  description: 'Proclamations, speeches and data tables',
  path: '/resources/budget/'
}, {
  title: 'Directives & laws',
  description: 'Regulations, directives and guidelines',
  path: '/mof-directive/'
}, {
  title: 'Tenders & bids',
  description: 'Open procurement notices',
  path: '/bid/'
}, {
  title: 'Public debt',
  description: 'Debt bulletins and T-bill calendars',
  path: '/resources/bulletin/'
}];
/* National budget section — amounts from the 2019 E.C. Federal Government Budget Proclamation, Article 2 (in billion birr) */

/* National budget section — amounts from the 2019 E.C. Federal Government Budget Proclamation, Article 2 (in billion birr) */
/* Latest news — editorial display headlines; destinations, images and dates come from the existing articles */

/* Latest news — editorial display headlines; destinations, images and dates come from the existing articles */
const NW_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function nwDate(input?: string) {
  const s = String(input || '').trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const mdy = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/);
  const dmy = s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})/);
  let y = 0,
    m = -1,
    day = 0;
  if (iso) {
    y = +iso[1];
    m = +iso[2] - 1;
    day = +iso[3];
  } else if (mdy) {
    y = +mdy[3];
    m = GC_MON[mdy[1].slice(0, 3).toLowerCase()] ?? -1;
    day = +mdy[2];
  } else if (dmy) {
    y = +dmy[3];
    m = GC_MON[dmy[2].slice(0, 3).toLowerCase()] ?? -1;
    day = +dmy[1];
  }
  return m >= 0 ? day + ' ' + NW_MONTHS[m] + ' ' + y : shortDate(s);
}
/* Display treatments for stories, matched by a fragment of the article path; any other story falls back to its original title */

/* Display treatments for stories, matched by a fragment of the article path; any other story falls back to its original title */
const NW_DISPLAY: {
  find: string;
  cat: string;
  title?: string;
  highlight?: string;
  summary?: string;
}[] = [{
  find: 'world-bank-agree-to-strengthen',
  cat: 'Development partners',
  title: 'Ethiopia and the World Bank strengthen partnership for private sector-led growth',
  highlight: 'private sector-led growth',
  summary: 'The Minister of Finance and the Governor of the National Bank of Ethiopia met the World Bank’s Managing Director of Operations on strengthening the strategic partnership.'
}, {
  find: 'horn-of-africa-initiative',
  cat: 'Regional cooperation',
  title: 'Strengthening regional integration across the Horn of Africa',
  highlight: 'regional integration',
  summary: 'The Minister of Finance reaffirms Ethiopia’s commitment to regional cooperation at the Horn of Africa Initiative meeting.'
}, {
  find: 'fifth-review-of-the-extended-credit-facility',
  cat: 'Economic reform',
  title: 'IMF reaches staff-level agreement on the fifth review of Ethiopia’s Extended Credit Facility'
}, {
  find: 'ifad14',
  cat: 'Development',
  title: 'Ethiopia calls for greater financing for rural transformation'
}, {
  find: 'italy-sign-5-million',
  cat: 'Partnerships',
  title: 'Ethiopia and Italy sign €5 million riverside development agreement'
}, {
  find: 'wto-accession-and-afcfta',
  cat: 'Trade & reform',
  title: 'Advancing WTO accession and AfCFTA implementation'
}];

const nwDisplay = (article: {
  path: string;
  title: string;
}) => NW_DISPLAY.find(x => article.path.includes(x.find)) || {
  find: '',
  cat: 'News',
  title: article.title
};

const nwHasPhoto = (article: {
  image?: string;
}) => !!article.image && !/logo/i.test(article.image);

const topTasks = [{
  title: 'Budget documents',
  path: '/resources/budget/',
  icon: 'doc'
}, {
  title: 'Directives & laws',
  path: '/mof-directive/',
  icon: 'shield'
}, {
  title: 'Tenders & bids',
  path: '/bid/',
  icon: 'building'
}, {
  title: 'Treasury & debt',
  path: '/resources/government-account/',
  icon: 'calendar'
}, {
  title: 'Vacancies',
  path: '/vacancies/',
  icon: 'briefcase'
}, {
  title: 'Contact & complaints',
  path: '/contact/',
  icon: 'chat'
}];

const ministers = [{
  name: 'H.E. Fitsum Assefa (PhD)',
  role: 'Minister of Finance',
  image: '/img/nafir.et/wp-content/uploads/2026/10/fitsum-assefa.jpg',
  path: '/ministers/'
}, {
  name: 'H.E. Fikadu Horeta',
  role: 'State Minister, Fiscal Policy and Public Finance',
  image: '/img/www.mofed.gov.et/media/filer_public/e5/b6/e5b64077-a689-4f5b-be53-b56095de7746/photo_2026-04-29_15-57-05.jpg',
  path: '/ministers/state-minister-of-fiscal-policy-and-public-finance/'
}, {
  name: 'H.E. Tiguist Fisseha',
  role: 'State Minister, Economic Cooperation',
  image: '/img/nafir.et/wp-content/uploads/2026/10/Tigist.png',
  path: '/ministers/state-minister-of-finance-for-economic-cooperation/'
}];

// Search

export default function App({ children }: { children?: ReactNode }) {
const official = useSiteIndex()
const homeMedia = useHomeMedia()
const route = useRoute();

const router = useRouter();

const language = ref<Language>('EN');
// Amharic and Afaan Oromo only translate the menu so far; hidden until full translations exist.

const navigation = computed(() => headerGroups.map((group, index) => ({
  ...group,
  title: language.value === 'EN' ? group.title : translatedNavigation[language.value][index]
})));

const currentNavigationId = computed(() => {
  const path = normalizedNavPath(route.path);
  const candidates = headerGroups.flatMap(group => [group.path, ...group.sections.flatMap(section => section.links.map(link => link.path))].map(link => ({
    id: group.id,
    path: normalizedNavPath(link)
  })));
  const exact = candidates.find(candidate => candidate.path === path);
  if (exact) return exact.id;
  if (path.startsWith('/blog/')) return 'media';
  return candidates.filter(candidate => path.startsWith(candidate.path + '/')).sort((a, b) => b.path.length - a.path.length)[0]?.id ?? null;
});

const activeMenu = ref<string | null>(null);

const menuOpen = ref(false);

async function openNavigation(id: string) {
  activeMenu.value = id;
  await nextTick();
  document.getElementById('submenu-' + id)?.querySelector<HTMLAnchorElement>('a')?.focus();
}

function closeNavigation(restoreFocus = false) {
  const target = menuOpen.value ? 'main-navigation-toggle' : 'nav-trigger-' + activeMenu.value;
  activeMenu.value = null;
  menuOpen.value = false;
  if (restoreFocus) document.getElementById(target)?.focus();
}

function handleNavigationFocusOut(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) activeMenu.value = null;
}

watch(() => route.fullPath, () => {
  menuOpen.value = false;
  activeMenu.value = null;
});

function handleOutsideClick(event: PointerEvent) {
  if (!(event.target as HTMLElement).closest('.nav-group')) activeMenu.value = null;
}

const isScrolled = ref(false);

function handleScroll() {
  isScrolled.value = window.scrollY > 24;
}

watch(() => route.fullPath, () => nextTick(handleScroll));

onMounted(() => {
  handleScroll();
  window.addEventListener('scroll', handleScroll, {
    passive: true
  });
  window.addEventListener('resize', handleScroll, {
    passive: true
  });
  document.addEventListener('pointerdown', handleOutsideClick);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll);
  window.removeEventListener('resize', handleScroll);
  document.removeEventListener('pointerdown', handleOutsideClick);
});

const officialDocuments = official.documents;

const complaintUrl = official.documents.find(document => document.title.toLowerCase().includes('complaint'))?.url;

function findDocument(fragment: string) {
  return official.documents.find(document => document.url.toLowerCase().includes(fragment.toLowerCase()))?.url;
}

function findArticle(fragment: string) {
  return official.articles.find(article => article.title.toLowerCase().includes(fragment.toLowerCase()));
}

/* Budget at a glance — FY 2019 E.C. (2026/27). Total approved 7 July 2026; breakdown from the June 2026 budget proposal. */

const leadArticle = official.articles[0];

const newsList = [{
  article: findArticle('Horn of Africa'),
  tag: 'Regional'
}, {
  article: findArticle('IFAD14'),
  tag: 'Development'
}, {
  article: findArticle('Italy'),
  tag: 'Partnerships'
}, {
  article: findArticle('WTO'),
  tag: 'Trade'
}].filter(item => item.article) as {
  article: typeof official.articles[number];
  tag: string;
}[];

const milestones = [{
  when: '3 Jun 2026',
  title: 'IMF fifth review — staff-level agreement',
  text: 'US$3.4 bn Extended Credit Facility; about US$468 m on Board approval.',
  path: findArticle('IMF Reaches Staff Level')?.path
}, {
  when: '29 Jun 2026',
  title: 'Agreement in principle with bondholders',
  text: 'Principal financial terms for the US$1 bn 6.625% Notes due 2024.',
  path: findArticle('agreement in principle')?.path
}, {
  when: '20 Aug 2026',
  title: 'Comparability of treatment confirmed',
  text: 'Official Creditor Committee assessment of the Eurobond terms found favourable.',
  path: findArticle('favourable Comparability')?.path
}];

const resourceFilter = ref('All');

const publications = [{
  title: 'FY 2019 E.C. Federal Budget Proclamation — Part One',
  meta: 'Budget · English',
  type: 'Budget',
  format: 'PDF',
  added: '2026-07-24',
  url: findDocument('proclamation_part_one') || findDocument('Part One')
}, {
  title: 'FY 2019 E.C. Federal Budget Proclamation — Part Two',
  meta: 'Budget · Data tables',
  type: 'Budget',
  format: 'XLSX',
  added: '2026-07-14',
  url: officialDocuments.find(d => d.title.includes('Part Two'))?.url
}, {
  title: 'Macroeconomic Structural Reform Report',
  meta: 'Economic reform · English',
  type: 'Reports',
  format: 'PDF',
  added: '2026-05-05',
  url: findDocument('macroeconomic__structural')
}, {
  title: 'Mid-Year Review 2025/26',
  meta: 'Budget performance · English',
  type: 'Reports',
  format: 'PDF',
  added: '2026-04-29',
  url: findDocument('mid_year_review_2025')
}, {
  title: 'Directive No. 1125/2018 — Salaries for temporary staff on partner-funded projects',
  meta: 'Directive · Amharic',
  type: 'Directives',
  format: 'PDF',
  added: '2026-03-17',
  url: findDocument('1125')
}, {
  title: 'Ethiopia PIMA and C-PIMA Report',
  meta: 'Public investment · English',
  type: 'Reports',
  format: 'PDF',
  added: '2026-01-14',
  url: officialDocuments.find(d => d.title.includes('PIMA'))?.url
}, {
  title: 'Revised Third Quarter Treasury Bills Auction Calendar',
  meta: 'Treasury · English',
  type: 'Budget',
  format: 'PDF',
  added: '2026-01-02',
  url: officialDocuments.find(d => d.title.includes('Treasuty Bills') || d.title.includes('Treasury Bills'))?.url
}, {
  title: 'Directive No. 1118/2018 — Per diem for partner-funded programmes',
  meta: 'Directive · Amharic',
  type: 'Directives',
  format: 'PDF',
  added: '2025-12-05',
  url: findDocument('1118')
}];

const filteredPublications = computed(() => publications.filter(item => resourceFilter.value === 'All' || item.type === resourceFilter.value).slice(0, 5));

const budgetSpeechUrl = officialDocuments.find(d => d.title.toLowerCase().includes('budget speech'))?.url;

// Budget at a glance — FY 2019 E.C. (2026/27), figures as announced at approval (7 July 2026)

const bgtHot = ref<string | null>(null);
// Drill-down: what each part of the budget pays for (per-day = annual ÷ 365)

const bgtSel = ref('rec');

const bgtSelLine = computed(() => budgetLines.find(l => l.key === bgtSel.value) || budgetLines[0]);

const bgtSelMore = computed(() => budgetMore[bgtSel.value]);

// Budget section: the figure counts up (CountUp), the rule draws and the share bars grow once it scrolls into view
const bgtOn = ref(false);
// Set only when the section starts below the fold, so a visitor never sees the figure jump backwards.
const bgtArmed = ref(false);

onMounted(() => {
  const el = document.getElementById('budget');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!el || !('IntersectionObserver' in window) || reduce || el.getBoundingClientRect().top < window.innerHeight * 0.7) {
    bgtOn.value = true;
    return;
  }
  bgtArmed.value = true;
  bgtObserver = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      bgtOn.value = true;
      bgtObserver?.disconnect();
    }
  }, {
    threshold: 0.3
  });
  bgtObserver.observe(el);
});

onBeforeUnmount(() => bgtObserver?.disconnect());

// Ethiopian calendar (E.C.) labels

const nbSel = ref<string | null>(null);

const nbSelLine = computed(() => nbLines.find(line => line.key === nbSel.value) || null);

const nbToggle = (key: string) => {
  nbSel.value = nbSel.value === key ? null : key;
};
// Clicking anywhere that isn't a category selector (or pressing Esc) returns the panel to the total

// Clicking anywhere that isn't a category selector (or pressing Esc) returns the panel to the total
const nbOutside = (e: MouseEvent) => {
  if (!nbSel.value) return;
  const t = e.target as Element | null;
  if (t && t.closest && t.closest('[aria-controls="nb-total"], .nb-pin')) return;
  nbSel.value = null;
};

const nbEsc = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && nbSel.value) nbSel.value = null;
};

onMounted(() => {
  document.addEventListener('click', nbOutside);
  document.addEventListener('keydown', nbEsc);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', nbOutside);
  document.removeEventListener('keydown', nbEsc);
});

const nwLead = official.articles.find(nwHasPhoto);

const nwFeature = nwLead ? (() => {
  const x = nwDisplay(nwLead);
  const t = x.title || nwLead.title;
  const at = x.highlight ? t.indexOf(x.highlight) : -1;
  return {
    article: nwLead,
    cat: x.cat,
    before: at < 0 ? t : t.slice(0, at),
    highlight: at < 0 ? '' : x.highlight,
    after: at < 0 ? '' : t.slice(at + (x.highlight || '').length),
    summary: x.summary || ''
  };
})() : null;

const nwCards = official.articles.filter(a => nwHasPhoto(a) && a !== nwLead).slice(0, 3).map(article => {
  const x = nwDisplay(article);
  return {
    article,
    cat: x.cat,
    title: x.title || article.title
  };
});
/* Minister's message — the existing excerpt, split only to emphasise two of its own phrases */

/* Minister's message — the existing excerpt, split only to emphasise two of its own phrases */
const mmMessageText = homeMedia.message.excerpt.split(' through a series')[0] + '.';

const mmMessageParts = [{
  t: 'increase productivity and competitiveness',
  k: 'white'
}, {
  t: 'private sector-led growth',
  k: 'gold'
}].reduce((parts, mark) => parts.flatMap(part => {
  if (part.k) return [part];
  const at = part.t.indexOf(mark.t);
  return at < 0 ? [part] : [{
    t: part.t.slice(0, at),
    k: ''
  }, {
    t: mark.t,
    k: mark.k
  }, {
    t: part.t.slice(at + mark.t.length),
    k: ''
  }];
}), [{
  t: mmMessageText,
  k: ''
}]).filter(part => part.t);

// Search
const searchQuery = ref('');

const searchLimit = ref(30);

watch(searchQuery, () => {
  searchLimit.value = 30;
});

const searchDialog = elRef<HTMLDialogElement | null>(null);

const searchInput = elRef<HTMLInputElement | null>(null);

const searchResults = computed(() => [...official.pages.map(page => ({
  title: page.title,
  type: page.group,
  path: page.path,
  url: undefined as string | undefined
})), ...officialDocuments.map(document => ({
  title: document.title,
  type: document.format,
  url: document.url,
  path: undefined as string | undefined
}))].filter(item => item.title.toLowerCase().includes(searchQuery.value.toLowerCase().trim())));

async function openSearch(initial = '') {
  menuOpen.value = false;
  searchQuery.value = initial;
  searchLimit.value = 30;
  searchDialog.value?.showModal();
  await nextTick();
  searchInput.value?.focus();
}

function openResult(item: {
  url?: string;
  path?: string;
}) {
  searchDialog.value?.close();
  if (item.url) {
    window.open(item.url, '_blank', 'noopener,noreferrer');
    return;
  }
  if (item.path) router.push(item.path);
}

function openDoc(url?: string) {
  if (url) window.open(url, '_blank', 'noopener,noreferrer');else openSearch();
}

const decoReady = ref(false);

onMounted(() => {
  decoReady.value = true;
});

  return (<div  className={"mof"} data-v-0d04bfeb=""><a  href={"#main-content"} className={"skip-link"} data-v-0d04bfeb="">{"Skip to main content"}</a><svg  aria-hidden={"true"} xmlns={"http://www.w3.org/2000/svg"} className={"sprite"} data-v-0d04bfeb=""><defs  data-v-0d04bfeb=""><symbol  id={"i-arrow"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M5 12h14m-6-6 6 6-6 6"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-arrow-ur"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M7 17 17 7M9 7h8v8"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-coins"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><ellipse  cx={"12"} cy={"6"} rx={"7"} ry={"2.5"} data-v-0d04bfeb="" /><path  d={"M5 6v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 10v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4M5 14v4c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-4"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-gov"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M12 3.5 3.5 8.5h17z"} data-v-0d04bfeb="" /><path  d={"M4.5 10.5h15M6 10.5v7M10 10.5v7M14 10.5v7M18 10.5v7M4.5 17.5h15M3 20.5h18"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-bridge"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M7 4.5v15M17 4.5v15M2.5 14h19"} data-v-0d04bfeb="" /><path  d={"M2.5 9.5c2.1-.4 3.6-1.6 4.5-3.5M7 6c2.4 6.4 7.6 6.4 10 0M17 6c.9 1.9 2.4 3.1 4.5 3.5"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-map"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20z"} data-v-0d04bfeb="" /><path  d={"M8.5 4v13.5M15.5 6.5V20"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-target"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><circle  cx={"11"} cy={"13"} r={"8"} data-v-0d04bfeb="" /><circle  cx={"11"} cy={"13"} r={"4"} data-v-0d04bfeb="" /><path  d={"M11 13l9-9M16.5 4H20v3.5"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-infra"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M3 18h18M5 18v-5M19 18v-5M3 11c3 0 6-4 9-4s6 4 9 4M8.5 9v9M12 7v11M15.5 9v9"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-regions"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><circle  cx={"6"} cy={"6.5"} r={"2.5"} data-v-0d04bfeb="" /><circle  cx={"18"} cy={"6.5"} r={"2.5"} data-v-0d04bfeb="" /><circle  cx={"12"} cy={"18"} r={"2.5"} data-v-0d04bfeb="" /><path  d={"M8.5 6.5h7M7.3 8.7l3.4 7M16.7 8.7l-3.4 7"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-sprout"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M12 21v-9M12 12C12 8 9 5 4 5c0 4 3 7 8 7zM12 14.5c0-3.6 2.6-6.2 7.5-6.2 0 3.6-2.6 6.2-7.5 6.2z"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-search"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><circle  cx={"11"} cy={"11"} r={"7"} data-v-0d04bfeb="" /><path  d={"m20 20-4-4"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-download"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M12 4v12m-5-5 5 5 5-5M5 20h14"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-check"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"m5 12 5 5 9-10"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-chevron"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"m6 9 6 6 6-6"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-doc"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M6 3h8l4 4v14H6z"} data-v-0d04bfeb="" /><path  d={"M14 3v4h4M9 12h6M9 16h6"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-shield"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z"} data-v-0d04bfeb="" /><path  d={"m9 12 2 2 4-4"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-building"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M3 9 12 4l9 5H3zM3 20h18M6 12v5M10 12v5M14 12v5M18 12v5"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-calendar"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><rect  x={"3"} y={"5"} width={"18"} height={"16"} rx={"2"} data-v-0d04bfeb="" /><path  d={"M3 10h18M8 3v4M16 3v4"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-briefcase"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><rect  x={"3"} y={"7"} width={"18"} height={"13"} rx={"2"} data-v-0d04bfeb="" /><path  d={"M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-chat"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M4 5h16v11H8l-4 4z"} data-v-0d04bfeb="" /><path  d={"M8 9h8M8 12h5"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-menu"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M4 7h16M4 12h16M4 17h16"} data-v-0d04bfeb="" /></symbol><symbol  id={"i-close"} viewBox={"0 0 24 24"} data-v-0d04bfeb=""><path  d={"M6 6l12 12M6 18 18 6"} data-v-0d04bfeb="" /></symbol></defs></svg><div  className={"util"} data-v-0d04bfeb=""><div  className={"wrap util-row"} data-v-0d04bfeb=""><span  className={"util-title"} data-v-0d04bfeb=""><svg  viewBox={"0 0 24 12"} aria-hidden={"true"} className={"util-flag"} data-v-0d04bfeb=""><rect  width={"24"} height={"4"} fill={"#078930"} data-v-0d04bfeb="" /><rect  y={"4"} width={"24"} height={"4"} fill={"#FCDD09"} data-v-0d04bfeb="" /><rect  y={"8"} width={"24"} height={"4"} fill={"#DA121A"} data-v-0d04bfeb="" /><circle  cx={"12"} cy={"6"} r={"3.3"} fill={"#0F47AF"} data-v-0d04bfeb="" /><path  d={"M12.00 3.45 L13.50 8.06 L9.57 5.21 L14.43 5.21 L10.50 8.06 Z"} fill={"none"} stroke={"#FCDD09"} strokeWidth={".55"} strokeLinejoin={"round"} data-v-0d04bfeb="" /></svg><span  data-v-0d04bfeb="">{"Federal Democratic Republic of Ethiopia · Official website"}</span></span><nav  aria-label={"Utility"} className={"util-nav"} data-v-0d04bfeb=""><RouterLink  to={"/bid/"} data-v-0d04bfeb="">{"Tenders & bids"}</RouterLink><RouterLink  to={"/vacancies/"} data-v-0d04bfeb="">{"Vacancies"}</RouterLink><RouterLink  to={"/contact/"} data-v-0d04bfeb="">{"Contact"}</RouterLink>{(showLanguages) ? <div  role={"group"} aria-label={"Navigation language"} className={"lang"} data-v-0d04bfeb="">{vfor(languages, (lang) => <button  key={lang.code} type={"button"} aria-pressed={language.value === lang.code} onClick={($event: any) => { (async $event => {
  language.value = lang.code;
})($event) }} className={cx({
  on: language.value === lang.code
})} data-v-0d04bfeb="">{ds(lang.label)}</button>)}</div> : null}</nav></div></div><header  onKeyDown={($event: any) => { if ($event.key !== "Escape") return; $event.preventDefault(); (async $event => {
  closeNavigation(true);
})($event) }} className={cx("hdr", {
  scrolled: isScrolled.value
})} data-v-0d04bfeb=""><div  className={"wrap hdr-row"} data-v-0d04bfeb=""><RouterLink  to={"/"} aria-label={"Ministry of Finance home"} className={"brand"} data-v-0d04bfeb=""><img  src={LOGO} alt={""} width={"56"} height={"56"} data-v-0d04bfeb="" /><span  data-v-0d04bfeb=""><b  data-v-0d04bfeb="">{"Ministry of Finance"}</b><small  lang={"am"} data-v-0d04bfeb="">{"የገንዘብ ሚኒስቴር"}</small></span></RouterLink><nav  id={"main-navigation"} aria-label={"Main navigation"} className={cx("mainnav", {
  open: menuOpen.value
})} data-v-0d04bfeb=""><RouterLink  to={"/"} onClick={($event: any) => { (async $event => {
  closeNavigation();
})($event) }} className={cx("nav-link", {
  cur: route.path === '/'
})} data-v-0d04bfeb="">{ds(language.value === 'AM' ? 'መነሻ' : language.value === 'OR' ? 'Fuula Jalqabaa' : 'Home')}</RouterLink>{vfor(navigation.value, (group) => <div  key={group.id} onBlur={($event: any) => { handleNavigationFocusOut($event) }} className={"nav-group"} data-v-0d04bfeb=""><button  id={'nav-trigger-' + group.id} type={"button"} aria-expanded={activeMenu.value === group.id} aria-controls={'submenu-' + group.id} onClick={($event: any) => { (async $event => {
  activeMenu.value = activeMenu.value === group.id ? null : group.id;
})($event) }} onKeyDown={($event: any) => { if ($event.key !== "ArrowDown") return; $event.preventDefault(); (async $event => {
  openNavigation(group.id);
})($event) }} className={cx("nav-link", {
  cur: currentNavigationId.value === group.id
})} data-v-0d04bfeb="">{ds(group.title)}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-chevron"} data-v-0d04bfeb="" /></svg></button>{(activeMenu.value === group.id) ? <div  id={'submenu-' + group.id} className={"submenu submenu-grouped"} data-v-0d04bfeb=""><div  className={"submenu-columns"} data-v-0d04bfeb="">{vfor(group.sections, (section, sectionIndex) => <section  key={section.title} aria-labelledby={'nav-heading-' + group.id + '-' + sectionIndex} className={"submenu-section"} data-v-0d04bfeb=""><h3  id={'nav-heading-' + group.id + '-' + sectionIndex} className={"submenu-heading"} data-v-0d04bfeb="">{ds(section.title)}</h3><ul  className={"submenu-links"} data-v-0d04bfeb="">{vfor(section.links, (child) => <li  key={child.path} data-v-0d04bfeb=""><RouterLink  to={child.path} onClick={($event: any) => { (async $event => {
  closeNavigation();
})($event) }} data-v-0d04bfeb="">{ds(child.title)}</RouterLink></li>)}</ul></section>)}</div><RouterLink  to={group.path} onClick={($event: any) => { (async $event => {
  closeNavigation();
})($event) }} className={"submenu-overview"} data-v-0d04bfeb="">{ds(group.overview)}{" "}<span  aria-hidden={"true"} data-v-0d04bfeb="">{"→"}</span></RouterLink></div> : null}</div>)}<div  className={"mobile-utility"} data-v-0d04bfeb=""><RouterLink  to={"/bid/"} onClick={($event: any) => { (async $event => {
  closeNavigation();
})($event) }} data-v-0d04bfeb="">{"Tenders & bids"}</RouterLink><RouterLink  to={"/vacancies/"} onClick={($event: any) => { (async $event => {
  closeNavigation();
})($event) }} data-v-0d04bfeb="">{"Vacancies"}</RouterLink><RouterLink  to={"/contact/"} onClick={($event: any) => { (async $event => {
  closeNavigation();
})($event) }} data-v-0d04bfeb="">{"Contact"}</RouterLink></div></nav><div  className={"hdr-actions"} data-v-0d04bfeb=""><button  type={"button"} aria-label={"Search the Ministry"} onClick={($event: any) => { (async $event => {
  openSearch();
})($event) }} className={"iconbtn"} data-v-0d04bfeb=""><svg  className={"ico"} data-v-0d04bfeb=""><use  href={"#i-search"} data-v-0d04bfeb="" /></svg></button><button  id={"main-navigation-toggle"} type={"button"} aria-controls={"main-navigation"} aria-expanded={menuOpen.value} aria-label={menuOpen.value ? 'Close navigation' : 'Open navigation'} onClick={($event: any) => { (async $event => {
  menuOpen.value = !menuOpen.value;
})($event) }} className={"iconbtn menu-toggle"} data-v-0d04bfeb=""><svg  className={"ico"} data-v-0d04bfeb=""><use  href={menuOpen.value ? '#i-close' : '#i-menu'} data-v-0d04bfeb="" /></svg><span  className={"menu-caption"} data-v-0d04bfeb="">{ds(menuOpen.value ? 'Close' : 'Menu')}</span></button></div></div>{(language.value !== 'EN') ? <p  role={"status"} className={"lang-note"} data-v-0d04bfeb="">{"Navigation language updated. Publication and news content is currently available in English."}</p> : null}</header><main  id={"main-content"} tabIndex={"-1"} data-v-0d04bfeb="">{(route.path === '/') ? <><section  aria-labelledby={"hero-title"} className={"hero"} data-v-0d04bfeb=""><div  className={"hero-media"} data-v-0d04bfeb=""><img  src={"/img/nafir.et/wp-content/uploads/2026/10/Image-26-Oct-2026-13_11_28.png"} alt={"Ministry of Finance headquarters in Addis Ababa"} width={"1668"} height={"943"} style={sx("transform: scale(.96)")} data-v-0d04bfeb="" /></div><div  className={"wrap hero-grid"} data-v-0d04bfeb=""><div  className={"hero-copy"} data-v-0d04bfeb=""><h1  id={"hero-title"} data-v-0d04bfeb="">{"Ministry of Finance"}<span  lang={"am"} className={"h1-am"} data-v-0d04bfeb="">{"የገንዘብ ሚኒስቴር"}</span></h1><p  className={"lede"} data-v-0d04bfeb="">{"We set Ethiopia’s fiscal policy, prepare the federal budget, manage public debt and mobilise the finance for the country’s development."}</p><div  className={"hero-actions"} data-v-0d04bfeb=""><a  href={"#budget"} className={"btn-budget"} data-v-0d04bfeb="">{"FY 2019 E.C. budget"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></a><RouterLink  to={"/ministry-en/about-ministry/"} className={"btn-primary"} data-v-0d04bfeb="">{"About the Ministry"}</RouterLink></div><RouterLink  to={leadArticle.path} className={"hero-latest"} data-v-0d04bfeb=""><span  className={"hl-tag"} data-v-0d04bfeb="">{"Latest"}</span><span  className={"hl-date"} data-v-0d04bfeb="">{ds(shortDate(leadArticle.date))}{(ecDate(leadArticle.date)) ? <span  className={"hl-ec"} data-v-0d04bfeb="">{" · " + ds(ecDate(leadArticle.date))}</span> : null}</span><span  className={"hl-title"} data-v-0d04bfeb="">{ds(leadArticle.title)}</span><svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></RouterLink></div></div></section><section  className={"front-desk"} data-v-0d04bfeb=""><div  className={"wrap fr-wrap"} data-v-0d04bfeb=""><nav  aria-label={"Frequently requested"} className={"fr-strip"} data-v-0d04bfeb="">{vfor(quickLinks, (link) => <RouterLink  key={link.path} to={link.path} className={"fr-cell"} data-v-0d04bfeb=""><span  className={"fr-text"} data-v-0d04bfeb=""><span  className={"fr-label"} data-v-0d04bfeb="">{ds(link.title)}</span><span  className={"fr-desc"} data-v-0d04bfeb="">{ds(link.description)}</span></span><span  aria-hidden={"true"} className={"fr-arrow"} data-v-0d04bfeb=""><svg  className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow-ur"} data-v-0d04bfeb="" /></svg></span></RouterLink>)}</nav></div></section><section  id={"budget"} aria-labelledby={"nb-title"} className={cx(['nb', { 'nb-armed': bgtArmed.value, 'nb-on': bgtOn.value }])} data-v-0d04bfeb="">{(decoReady.value) ? <svg  viewBox={"-250 -250 500 500"} aria-hidden={"true"} className={"nb-tex"} data-v-0d04bfeb="">{vfor(cornerRose, (p, i) => <path  key={i} d={p} data-v-0d04bfeb="" />)}</svg> : null}<div  className={"wrap"} data-v-0d04bfeb=""><div  className={"nb-head"} data-v-0d04bfeb=""><div  className={"nb-intro"} data-v-0d04bfeb=""><p  className={"nb-eyebrow"} data-v-0d04bfeb="">{"Budget dashboard · 2019 E.C."}</p><h2  id={"nb-title"} className={"nb-title section-title"} data-v-0d04bfeb="">{"Federal budget "}<span  data-v-0d04bfeb="">{"at a glance"}</span></h2><p  className={"nb-lede"} data-v-0d04bfeb="">{"The approved 2019 E.C. federal budget, and how it is allocated across government operations, investment and the regions."}</p></div><div  className={"nb-fy"} data-v-0d04bfeb=""><span  className={"nb-fy-k"} data-v-0d04bfeb="">{"In force from"}</span><b  className={"nb-fy-y"} data-v-0d04bfeb="">{"8 July 2026"}</b><span  className={"nb-fy-s"} data-v-0d04bfeb="">{"Hamle 1, 2018 E.C."}</span></div></div><div  className={"nb-panel"} data-v-0d04bfeb=""><div  className={"nb-total"} data-v-0d04bfeb=""><img  src={"/images/mof-final.webp"} alt={""} loading={"lazy"} className={"nb-total-img"} data-v-0d04bfeb="" /><div  id={"nb-total"} aria-live={"polite"} className={"nb-total-body"} data-v-0d04bfeb="">{(nbSelLine.value) ? <button  type={"button"} onClick={($event: any) => { (async $event => {
  nbSel.value = null;
})($event) }} className={"nb-pin"} data-v-0d04bfeb=""><span  className={"nb-pin-k"} data-v-0d04bfeb="">{"Total approved budget"}</span><span  className={"nb-pin-v"} data-v-0d04bfeb="">{"ETB 2.34 trillion"}</span><span  className={"nb-pin-go"} data-v-0d04bfeb=""><svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg>{"Show total"}</span></button> : null}<Transition  name={"nbfade"} mode={"out-in"}>{(!nbSelLine.value) ? <div  key={"total"} className={"nb-total-state"} data-v-0d04bfeb=""><p  className={"nb-total-k"} data-v-0d04bfeb="">{"Approved federal budget"}</p><p  role={"img"} aria-label={"ETB 2.34 trillion"} className={"nb-fig"} data-v-0d04bfeb=""><span  aria-hidden={"true"} className={"nb-fig-c"} data-v-0d04bfeb="">{"ETB"}</span><CountUp aria-hidden={"true"} className={"nb-fig-n"} text={"2.34"} ms={1400} data-v-0d04bfeb="" /><span  aria-hidden={"true"} className={"nb-fig-u"} data-v-0d04bfeb="">{"trillion"}</span></p><span  aria-hidden={"true"} className={"nb-rule"} data-v-0d04bfeb="" /><p  className={"nb-total-s"} data-v-0d04bfeb="">{"About ETB " + ds(nbPerDay) + " billion a day."}</p><RouterLink  to={"/resources/budget/"} className={"nb-total-link"} data-v-0d04bfeb="">{"All budget documents"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></RouterLink></div> : <div  key={nbSelLine.value.key} className={"nb-total-state"} data-v-0d04bfeb=""><p  className={"nb-total-k"} data-v-0d04bfeb="">{ds(nbSelLine.value.detail)}</p><p  role={"img"} aria-label={'ETB ' + nbSelLine.value.amount + ' ' + nbSelLine.value.unit} className={"nb-fig"} data-v-0d04bfeb=""><span  aria-hidden={"true"} className={"nb-fig-c"} data-v-0d04bfeb="">{"ETB"}</span><span  aria-hidden={"true"} className={"nb-fig-n"} data-v-0d04bfeb="">{ds(nbSelLine.value.amount)}</span><span  aria-hidden={"true"} className={"nb-fig-u"} data-v-0d04bfeb="">{ds(nbSelLine.value.unit)}</span></p><span  aria-hidden={"true"} className={"nb-rule"} data-v-0d04bfeb="" /><p  className={"nb-total-s"} data-v-0d04bfeb="">{ds(nbPct(nbSelLine.value)) + " of the ETB 2.34 trillion budget · " + ds(nbDay(nbSelLine.value))}</p><p  className={"nb-total-d"} data-v-0d04bfeb="">{ds(nbSelLine.value.about)}</p></div>}</Transition></div></div><div  className={"nb-alloc"} data-v-0d04bfeb=""><div  className={"nb-alloc-h"} data-v-0d04bfeb=""><span  className={"nb-alloc-t"} data-v-0d04bfeb="">{"Spending priorities"}</span><span  className={"nb-alloc-s"} data-v-0d04bfeb="">{"Share of total"}</span></div><p  className={"nb-insight"} data-v-0d04bfeb="">{"More than half runs government day to day; more than one birr in five goes to the regions."}</p><div  role={"group"} aria-label={"Budget share by spending area"} className={"nb-bar"} data-v-0d04bfeb="">{vfor(nbLines, (l) => <button  key={l.key} type={"button"} aria-pressed={nbSel.value === l.key} aria-label={l.row + ', ' + nbPct(l) + ' of the total budget'} aria-controls={"nb-total"} onClick={($event: any) => { (async $event => {
  nbToggle(l.key);
})($event) }} className={cx(['nb-seg', 'nb-' + l.tone, {
  sel: nbSel.value === l.key
}])} style={sx({
  flexGrow: nbShare(l)
})} data-v-0d04bfeb="">{(nbShare(l) >= 10) ? <span  aria-hidden={"true"} className={"nb-seg-v"} data-v-0d04bfeb="">{ds(nbPct(l))}</span> : null}</button>)}</div><ul  className={"nb-key"} data-v-0d04bfeb="">{vfor(nbLines, (l) => <li  key={l.key} data-v-0d04bfeb=""><button  type={"button"} aria-pressed={nbSel.value === l.key} aria-controls={"nb-total"} onClick={($event: any) => { (async $event => {
  nbToggle(l.key);
})($event) }} className={cx({
  sel: nbSel.value === l.key
})} data-v-0d04bfeb=""><i  aria-hidden={"true"} className={cx(['nb-dot', 'nb-' + l.tone])} data-v-0d04bfeb="" /><span  data-v-0d04bfeb="">{ds(l.row)}</span></button></li>)}</ul></div></div><ul  className={"nb-cards"} data-v-0d04bfeb="">{vfor(nbLines, (l) => <li  key={l.key} data-v-0d04bfeb=""><button  type={"button"} aria-pressed={nbSel.value === l.key} aria-controls={"nb-total"} onClick={($event: any) => { (async $event => {
  nbToggle(l.key);
})($event) }} className={cx(['nb-card', {
  sel: nbSel.value === l.key
}])} data-v-0d04bfeb=""><span  className={"nb-card-top"} data-v-0d04bfeb=""><span  data-v-0d04bfeb="">{ds(l.short)}</span></span><span  className={"nb-card-pct"} data-v-0d04bfeb="">{ds(nbPct(l))}</span><span  className={"nb-card-amt"} data-v-0d04bfeb="">{"ETB " + ds(l.amount) + " " + ds(l.unit)}</span><span  className={"nb-card-foot"} data-v-0d04bfeb=""><span  data-v-0d04bfeb="">{ds(l.card)}</span><svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></span></button></li>)}</ul><div  className={"nb-foot"} data-v-0d04bfeb="">{(budgetSpeechUrl) ? <a  href={budgetSpeechUrl} target={"_blank"} rel={"noopener noreferrer"} className={"nb-btn"} data-v-0d04bfeb="">{"Read the Budget Speech"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow-ur"} data-v-0d04bfeb="" /></svg></a> : null}<p  className={"nb-src"} data-v-0d04bfeb="">{"Source: 2019 E.C. Federal Government Budget Proclamation, Article 2. In force from 8 July 2026. Shares are rounded."}</p></div></div></section><section  aria-labelledby={"rf-title"} className={"rf-band"} data-v-0d04bfeb=""><div  className={"wrap rf-in"} data-v-0d04bfeb=""><div  className={"rf-copy"} data-v-0d04bfeb=""><p  className={"rf-k"} data-v-0d04bfeb="">{"Homegrown Economic Reform · in data"}</p><h2  id={"rf-title"} className={"rf-t section-title"} data-v-0d04bfeb="">{"What the reform "}<em  data-v-0d04bfeb="">{"changed"}</em></h2><p  className={"rf-l"} data-v-0d04bfeb="">{"Inflation, exports, reserves, revenue and debt, before and after the birr was floated in July 2024. Scroll through the story, tap any point for its source."}</p><RouterLink  to={"/reform/"} className={"rf-btn"} data-v-0d04bfeb="">{"Explore the reform story"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></RouterLink></div><ul  className={"rf-stats"} data-v-0d04bfeb=""><li  data-v-0d04bfeb=""><CountUp className={"rf-n"} text={"26.6% → 11.7%"} data-v-0d04bfeb="" /><span  className={"rf-s"} data-v-0d04bfeb="">{"Average inflation, 2023/24 → 2025/26 (est.)"}</span></li><li  data-v-0d04bfeb=""><CountUp className={"rf-n"} text={"$3.8bn → $8.3bn"} data-v-0d04bfeb="" /><span  className={"rf-s"} data-v-0d04bfeb="">{"Goods exports, 2023/24 → 2024/25"}</span></li><li  data-v-0d04bfeb=""><CountUp className={"rf-n"} text={"0.7 → 2.1"} data-v-0d04bfeb="" /><span  className={"rf-s"} data-v-0d04bfeb="">{"Months of imports in reserves, 2023/24 → 2025/26 (est.)"}</span></li></ul></div></section><section  aria-labelledby={"nw-title"} className={"nw"} data-v-0d04bfeb=""><div  className={"wrap"} data-v-0d04bfeb=""><div  className={"nw-head"} data-v-0d04bfeb=""><div  data-v-0d04bfeb=""><p  className={"nw-eyebrow"} data-v-0d04bfeb="">{"From the Ministry"}</p><h2  id={"nw-title"} className={"nw-title section-title"} data-v-0d04bfeb="">{"Latest "}<span  data-v-0d04bfeb="">{"news"}</span>{" and updates"}</h2><p  className={"nw-lede"} data-v-0d04bfeb="">{"Official announcements, partnerships and public finance updates."}</p></div><RouterLink  to={"/press-media/news/"} className={"more nw-more"} data-v-0d04bfeb="">{"All news"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></RouterLink></div>{(nwFeature) ? <RouterLink  to={nwFeature.article.path} className={"nw-feat"} data-v-0d04bfeb=""><span  className={"nw-feat-media"} data-v-0d04bfeb=""><img  src={fullImage(nwFeature.article.image)} alt={""} loading={"lazy"} data-v-0d04bfeb="" /><span  className={"nw-badge"} data-v-0d04bfeb="">{"Featured story"}</span></span><span  className={"nw-feat-body"} data-v-0d04bfeb=""><span  className={"nw-meta"} data-v-0d04bfeb=""><span  className={"nw-cat"} data-v-0d04bfeb="">{ds(nwFeature.cat)}</span><span  className={"nw-date"} data-v-0d04bfeb="">{ds(nwDate(nwFeature.article.date))}</span></span><h3  className={"nw-feat-title"} data-v-0d04bfeb="">{ds(nwFeature.before)}<em  data-v-0d04bfeb="">{ds(nwFeature.highlight)}</em>{ds(nwFeature.after)}</h3>{(nwFeature.summary) ? <span  className={"nw-feat-sum"} data-v-0d04bfeb="">{ds(nwFeature.summary)}</span> : null}<span  className={"nw-feat-go"} data-v-0d04bfeb="">{"Read the story"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></span></span></RouterLink> : null}<ul  className={"nw-cards"} data-v-0d04bfeb="">{vfor(nwCards, (card) => <li  key={card.article.path} data-v-0d04bfeb=""><RouterLink  to={card.article.path} className={"nw-card"} data-v-0d04bfeb=""><span  className={"nw-card-media"} data-v-0d04bfeb=""><img  src={fullImage(card.article.image)} alt={""} loading={"lazy"} data-v-0d04bfeb="" /><span  className={"nw-tag"} data-v-0d04bfeb="">{ds(card.cat)}</span></span><span  className={"nw-card-body"} data-v-0d04bfeb=""><span  className={"nw-card-date"} data-v-0d04bfeb="">{ds(nwDate(card.article.date))}</span><h3  className={"nw-card-title"} data-v-0d04bfeb="">{ds(card.title)}</h3><span  className={"nw-card-go"} data-v-0d04bfeb="">{"Read more"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></span></span></RouterLink></li>)}</ul></div></section><section  aria-labelledby={"minister-title"} className={"blk leaders mm"} data-v-0d04bfeb="">{(decoReady.value) ? <svg  viewBox={"0 0 1600 640"} preserveAspectRatio={"none"} aria-hidden={"true"} className={"mm-under"} data-v-0d04bfeb="">{vfor(mmUnder, (p, i) => <path  key={i} d={p} data-v-0d04bfeb="" />)}</svg> : null}<div  className={"wrap mm-grid"} data-v-0d04bfeb=""><div  className={"mm-text"} data-v-0d04bfeb=""><p  className={"mm-eyebrow"} data-v-0d04bfeb="">{"Leadership & Vision"}</p><h2  id={"minister-title"} className={"section-title mm-title"} data-v-0d04bfeb="">{"Message from the "}<span  data-v-0d04bfeb="">{"Minister"}</span></h2><div  className={"mm-msg"} data-v-0d04bfeb=""><span  aria-hidden={"true"} className={"mm-qmark"} data-v-0d04bfeb="">{"“"}</span><blockquote  className={"mm-quote"} data-v-0d04bfeb="">{vfor(mmMessageParts, (part, i) => <Fragment key={i}>{(part.k) ? <strong  className={cx('mm-em-' + part.k)} data-v-0d04bfeb="">{ds(part.t)}</strong> : <>{ds(part.t)}</>}</Fragment>)}</blockquote></div><div  className={"mm-actions"} data-v-0d04bfeb=""><RouterLink  to={homeMedia.message.path} className={"mm-btn"} data-v-0d04bfeb="">{"Read the full message"}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow-ur"} data-v-0d04bfeb="" /></svg></RouterLink><RouterLink  to={"/ministers/"} className={"mm-link"} data-v-0d04bfeb="">{"Meet the leadership "}<svg  aria-hidden={"true"} className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></RouterLink></div></div><div  className={"mm-side"} data-v-0d04bfeb=""><figure  className={"mm-portrait"} data-v-0d04bfeb="">{(decoReady.value) ? <svg  viewBox={"-500 -500 1000 1000"} aria-hidden={"true"} className={"mm-oval"} data-v-0d04bfeb=""><g  className={"mm-rose"} data-v-0d04bfeb="">{vfor(mmRose, (p, i) => <path  key={i} d={p} data-v-0d04bfeb="" />)}</g><g  data-v-0d04bfeb="">{vfor(mmOval, (p, i) => <path  key={i} d={p.d} className={cx(p.c)} data-v-0d04bfeb="" />)}</g></svg> : null}<span  className={"mm-ring"} data-v-0d04bfeb=""><img  src={ministers[0].image} alt={"H.E. Fitsum Assefa (PhD), Minister of Finance"} loading={"lazy"} data-v-0d04bfeb="" /></span></figure><div  className={"mm-cap"} data-v-0d04bfeb=""><span  aria-hidden={"true"} className={"mm-cap-line"} data-v-0d04bfeb="" /><p  className={"mm-cap-name"} data-v-0d04bfeb="">{"H.E. Fitsum Assefa "}<span  data-v-0d04bfeb="">{"(PhD)"}</span></p><p  className={"mm-cap-role"} data-v-0d04bfeb="">{"Minister of Finance"}</p><p  className={"mm-cap-country"} data-v-0d04bfeb="">{"Federal Democratic Republic of Ethiopia"}</p></div></div></div></section><section  aria-labelledby={"pubs-title"} className={"blk publications-pattern"} data-v-0d04bfeb=""><div  className={"wrap"} data-v-0d04bfeb=""><div  className={"sechead"} data-v-0d04bfeb=""><div  data-v-0d04bfeb=""><p  className={"eyebrow"} data-v-0d04bfeb="">{"Document centre"}</p><h2  id={"pubs-title"} className={"section-title"} data-v-0d04bfeb="">{"Budgets, proclamations & directives"}</h2></div><RouterLink  to={"/resources/"} className={"more"} data-v-0d04bfeb="">{"Browse all documents"}<svg  className={"ico sm"} data-v-0d04bfeb=""><use  href={"#i-arrow"} data-v-0d04bfeb="" /></svg></RouterLink></div><div  className={"pubs"} data-v-0d04bfeb=""><div  className={"feat"} data-v-0d04bfeb="">{(decoReady.value) ? <svg  viewBox={"-250 -250 500 500"} aria-hidden={"true"} className={"feat-rose"} data-v-0d04bfeb="">{vfor(cornerRose, (d, i) => <path  key={i} d={d} data-v-0d04bfeb="" />)}</svg> : null}<p  className={"kicker"} data-v-0d04bfeb="">{"Featured · 11 June 2026"}</p><h3  data-v-0d04bfeb="">{"Budget Speech to the House of Peoples’ Representatives"}</h3><p  data-v-0d04bfeb="">{"The Minister’s presentation of the FY 2019 E.C. federal budget: revenue measures, spending priorities and the macro-fiscal outlook."}</p><div  className={"feat-actions"} data-v-0d04bfeb=""><button  type={"button"} onClick={($event: any) => { (async $event => {
  openDoc(budgetSpeechUrl);
})($event) }} className={"btn gold"} data-v-0d04bfeb="">{"Download PDF"}</button><RouterLink  to={"/resources/budget/"} className={"btn ghost"} data-v-0d04bfeb="">{"All budget documents"}</RouterLink></div></div><div  data-v-0d04bfeb=""><div  role={"group"} aria-label={"Filter publications"} className={"seg"} data-v-0d04bfeb="">{vfor(resourceFilters, (filter) => <button  key={filter} type={"button"} aria-pressed={resourceFilter.value === filter} onClick={($event: any) => { (async $event => {
  resourceFilter.value = filter;
})($event) }} className={cx({
  on: resourceFilter.value === filter
})} data-v-0d04bfeb="">{ds(filter)}</button>)}</div><p  role={"status"} className={"sr"} data-v-0d04bfeb="">{ds(filteredPublications.value.length) + " publications shown"}</p>{vfor(filteredPublications.value, (doc) => <button  key={doc.title} type={"button"} onClick={($event: any) => { (async $event => {
  openDoc(doc.url);
})($event) }} className={"doc"} data-v-0d04bfeb=""><span  className={cx("ft", {
  xls: doc.format === 'XLSX'
})} data-v-0d04bfeb="">{ds(doc.format)}</span><span  className={"t"} data-v-0d04bfeb=""><b  data-v-0d04bfeb="">{ds(doc.title)}</b><span  data-v-0d04bfeb="">{ds(doc.meta)}{" · Added "}<time  dateTime={doc.added} data-v-0d04bfeb="">{ds(docAdded(doc.added))}</time></span></span><svg  className={"ico"} data-v-0d04bfeb=""><use  href={"#i-download"} data-v-0d04bfeb="" /></svg></button>)}</div></div></div></section><HomeMedia /><section  aria-labelledby={"help-title"} className={"help"} data-v-0d04bfeb=""><div  className={"wrap"} data-v-0d04bfeb=""><div  className={"helpcard"} data-v-0d04bfeb=""><span  aria-hidden={"true"} className={"help-stub"} data-v-0d04bfeb="">{"Enquiries"}</span><div  data-v-0d04bfeb=""><h2  id={"help-title"} className={"section-title"} data-v-0d04bfeb="">{"Contact the Public Relations office"}</h2><p  data-v-0d04bfeb="">{"Questions about the budget, public finance or our services, or a formal complaint."}</p></div><div  className={"help-actions"} data-v-0d04bfeb=""><RouterLink  to={"/contact/"} className={"btn white"} data-v-0d04bfeb="">{"Contact us"}</RouterLink><a  href={complaintUrl} target={"_blank"} rel={"noopener noreferrer"} className={"btn wline"} data-v-0d04bfeb="">{"Complaints form"}</a></div></div></div></section></> : (children ?? null)}</main><footer  className={"ftr"} data-v-0d04bfeb=""><div  className={"wrap cols"} data-v-0d04bfeb=""><div  data-v-0d04bfeb=""><div  className={"brand light"} data-v-0d04bfeb=""><img  src={LOGO} alt={""} width={"56"} height={"56"} data-v-0d04bfeb="" /><span  data-v-0d04bfeb=""><b  data-v-0d04bfeb="">{"Ministry of Finance"}</b><small  lang={"am"} data-v-0d04bfeb="">{"የገንዘብ ሚኒስቴር"}</small></span></div><p  className={"addr"} data-v-0d04bfeb="">{"Addis Ababa, Ethiopia"}<br  data-v-0d04bfeb="" /><a  href={"mailto:infopr@mofed.gov.et"} data-v-0d04bfeb="">{"infopr@mofed.gov.et"}</a><br  data-v-0d04bfeb="" /><a  href={"tel:+251111552015"} data-v-0d04bfeb="">{"+251 11 155 2015"}</a></p></div><div  data-v-0d04bfeb=""><h2  data-v-0d04bfeb="">{"The Ministry"}</h2><ul  data-v-0d04bfeb=""><li  data-v-0d04bfeb=""><RouterLink  to={"/ministry-en/about-ministry/"} data-v-0d04bfeb="">{"About us"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/ministers/"} data-v-0d04bfeb="">{"Ministers"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/ministry-en/our-structure/"} data-v-0d04bfeb="">{"Structure & directorates"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/minister-message/"} data-v-0d04bfeb="">{"Message from the Minister"}</RouterLink></li></ul></div><div  data-v-0d04bfeb=""><h2  data-v-0d04bfeb="">{"Resources"}</h2><ul  data-v-0d04bfeb=""><li  data-v-0d04bfeb=""><RouterLink  to={"/resources/budget/"} data-v-0d04bfeb="">{"Budget"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/resources/bulletin/"} data-v-0d04bfeb="">{"Debt bulletin"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/resources/tax-policy/"} data-v-0d04bfeb="">{"Tax policy"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/mof-directive/"} data-v-0d04bfeb="">{"MoF directives"}</RouterLink></li></ul></div><div  data-v-0d04bfeb=""><h2  data-v-0d04bfeb="">{"Media"}</h2><ul  data-v-0d04bfeb=""><li  data-v-0d04bfeb=""><RouterLink  to={"/press-media/news/"} data-v-0d04bfeb="">{"News"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/press-media/photo-gallery/"} data-v-0d04bfeb="">{"Photo gallery"}</RouterLink></li><li  data-v-0d04bfeb=""><RouterLink  to={"/press-media/video/"} data-v-0d04bfeb="">{"Videos"}</RouterLink></li><li  data-v-0d04bfeb=""><a  href={complaintUrl} target={"_blank"} rel={"noopener noreferrer"} data-v-0d04bfeb="">{"Complaints form ↗"}</a></li></ul></div></div><div  className={"wrap bot"} data-v-0d04bfeb=""><span  data-v-0d04bfeb="">{"© 2026 Ministry of Finance, Federal Democratic Republic of Ethiopia"}</span><span  className={"social"} data-v-0d04bfeb=""><a  href={"https://www.facebook.com/MoFEthiopia"} target={"_blank"} rel={"noopener noreferrer"} data-v-0d04bfeb="">{"Facebook"}</a><a  href={"https://twitter.com/MoF_Ethiopia"} target={"_blank"} rel={"noopener noreferrer"} data-v-0d04bfeb="">{"X"}</a><a  href={"https://www.youtube.com/channel/UCZdMnp22u5BJ6n1wfyLpKNQ/videos"} target={"_blank"} rel={"noopener noreferrer"} data-v-0d04bfeb="">{"YouTube"}</a><RouterLink  to={"/sitemap/"} data-v-0d04bfeb="">{"Site map"}</RouterLink></span></div></footer><dialog  ref={(el: any) => { searchDialog.value = el }} aria-label={"Search the Ministry"} onClick={($event: any) => { (async $event => {
  $event.target === searchDialog.value && searchDialog.value?.close();
})($event) }} className={"search-dialog"} data-v-0d04bfeb=""><div  className={"sd-head"} data-v-0d04bfeb=""><h2  data-v-0d04bfeb="">{"Search the Ministry"}</h2><button  type={"button"} aria-label={"Close search"} onClick={($event: any) => { (async $event => {
  searchDialog.value?.close();
})($event) }} className={"iconbtn"} data-v-0d04bfeb=""><svg  className={"ico"} data-v-0d04bfeb=""><use  href={"#i-close"} data-v-0d04bfeb="" /></svg></button></div><label  htmlFor={"site-search"} className={"sr"} data-v-0d04bfeb="">{"Search pages, documents and news"}</label><div  className={"sd-input"} data-v-0d04bfeb=""><svg  className={"ico"} data-v-0d04bfeb=""><use  href={"#i-search"} data-v-0d04bfeb="" /></svg><input  id={"site-search"} ref={(el: any) => { searchInput.value = el }} value={searchQuery.value ?? ''} type={"search"} placeholder={"Search pages, programmes, documents and news…"} onChange={($event: any) => { searchQuery.value = $event.target.value }} data-v-0d04bfeb="" /></div><p  role={"status"} className={"sd-count"} data-v-0d04bfeb="">{ds(searchResults.value.length) + " results · showing " + ds(Math.min(searchResults.value.length, searchLimit.value))}</p><div  className={"sd-list"} data-v-0d04bfeb="">{vfor(searchResults.value.slice(0, searchLimit.value), (result) => <button  key={result.path || result.url} type={"button"} onClick={($event: any) => { (async $event => {
  openResult(result);
})($event) }} className={"sd-item"} data-v-0d04bfeb=""><span  className={"tag"} data-v-0d04bfeb="">{ds(result.type)}</span><span  data-v-0d04bfeb="">{ds(result.title)}</span></button>)}{(searchResults.value.length > searchLimit.value) ? <button  type={"button"} onClick={($event: any) => { (async $event => {
  searchLimit.value += 30;
})($event) }} className={"btn line full"} data-v-0d04bfeb="">{"Show more results"}</button> : null}{(!searchResults.value.length) ? <p  className={"sd-empty"} data-v-0d04bfeb="">{"No matching content. Try a different search term."}</p> : null}</div></dialog></div>)
}
