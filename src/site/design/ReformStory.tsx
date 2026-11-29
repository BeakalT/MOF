// @ts-nocheck
'use client'
/* Ported from the Figma Make design (ReformStory.vue). Markup and styles are kept identical to the design; edit with care. */
/* eslint-disable */
import { Fragment, type ReactNode } from 'react'
import { ref, elRef, computed, watchEffect, onMounted, onBeforeUnmount, onUnmounted, nextTick, reactive, shallowRef, useRoute, useRouter, watch as watchRef, RouterLink, Dyn, Transition, cx, sx, vb, vfor, ds } from './vue-compat'
import { useSiteIndex, useSiteContent, useHomeMedia } from './site-data'
import './ReformStory.css'


/* ------------------------------------------------------------------
Homegrown Economic Reform, in data
One pinned chart that changes as the reader scrolls. Every figure
carries its source; 2025/26 values are IMF estimates (June 2026).
------------------------------------------------------------------- */
const FY = ['2020/21', '2021/22', '2022/23', '2023/24', '2024/25', '2025/26'];

const FLOAT_AFTER = 3; // the birr was floated between 2023/24 (index 3) and 2024/25 (index 4)

// the birr was floated between 2023/24 (index 3) and 2024/25 (index 4)
const EST = 5; // 2025/26 values are IMF estimates (exports: preliminary press-reported figure)

// 2025/26 values are IMF estimates (exports: preliminary press-reported figure)
type Series = {
  id: string;
  kind: 'line' | 'bar';
  label: string;
  unit: string;
  yMax: number;
  ticks: number[];
  values: (number | null)[];
  fmt: (v: number) => string;
  source: (i: number) => string;
  ref?: {
    v: number;
    label: string;
  };
  better?: 'up' | 'down';
  base?: number;
};

const SRC = {
  imf26: 'IMF Country Report 26/174 (Fifth ECF review, July 2026)',
  imf25: 'IMF Country Report 25/188 (2025 Article IV, July 2025)',
  imf24: 'IMF Country Report 24/253 (ECF request, July 2024)',
  nbe: 'National Bank of Ethiopia, merchandise exports',
  press: 'Preliminary, from press reports (Capital Ethiopia, AMECO); not yet confirmed by the National Bank',
  ess: 'Ethiopian Statistics Service, monthly CPI'
};
/* Which IMF report a given year's figure is taken from (latest vintage wins) */

/* Which IMF report a given year's figure is taken from (latest vintage wins) */
const imfSrc = (i: number) => i === 0 ? SRC.imf24 : i <= 2 ? SRC.imf25 : SRC.imf26;

const series: Record<string, Series> = {
  prices: {
    id: 'prices',
    kind: 'line',
    label: 'Average inflation',
    unit: '% a year',
    yMax: 40,
    ticks: [0, 10, 20, 30, 40],
    values: [20.2, 33.9, 32.5, 26.6, 16.0, 11.7],
    fmt: v => `${v.toFixed(1)}%`,
    source: imfSrc
  },
  growth: {
    id: 'growth',
    kind: 'line',
    label: 'Real GDP growth',
    unit: '% a year',
    yMax: 12,
    ticks: [0, 4, 8, 12],
    values: [6.3, 6.4, 7.2, 8.1, 9.2, 9.2],
    fmt: v => `${v.toFixed(1)}%`,
    source: imfSrc
  },
  exports: {
    id: 'exports',
    kind: 'bar',
    label: 'Goods exports',
    unit: 'USD billion',
    yMax: 12,
    ticks: [0, 4, 8, 12],
    values: [3.617, 4.1015, 3.6243, 3.7987, 8.3472, 10.7],
    fmt: v => `USD ${v.toFixed(1)} bn`,
    source: i => i === 5 ? SRC.press : SRC.nbe
  },
  reserves: {
    id: 'reserves',
    kind: 'bar',
    label: 'Foreign reserves',
    unit: 'months of imports',
    yMax: 3.5,
    ticks: [0, 1, 2, 3],
    values: [1.5, 0.8, 0.5, 0.7, 1.7, 2.1],
    fmt: v => `${v.toFixed(1)} months`,
    source: imfSrc,
    ref: {
      v: 3,
      label: '3 months: a common minimum'
    }
  },
  revenue: {
    id: 'revenue',
    kind: 'line',
    label: 'Government revenue',
    unit: '% of GDP',
    yMax: 12,
    ticks: [0, 4, 8, 12],
    values: [null, 8.1, 7.9, 7.3, 9.2, 10.8],
    fmt: v => `${v.toFixed(1)}% of GDP`,
    source: imfSrc
  },
  deficit: {
    id: 'deficit',
    kind: 'line',
    label: 'Budget deficit',
    unit: '% of GDP, including grants',
    yMax: 6,
    ticks: [0, 2, 4, 6],
    values: [2.8, 4.2, 2.6, 2.0, 1.2, 2.0],
    fmt: v => `${v.toFixed(1)}% of GDP`,
    source: imfSrc
  },
  debt: {
    id: 'debt',
    kind: 'line',
    label: 'Public debt',
    unit: '% of GDP',
    yMax: 60,
    ticks: [0, 20, 40, 60],
    values: [56.1, 48.9, 40.2, 35.5, 50.5, 45.3],
    fmt: v => `${v.toFixed(1)}% of GDP`,
    source: imfSrc
  }
};

const betterMap: Record<string, 'up' | 'down'> = {
  prices: 'down',
  growth: 'up',
  exports: 'up',
  reserves: 'up',
  revenue: 'up',
  deficit: 'down',
  debt: 'down'
};

// deficit is compared with 2021/22, the widest year
/* Extra reserves detail for tooltips (USD million) */
const reservesUsd: (number | null)[] = [2866, 1495, 1026, 1429, 4418, 5863];
/* Export mix, 2025/26 (press reports, USD billion) */

/* Export mix, 2025/26 (press reports, USD billion) */
const exportMix = {
  gold: 5.5,
  coffee: 3.0,
  total: 10.7
};
/* Latest months of year-on-year inflation (ESS) */

/* Latest months of year-on-year inflation (ESS) */
const monthly = [{
  m: 'Dec 2025',
  k: 0,
  v: 9.7
}, {
  m: 'May 2026',
  k: 5,
  v: 13.4
}, {
  m: 'Jun 2026',
  k: 6,
  v: 13.9
}, {
  m: 'Jul 2026',
  k: 7,
  v: 15.3
}, {
  m: 'Aug 2026',
  k: 8,
  v: 15.1
}, {
  m: 'Sep 2026',
  k: 9,
  v: 14.9
}];

type Step = {
  id: string;
  chapter: string;
  phase?: 'before' | 'after';
  kicker: string;
  title: string;
  body: string;
  note?: string;
};

const steps: Step[] = [{
  id: 'gap-before',
  chapter: 'gap',
  phase: 'before',
  kicker: '01 · The exchange rate',
  title: 'Two prices for one dollar',
  body: 'Until July 2024 the National Bank held the birr at about 57 to the dollar. On the parallel market a dollar cost roughly twice as much: the IMF found the premium above 100% from late 2023. Importers who could not get dollars at the bank paid the street price, and passed it on.'
}, {
  id: 'gap-after',
  chapter: 'gap',
  phase: 'after',
  kicker: '01 · The exchange rate',
  title: 'The gap has largely closed',
  body: 'In July 2024 the birr was floated and banks began trading dollars at market prices. By late May 2026 the gap to the parallel market was around 11%. It has moved between 10% and 20% since October 2025, so the job is not finished.'
}, {
  id: 'prices',
  chapter: 'prices',
  kicker: '02 · Prices',
  title: 'Prices are rising more slowly, but not steadily',
  body: 'Average inflation fell from 33.9% in 2021/22 to an estimated 11.7% in 2025/26. The path is not one-way: monthly inflation dropped to 9.7% in December 2025, then climbed back to 14.9% by September 2026.',
  note: 'Tap “Latest months” on the chart to see the recent rise.'
}, {
  id: 'growth',
  chapter: 'growth',
  kicker: '03 · Growth',
  title: 'The economy grew faster, not slower',
  body: 'Real GDP growth rose from 6.3% in 2020/21 to 8.1% in 2023/24, then 9.2% in each of the two years after the float (2025/26 is an estimate). The reform did not trade growth for stability.'
}, {
  id: 'exports',
  chapter: 'exports',
  kicker: '04 · Exports',
  title: 'Exports more than doubled in one year',
  body: 'Goods exports earned USD 8.3 billion in 2024/25, up from USD 3.8 billion the year before. For four years before the reform they had stayed between USD 3.6 and 4.1 billion. Preliminary press reports put 2025/26 at about USD 10.7 billion, nearly half of it gold.'
}, {
  id: 'reserves',
  chapter: 'reserves',
  kicker: '05 · Reserves',
  title: 'The country can pay for more imports',
  body: 'In 2022/23 foreign reserves covered just two weeks of imports. By 2025/26 they covered about two months, an estimated USD 5.9 billion. That is still below the three months often treated as a safe minimum.'
}, {
  id: 'revenue',
  chapter: 'revenue',
  kicker: '06 · Revenue',
  title: 'The government is collecting more of its own money',
  body: 'Revenue rose from 7.3% of GDP in 2023/24 to an estimated 10.8% in 2025/26. This is the Ministry’s own lever: more domestic revenue pays for schools, roads and health without printing money or borrowing.'
}, {
  id: 'deficit',
  chapter: 'deficit',
  kicker: '07 · The budget deficit',
  title: 'Spending stays within reach of revenue',
  body: 'The gap between what the government spends and what it takes in, counting grants, was 4.2% of GDP in 2021/22. It has since stayed between 1.2% and 2.6%, and is an estimated 2.0% in 2025/26.'
}, {
  id: 'debt',
  chapter: 'debt',
  kicker: '08 · Public debt',
  title: 'Debt jumped with the float, then began to fall',
  body: 'Floating the birr raised the birr value of debt owed in dollars overnight. Public debt went from 35.5% of GDP in 2023/24 to 50.5% in 2024/25, then eased to an estimated 45.3% in 2025/26.'
}, {
  id: 'printing',
  chapter: 'printing',
  kicker: '09 · Central bank financing',
  title: 'No more financing from the central bank',
  body: 'Before the reform, the National Bank lent directly to the government, a practice that fuelled inflation. Since the reform it has made no new direct advances; the IMF confirmed none at its December 2025 check, and the government has committed to zero monetary financing.'
}];
/* Plain-language layer for each step: what it is, what it means, what to watch */

/* Plain-language layer for each step: what it is, what it means, what to watch */
const extra: Record<string, {
  big: string;
  bigL: string;
  plain: string;
  means: string;
  watch?: string;
}> = {
  'gap-before': {
    big: '≈ 2×',
    bigL: 'street price of a dollar vs the bank rate',
    plain: 'The bank sold dollars at one price. On the street, the same dollar cost about double.',
    means: 'A business needing dollars to import stock either waited for the bank or paid the street price, and customers ended up paying for it.'
  },
  'gap-after': {
    big: '≈ 1.1×',
    bigL: 'street price vs bank rate, May 2026',
    plain: 'Banks now set the dollar price from supply and demand, so the street has less reason to charge more.',
    means: 'One clearer price makes it easier to plan, quote and budget for anything that is imported.',
    watch: 'A gap of 10–20% remains. It is smaller, not gone.'
  },
  prices: {
    big: '33.9% → 11.7%',
    bigL: 'average yearly inflation, 2021/22 to 2025/26 (est.)',
    plain: 'Inflation is how fast prices rise. Lower inflation means your money loses value more slowly.',
    means: 'Prices are still going up every year, but at about a third of the 2021/22 pace.',
    watch: 'Monthly inflation has climbed again since December 2025. This is the reform’s open question.'
  },
  growth: {
    big: '8.1% → 9.2%',
    bigL: 'real GDP growth, 2023/24 to 2024/25',
    plain: 'Real GDP growth is how much more the economy produces than a year earlier, after removing the effect of rising prices.',
    means: 'A growing economy creates work and income. Growth of 9% is the fastest on this page.',
    watch: 'The 2025/26 figure is an estimate and will be replaced by the final number.'
  },
  exports: {
    big: 'USD 3.8bn → 8.3bn',
    bigL: 'goods exports, 2023/24 to 2024/25',
    plain: 'Exports are what Ethiopia sells abroad, such as coffee and gold. Buyers pay in dollars.',
    means: 'More dollars coming in means more can be spent on fuel, medicine and machines bought from abroad.',
    watch: 'Gold and coffee are close to 80% of the preliminary 2025/26 total, so the basket is still narrow.'
  },
  reserves: {
    big: '0.7 → 2.1 months',
    bigL: 'imports the reserves can pay for, 2023/24 to 2025/26 (est.)',
    plain: 'Reserves are the dollars the National Bank keeps in savings. “Months of imports” says how long they would pay for what the country buys abroad.',
    means: 'A thicker cushion makes sudden shortages of fuel or medicine less likely.',
    watch: 'Still under the three-month level often treated as a safe minimum.'
  },
  revenue: {
    big: '7.3% → 10.8%',
    bigL: 'government revenue as a share of GDP, 2023/24 to 2025/26 (est.)',
    plain: 'Revenue is what the government collects, mostly taxes, shown as a share of the whole economy (GDP).',
    means: 'More public spending can be paid for from money collected at home.',
    watch: 'Just over a tenth of the economy, so there is still room to grow.'
  },
  deficit: {
    big: '4.2% → 2.0%',
    bigL: 'budget deficit as a share of GDP, 2021/22 to 2025/26 (est.)',
    plain: 'The deficit is the amount the government spends beyond what it receives in a year, including grants.',
    means: 'A small deficit means less new borrowing, which keeps pressure off prices and off future budgets.',
    watch: 'It widened from 1.2% to 2.0% between 2024/25 and 2025/26.'
  },
  debt: {
    big: '35.5% → 45.3%',
    bigL: 'public debt as a share of GDP, 2023/24 to 2025/26 (est.)',
    plain: 'Debt owed in dollars becomes a bigger number in birr when the birr loses value against the dollar.',
    means: 'Part of the rise is a change in measurement caused by the float, not new borrowing alone. The ratio has begun to come down.',
    watch: 'This is the one headline measure that is higher than before.'
  },
  printing: {
    big: '0',
    bigL: 'new direct advances from the central bank',
    plain: '“Printing money” means the central bank lends the government newly created money, which pushes prices up.',
    means: 'The government now pays for its budget from taxes and borrowing, not from new money.',
    watch: 'The commitment has to hold year after year to matter.'
  }
};
/* Who is reading? Pick a role to see what the numbers mean for you */

/* Who is reading? Pick a role to see what the numbers mean for you */
const personas = [{
  id: 'import',
  label: 'I buy or sell imported goods',
  chapter: 'gap',
  big: '100%+ → 11%',
  bigL: 'gap between street and bank price of the dollar',
  says: 'Before July 2024 the bank sold dollars at one price while the street charged about double. By May 2026 the difference had narrowed to around 11%.',
  caveat: 'It has moved between 10% and 20% since October 2025, so it can still swing.'
}, {
  id: 'export',
  label: 'I grow or sell for export',
  chapter: 'exports',
  big: 'USD 3.8bn → 8.3bn',
  bigL: 'goods exports in one year',
  says: 'Goods sold abroad more than doubled in 2024/25 after four years stuck between USD 3.6 and 4.1 billion. Early reports put 2025/26 higher again, near USD 10.7 billion.',
  caveat: 'The 2025/26 export figure is preliminary and comes from press reports, not yet from the National Bank.'
}, {
  id: 'home',
  label: 'I shop for my household',
  chapter: 'prices',
  big: '33.9% → 11.7%',
  bigL: 'average yearly inflation',
  says: 'Prices still rise every year, but far more slowly than in 2021/22.',
  caveat: 'Monthly inflation rose from 9.7% in December 2025 to 14.9% in September 2026, so many families may not feel the improvement yet.'
}, {
  id: 'public',
  label: 'I rely on public services',
  chapter: 'revenue',
  big: '7.3% → 10.8%',
  bigL: 'revenue as a share of GDP',
  says: 'The government is collecting a larger share of the economy as revenue, which is what pays for schools, roads and clinics.',
  caveat: 'Debt as a share of the economy is higher than before the float (35.5% to 45.3%), though it has started to ease.'
}];

/* Timeline: how we got here */
const timeline = [{
  y: '2019',
  t: 'Reform agenda launched',
  d: 'The Homegrown Economic Reform Agenda begins, setting out structural changes to the economy.',
  chapter: ''
}, {
  y: '2021/22',
  t: 'Inflation peaks',
  d: 'Average inflation reaches 33.9%, the highest year on this page.',
  chapter: 'prices'
}, {
  y: '2022/23',
  t: 'Reserves at their thinnest',
  d: 'Foreign reserves cover only 0.5 months of imports, about two weeks.',
  chapter: 'reserves'
}, {
  y: 'Jul 2024',
  t: 'The birr is floated',
  d: 'Banks begin trading dollars at market prices. A four-year IMF-supported programme is approved the same month.',
  chapter: 'gap'
}, {
  y: '2024/25',
  t: 'Exports double',
  d: 'Goods exports reach USD 8.3 billion, up from USD 3.8 billion. Growth is 9.2%.',
  chapter: 'exports'
}, {
  y: 'Dec 2025',
  t: 'No new central bank advances',
  d: 'The IMF’s check at end-December 2025 finds no new direct advances to the government.',
  chapter: 'printing'
}, {
  y: 'May 2026',
  t: 'Dollar gap near 11%',
  d: 'The difference between the bank and parallel-market price of the dollar is around 11%.',
  chapter: 'gap'
}, {
  y: 'Jul 2026',
  t: 'Exports near USD 10.7bn',
  d: 'Early reports put 2025/26 goods exports near USD 10.7 billion, about half of it gold. The figure is preliminary.',
  chapter: 'exports'
}, {
  y: 'Sep 2026',
  t: 'Inflation back to 14.9%',
  d: 'Monthly inflation, 9.7% in December 2025, has climbed again.',
  chapter: 'prices'
}];

/* Plain-English glossary */
const glossary = [{
  q: 'What does “floating the birr” mean?',
  a: 'Before July 2024 the National Bank decided the price of the dollar. After the float, banks buy and sell dollars at prices set by supply and demand, the way most traded goods are priced.'
}, {
  q: 'What is the parallel market?',
  a: 'The informal market where people buy and sell dollars outside the banks. When the bank price is held low, the street price is usually higher. The difference is called the premium.'
}, {
  q: 'What does “months of imports” mean?',
  a: 'It is a way to size the country’s dollar savings. If reserves cover 2.1 months of imports, the country could pay for about two months of everything it buys from abroad with no new dollars coming in.'
}, {
  q: 'What is GDP, and why show things as a share of it?',
  a: 'GDP is the total value of what the country produces in a year. Showing revenue or debt as a share of GDP keeps the comparison fair as the economy grows and prices change.'
}, {
  q: 'What is the fiscal year?',
  a: 'Ethiopia’s budget year runs from July to June. “2024/25” means July 2024 to June 2025.'
}, {
  q: 'Why do some figures say “estimate”?',
  a: 'The 2025/26 year was not finished when the IMF made these projections in June 2026. They will be replaced by final figures when they are published.'
}];

/* Hero: headline facts, stepped through with Previous / Next */
const coinFacts = [{
  k: 'Economic growth',
  v: '8.1% → 9.2%',
  s: 'real GDP growth, 2023/24 to 2024/25',
  chapter: 'growth'
}, {
  k: 'Exports',
  v: 'USD 3.8bn → 8.3bn',
  s: '2023/24 to 2024/25',
  chapter: 'exports'
}, {
  k: 'Average inflation',
  v: '26.6% → 11.7%',
  s: '2023/24 to 2025/26 (est.)',
  chapter: 'prices'
}, {
  k: 'Reserves',
  v: '0.7 → 2.1 months',
  s: 'of imports, 2023/24 to 2025/26 (est.)',
  chapter: 'reserves'
}, {
  k: 'Dollar gap',
  v: '100%+ → about 11%',
  s: 'street vs bank price, mid-2024 to May 2026',
  chapter: 'gap'
}];

/* Coin stacks: one coin per slice of the bar */
const COIN_H = 7;

const chapters = [{
  id: 'gap',
  short: 'Exchange rate'
}, {
  id: 'prices',
  short: 'Prices'
}, {
  id: 'growth',
  short: 'Growth'
}, {
  id: 'exports',
  short: 'Exports'
}, {
  id: 'reserves',
  short: 'Reserves'
}, {
  id: 'revenue',
  short: 'Revenue'
}, {
  id: 'deficit',
  short: 'Deficit'
}, {
  id: 'debt',
  short: 'Debt'
}, {
  id: 'printing',
  short: 'Central bank'
}];
/* ---------------- geometry (narrower drawing on phones) ---------------- */

const n = FY.length;

const firstIdx = (s: Series) => s.values.findIndex(v => v != null);
/* ---------------- state ---------------- */

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* Before / latest / change chip above the chart */
function describe(s: Series) {
  const b = s.base ?? FLOAT_AFTER;
  const a = n - 1;
  const v0 = s.values[b] as number;
  const v1 = s.values[a] as number;
  const d = v1 - v0;
  const sign = d > 0 ? '+' : d < 0 ? '−' : '';
  const pts = s.unit.startsWith('%');
  const txt = s.id === 'exports' ? `${sign}USD ${Math.abs(d).toFixed(1)} bn` : pts ? `${sign}${Math.abs(d).toFixed(1)} pts` : `${sign}${Math.abs(d).toFixed(1)} months`;
  const good = d === 0 ? true : d > 0 === (s.better === 'up');
  return {
    b,
    a,
    v0,
    v1,
    d,
    txt,
    good,
    f0: s.fmt(v0),
    f1: s.fmt(v1)
  };
}

/* Scorecard with sparklines */
const SW = 124,
  SH = 36;

function spark(s: Series) {
  const vals = s.values;
  const nums = vals.filter((v): v is number => v != null);
  const lo = Math.min(...nums),
    hi = Math.max(...nums);
  const pad = 4;
  const pt = (v: number, i: number) => [pad + (SW - pad * 2) * (i / (vals.length - 1)), SH - pad - (v - lo) / Math.max(1e-9, hi - lo) * (SH - pad * 2)] as const;
  let d = '';
  vals.forEach((v, i) => {
    if (v == null) return;
    const [x, y] = pt(v, i);
    d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  });
  const last = pt(vals[vals.length - 1] as number, vals.length - 1);
  const hinge = pad + (SW - pad * 2) * ((FLOAT_AFTER + 0.5) / (vals.length - 1));
  return {
    d,
    lx: last[0],
    ly: last[1],
    hinge
  };
}

const STATUS: Record<string, string> = {
  prices: 'Lower; monthly rate rising since Dec 2025',
  growth: 'Higher; 2025/26 is an estimate',
  exports: 'More than doubled; 2025/26 preliminary',
  reserves: 'Higher; below 3 months of imports',
  revenue: 'Higher share of GDP',
  deficit: 'Below 2021/22; up from 1.2% in 2024/25',
  debt: 'Above 2023/24; lower than 2024/25'
};

const verdict = (_good: boolean, id: string) => STATUS[id];

const scoreExtra = [{
  id: 'gap',
  label: 'Parallel-market premium',
  unit: 'street vs bank price of the dollar',
  base: 'mid-2024',
  f0: '100%+',
  f1: '≈ 11%',
  last: 'May 2026',
  txt: '≈ −90 pts',
  good: true,
  verdict: 'Narrower; has moved between 10% and 20%'
}, {
  id: 'printing',
  label: 'Central bank financing',
  unit: 'new direct advances to government',
  base: 'before',
  f0: 'Yes',
  f1: 'None',
  last: 'Dec 2025',
  txt: 'Stopped',
  good: true,
  verdict: 'None at the Dec 2025 check'
}];
/* Progress and remaining challenges */

/* Progress and remaining challenges */
const working = [{
  t: 'Average inflation is estimated at 11.7% in 2025/26, down from 33.9% in 2021/22',
  c: 'prices'
}, {
  t: 'Real GDP growth of 9.2% in 2024/25, the highest in the period shown',
  c: 'growth'
}, {
  t: 'Goods exports more than doubled in 2024/25',
  c: 'exports'
}, {
  t: 'Reserves cover 2.1 months of imports, up from 0.7',
  c: 'reserves'
}, {
  t: 'Revenue has risen from 7.3% to 10.8% of GDP',
  c: 'revenue'
}, {
  t: 'No new central bank advances to the government',
  c: 'printing'
}];

const watch = [{
  t: 'Monthly inflation has risen again, to 14.9% in September 2026',
  c: 'prices'
}, {
  t: 'The street price of the dollar still sits 10–20% above the bank rate',
  c: 'gap'
}, {
  t: 'Reserves are still below the three months of imports often treated as a minimum',
  c: 'reserves'
}, {
  t: 'Debt is 45.3% of GDP, above the 35.5% before the float',
  c: 'debt'
}, {
  t: 'Gold and coffee are close to 80% of exports',
  c: 'exports'
}, {
  t: 'The deficit widened from 1.2% to 2.0% of GDP',
  c: 'deficit'
}];
/* Key figures band under the hero */

/* Key figures band under the hero */
const kpis = [{
  c: 'prices',
  l: 'Average inflation',
  v: '11.7%',
  from: 'from 26.6%',
  good: true,
  dir: '▼'
}, {
  c: 'growth',
  l: 'Real GDP growth',
  v: '9.2%',
  from: 'from 8.1%',
  good: true,
  dir: '▲'
}, {
  c: 'exports',
  l: 'Goods exports',
  v: 'USD 10.7bn',
  from: 'from USD 3.8bn',
  good: true,
  dir: '▲',
  flag: 'prelim.'
}, {
  c: 'reserves',
  l: 'Reserves',
  v: '2.1 months',
  from: 'from 0.7',
  good: true,
  dir: '▲'
}, {
  c: 'revenue',
  l: 'Revenue',
  v: '10.8% of GDP',
  from: 'from 7.3%',
  good: true,
  dir: '▲'
}];
/* Data quality notes */

/* Data quality notes */
const dataNotes = [{
  ind: 'Average inflation',
  yrs: '2020/21–2025/26',
  src: 'IMF CR 24/253, 25/188, 26/174',
  st: '2025/26 is an IMF estimate'
}, {
  ind: 'Real GDP growth',
  yrs: '2020/21–2025/26',
  src: 'IMF CR 24/253, 25/188, 26/174',
  st: '2024/25 was revised to 9.2% (7.2% in the 2025 report); 2025/26 is an estimate'
}, {
  ind: 'Goods exports',
  yrs: '2020/21–2024/25',
  src: 'National Bank of Ethiopia',
  st: 'Final'
}, {
  ind: 'Goods exports',
  yrs: '2025/26',
  src: 'Press reports (Capital Ethiopia, AMECO)',
  st: 'Preliminary: reports range from USD 10.7 to 11.2 bn; National Bank figure pending'
}, {
  ind: 'Reserves',
  yrs: '2020/21–2025/26',
  src: 'IMF reports',
  st: '2023/24 was revised from 0.5 to 0.7 months; 2025/26 is an estimate'
}, {
  ind: 'Revenue, % of GDP',
  yrs: '2021/22–2025/26',
  src: 'IMF reports',
  st: 'Starts in 2021/22: no figure on the same basis is published for 2020/21'
}, {
  ind: 'Budget deficit',
  yrs: '2020/21–2025/26',
  src: 'IMF reports',
  st: 'Including grants; 2025/26 is an estimate'
}, {
  ind: 'Public debt',
  yrs: '2020/21–2025/26',
  src: 'IMF reports',
  st: 'Revised between reports; the latest report is used'
}, {
  ind: 'Parallel-market premium',
  yrs: 'Mid-2024, May 2026',
  src: 'IMF statements',
  st: 'Approximate: the IMF gives “above 100%” and “around 11%”'
}, {
  ind: 'Monthly inflation',
  yrs: 'Dec 2025–Sep 2026',
  src: 'Ethiopian Statistics Service, via Trading Economics',
  st: 'To be confirmed against ESS bulletins'
}, {
  ind: 'Central bank financing',
  yrs: 'Since July 2024',
  src: 'IMF CR 26/174',
  st: 'Confirmed at the December 2025 check'
}];
/* Tooltip */

let chartRO: ResizeObserver | null = null;

let raf = 0;

let chapterJump = false;

let storyHeaderRO: ResizeObserver | null = null;

/* ---------------- headline results (count up) ---------------- */
const results = [{
  chapter: 'prices',
  label: 'Average inflation',
  from: 26.6,
  to: 11.7,
  fmt: (v: number) => `${v.toFixed(1)}%`,
  span: '2023/24 → 2025/26 (est.)',
  good: true
}, {
  chapter: 'growth',
  label: 'Real GDP growth',
  from: 8.1,
  to: 9.2,
  fmt: (v: number) => `${v.toFixed(1)}%`,
  span: '2023/24 → 2025/26 (est.)',
  good: true
}, {
  chapter: 'exports',
  label: 'Goods exports',
  from: 3.8,
  to: 8.3,
  fmt: (v: number) => `$${v.toFixed(1)}bn`,
  span: '2023/24 → 2024/25',
  good: true
}, {
  chapter: 'reserves',
  label: 'Reserves, months of imports',
  from: 0.7,
  to: 2.1,
  fmt: (v: number) => v.toFixed(1),
  span: '2023/24 → 2025/26 (est.)',
  good: true
}, {
  chapter: 'revenue',
  label: 'Revenue, % of GDP',
  from: 7.3,
  to: 10.8,
  fmt: (v: number) => `${v.toFixed(1)}%`,
  span: '2023/24 → 2025/26 (est.)',
  good: true
}, {
  chapter: 'deficit',
  label: 'Budget deficit, % of GDP',
  from: 4.2,
  to: 2.0,
  fmt: (v: number) => `${v.toFixed(1)}%`,
  span: '2021/22 → 2025/26 (est.)',
  good: true
}, {
  chapter: 'gap',
  label: 'Parallel-market premium',
  from: 100,
  to: 11,
  fmt: (v: number) => v >= 99.5 ? '100%+' : `${Math.round(v)}%`,
  span: 'Mid-2024 → May 2026',
  good: true
}, {
  chapter: 'debt',
  label: 'Public debt, % of GDP',
  from: 35.5,
  to: 45.3,
  fmt: (v: number) => `${v.toFixed(1)}%`,
  span: '2023/24 → 2025/26 (est.)',
  good: false
}];

let resultsObs: IntersectionObserver | null = null;

const cell = (v: number | null, d = 1) => v == null ? '–' : v.toFixed(d);

let journeyRaf = 0;

let shellEntranceObserver: IntersectionObserver | null = null;

/* ---- Understand the reform agenda (March 2020 public version) ---- */
const AGENDA_URL = 'https://www.mofed.gov.et/media/filer_public/38/78/3878265a-1565-4be4-8ac9-dee9ea1f4f1a/a_homegrown_economic_reform_agenda-_a_pathway_to_prosperity_-_public_version_-_march_2020-.pdf';

type AgendaEvidence = {
  label: string;
  chapter?: string;
  tl?: number;
};

type AgendaTopic = {
  id: string;
  name: string;
  ref: string;
  page: string;
  challenge: string;
  reform: string;
  benefit?: string;
  more?: string[];
  evidence?: AgendaEvidence[];
};

type AgendaPillar = {
  id: string;
  n: string;
  name: string;
  section: string;
  page: string;
  lead: string;
  aim: string;
  topics: AgendaTopic[];
  other?: {
    name: string;
    ref: string;
    page: string;
  }[];
};

const agendaPillars: AgendaPillar[] = [{
  id: 'macro',
  n: '01',
  name: 'Macro-financial reforms',
  section: 'Section 4.2',
  page: '15',
  lead: 'The first pillar covers public finances and state-owned enterprises, the foreign exchange market, monetary policy and financial regulation, public financial institutions, and financial sector development.',
  aim: 'The Executive Summary frames the agenda as a way to safeguard macro-financial stability and rebalance and sustain growth.',
  topics: [{
    id: 'pf',
    name: 'Public finances and state-owned enterprises',
    ref: 'Section 4.2.1',
    page: '16',
    challenge: 'Public investment was financed largely by borrowing and domestic credit, on a narrow tax base. State-owned enterprises took a large share of bank credit.',
    reform: 'Raise tax revenue, including revised VAT and excise laws and digital tax administration. Spend public money more efficiently. Restructure state-owned enterprises, including partial privatisation.',
    more: ['The text cites a fiscal deficit of about 3% of GDP and a tax potential of up to 20% of GDP.', 'Sections of the document describe the intended deficit path differently, so no deficit target is summarised here. Check the original.'],
    evidence: [{
      label: 'Revenue chart',
      chapter: 'revenue'
    }, {
      label: 'Deficit chart',
      chapter: 'deficit'
    }]
  }, {
    id: 'fx',
    name: 'Foreign exchange',
    ref: 'Section 4.2.2',
    page: '17',
    challenge: 'An overvalued official exchange rate and a growing gap between the parallel-market and official rates discouraged exports. The agenda describes the resulting real appreciation as equivalent to a tax on exports (Section 2, p. 11). Shortages of foreign exchange also constrained trade.',
    reform: 'Move gradually to a market-based exchange rate regime. The agenda lists five transition measures, including correcting the overvaluation and gradually easing foreign exchange controls for the private sector. The National Bank of Ethiopia would intervene in the interbank market rather than set the rate itself.',
    benefit: 'Address external imbalances (Executive Summary, p. 2) and remove a disincentive to exports. The public version gives no numerical exchange-rate targets.',
    more: ['The agenda names distortions in the foreign exchange market, and state-enterprise activity that drives demand for foreign currency, as part of the problem. The fix pairs market reform with streamlined state-enterprise activity.', 'It states that there would be no controls on current account transactions under the new regime.', 'Market-sensitive information was removed from the public version before publication (cover note). It gives no dates or numerical targets for the exchange rate in the passages checked.', 'Later developments are separate from this proposal. See the timeline for July 2024, when banks began trading dollars at market-set prices.'],
    evidence: [{
      label: 'Chart: Two prices for one dollar',
      chapter: 'gap'
    }, {
      label: 'Timeline: July 2024, the birr is floated',
      tl: 3
    }, {
      label: 'Timeline: May 2026, dollar gap',
      tl: 6
    }]
  }, {
    id: 'mp',
    name: 'Monetary policy and financial regulation',
    ref: 'Section 4.2.3',
    page: '18',
    challenge: 'High inflation, and direct central bank advances to the budget, weakened price stability.',
    reform: 'Reduce direct advances. Move to market-based monetary instruments and interest-rate policy. Build treasury-bill and interbank markets. Repeal the 27% requirement on banks to buy National Bank bills.',
    more: ['The document describes the 27% requirement differently in two places: as a share of new lending (Section 1.2) and as a share of the portfolio (Section 4.2.5).'],
    evidence: [{
      label: 'Inflation chart',
      chapter: 'prices'
    }, {
      label: 'Central bank financing chart',
      chapter: 'printing'
    }]
  }, {
    id: 'pb',
    name: 'Public financial institutions',
    ref: 'Section 4.2.4',
    page: '18',
    challenge: 'Public banks were exposed to the state-owned enterprises they lend to.',
    reform: 'The government would take over distressed state-enterprise debt held by the Commercial Bank of Ethiopia. Read the section for the full set of measures.'
  }, {
    id: 'fs',
    name: 'Financial sector and capital markets',
    ref: 'Section 4.2.5',
    page: '19',
    challenge: 'Private credit was low, and the credit bureau covered under 5% of adults.',
    reform: 'Expand the credit bureau, promote digital payments and financial inclusion, and develop capital markets.'
  }]
}, {
  id: 'structural',
  n: '02',
  name: 'Structural reforms',
  section: 'Section 4.3',
  page: '20',
  lead: 'The second pillar sets out measures to ease constraints on private investment: doing business, trade barriers, public institutions, logistics, power and telecoms.',
  aim: 'The Executive Summary says the agenda aims to create an economic environment that supports higher private investment and structural transformation.',
  other: [{
    name: 'Improving governance and capacity of public institutions',
    ref: 'Section 4.3.3',
    page: '22'
  }],
  topics: [{
    id: 'biz',
    name: 'Ease of doing business',
    ref: 'Section 4.3.1',
    page: '21',
    challenge: 'Licensing, bureaucracy, unclear rules, and slow tax and customs procedures discourage firms.',
    reform: 'Streamline licensing, clarify agency mandates and review rules for entering and exiting markets.'
  }, {
    id: 'trade',
    name: 'Trade barriers',
    ref: 'Section 4.3.2',
    page: '22',
    challenge: 'High tariffs on inputs and non-tariff barriers raise costs and hold back exports.',
    reform: 'Revise tariffs, simplify trade procedures, ratify the continental free trade agreement and pursue WTO accession.',
    evidence: [{
      label: 'Exports chart',
      chapter: 'exports'
    }]
  }, {
    id: 'log',
    name: 'Logistics',
    ref: 'Section 4.3.4',
    page: '23',
    challenge: 'Weak logistics services raise the cost of moving goods and hold back exports.',
    reform: 'Liberalise logistics services and digitise customs.'
  }, {
    id: 'pow',
    name: 'Power',
    ref: 'Section 4.3.5',
    page: '24',
    challenge: 'Tariffs below cost recovery and weak utility performance strain the sector.',
    reform: 'Restore cost-reflective tariffs, strengthen institutions, and widen private and off-grid participation.'
  }, {
    id: 'tel',
    name: 'Telecoms',
    ref: 'Section 4.3.6',
    page: '25',
    challenge: 'Limited coverage, high prices and poor quality constrain private sector growth.',
    reform: 'Issue new licences, partially privatise Ethio telecom and strengthen the regulators.'
  }]
}, {
  id: 'sectoral',
  n: '03',
  name: 'Sectoral reforms',
  section: 'Section 4.4',
  page: '26',
  lead: 'The third pillar sets plans for five sectors: agriculture, mining, manufacturing, tourism, and ICT and the digital economy.',
  aim: 'The Executive Summary describes a goal of a robust, resilient and diversified middle-income economy.',
  topics: [{
    id: 'agri',
    name: 'Agriculture',
    ref: 'Section 4.4.1',
    page: '26',
    challenge: 'Land fragmentation, limited inputs and finance, and weak market links keep productivity and marketable surplus low.',
    reform: 'Land-lease laws, extension services, livestock health, market linkages, import substitution and agricultural finance.',
    evidence: [{
      label: 'Growth chart',
      chapter: 'growth'
    }]
  }, {
    id: 'min',
    name: 'Mining',
    ref: 'Section 4.4.2',
    page: '29',
    challenge: 'Artisanal mining dominates, and large projects stall over licensing and regulation.',
    reform: 'Formalise artisanal miners, revise licensing, modernise the mining cadastre, and promote geological data and community engagement.'
  }, {
    id: 'man',
    name: 'Manufacturing',
    ref: 'Section 4.4.3',
    page: '31',
    challenge: 'Manufacturing is about 6% of GDP, with weak input supply, limited productivity and poorly integrated industrial parks.',
    reform: 'Strengthen industrial parks, links to local suppliers, worker skills (TVET) and industrial relations.'
  }, {
    id: 'tou',
    name: 'Tourism',
    ref: 'Section 4.4.4',
    page: '34',
    challenge: 'Tourism potential is large but underused, with weak infrastructure and limited product variety.',
    reform: 'Target mid-budget visitors, improve site infrastructure and online booking, modernise marketing, and link tourism to local agriculture and crafts.'
  }, {
    id: 'ict',
    name: 'ICT and the digital economy',
    ref: 'Section 4.4.5',
    page: '36',
    challenge: 'ICT changes quickly, so prescriptive regulation struggles to keep pace. Access and service quality remain limited.',
    reform: 'Scale up e-government, digital payments and a national addressing system. Expand broadband and digital ID, train digital skills, use sandbox-style regulation, and promote IT-enabled service exports.',
    more: ['Page numbers for this section differ between the contents list (p. 36) and the body text we read (pp. 37-38). Check the original.']
  }]
}];

const agendaMem: Record<string, string> = {
  macro: 'fx',
  structural: 'overview',
  sectoral: 'overview'
};

let agendaLast: HTMLElement | null = null;

export default function ReformStory({ children }: { children?: ReactNode }) {

Object.entries(betterMap).forEach(([k, v]) => {
  series[k].better = v;
});

series.deficit.base = 1; // deficit is compared with 2021/22, the widest year
/* Extra reserves detail for tooltips (USD million) */

const personaId = ref('import');

const persona = computed(() => personas.find(p => p.id === personaId.value)!);
/* Timeline: how we got here */

const tlIdx = ref(0);
/* Plain-English glossary */

const openQ = ref<number | null>(0);
/* Hero: headline facts, stepped through with Previous / Next */

const coinIdx = ref(0);

const coinSpin = ref(false);

const coinFact = computed(() => coinFacts[coinIdx.value]);

function setFact(k: number) {
  if (coinSpin.value || k === coinIdx.value) return;
  coinSpin.value = true;
  setTimeout(() => {
    coinIdx.value = (k + coinFacts.length) % coinFacts.length;
  }, reduced.value ? 0 : 180);
  setTimeout(() => {
    coinSpin.value = false;
  }, reduced.value ? 0 : 420);
}

const prevFact = () => setFact(coinIdx.value - 1);

function flipCoin() {
  if (coinSpin.value) return;
  coinSpin.value = true;
  setTimeout(() => {
    coinIdx.value = (coinIdx.value + 1) % coinFacts.length;
  }, reduced.value ? 0 : 180);
  setTimeout(() => {
    coinSpin.value = false;
  }, reduced.value ? 0 : 420);
}

const heroEl = elRef<HTMLElement | null>(null);

function toResults() {
  document.getElementById('rs-results')?.scrollIntoView({
    behavior: reduced.value ? 'auto' : 'smooth',
    block: 'start'
  });
}

function startStory() {
  document.querySelector('.rs-story')?.scrollIntoView({
    behavior: reduced.value ? 'auto' : 'smooth',
    block: 'start'
  });
}
/* Coin stacks: one coin per slice of the bar */

function coinsFor(s: Series, v: number) {
  const h = B.value - yOf(s, v);
  return Math.max(1, Math.round(h / COIN_H));
}

/* ---------------- geometry (narrower drawing on phones) ---------------- */
const narrow = ref(false);

const chartAspect = ref(0);

const labelK = ref(1);

const H = computed(() => narrow.value ? 400 : 420);
// Fill wide chart panels without stretching the type or changing the outer layout.

// Fill wide chart panels without stretching the type or changing the outer layout.
const W = computed(() => Math.max(narrow.value ? 380 : 640, H.value * chartAspect.value));

const L = computed(() => Math.max(narrow.value ? 36 : 64, 44 * labelK.value));

const R = computed(() => W.value - Math.max(narrow.value ? 14 : 28, 20 * labelK.value));

const gapGutter = computed(() => Math.max(90, 88 * labelK.value));

const T = computed(() => narrow.value ? 66 : 70);

const B = computed(() => narrow.value ? 330 : 340);

const xAt = (i: number) => L.value + (R.value - L.value) * (i + 0.5) / n;

const hingeX = computed(() => (xAt(FLOAT_AFTER) + xAt(FLOAT_AFTER + 1)) / 2);

const yOf = (s: Series, v: number) => B.value - v / s.yMax * (B.value - T.value);

const band = computed(() => (R.value - L.value) / n);

const fyLabel = (fy: string) => narrow.value ? fy.slice(2) : fy;

function linePath(s: Series, from: number, to: number) {
  let d = '';
  for (let i = from; i <= to; i++) {
    const v = s.values[i];
    if (v == null) continue;
    d += (d ? 'L' : 'M') + xAt(i).toFixed(1) + ' ' + yOf(s, v).toFixed(1);
  }
  return d;
}

/* ---------------- state ---------------- */
const activeStep = ref(0);

const progress = ref(0); // 0..1 scroll progress within the active step

// 0..1 scroll progress within the active step
const hover = ref<number | null>(null);

const pinned = ref<number | null>(null);

const showMonthly = ref(false);

const gapPhaseOverride = ref<'before' | 'after' | null>(null);

const showTable = ref(false);

const reduced = ref(false);

const headerH = ref(88);

const step = computed(() => steps[activeStep.value]);

const chapter = computed(() => step.value.chapter);

const cur = computed<Series | null>(() => series[chapter.value] ?? null);

const gapPhase = computed(() => gapPhaseOverride.value ?? (step.value.phase || 'before'));

const draw = computed(() => reduced.value ? 1 : Math.min(1, Math.max(0, progress.value * 1.6 + 0.15)));

const axisOn = computed(() => !!cur.value && !(chapter.value === 'prices' && showMonthly.value));

const shownIdx = computed(() => hover.value ?? pinned.value);

const beforeDraw = computed(() => clamp(draw.value / 0.55));

const afterDraw = computed(() => clamp((draw.value - 0.55) / 0.45));

const pointOn = (i: number) => i <= FLOAT_AFTER ? beforeDraw.value >= (i + 1) / (FLOAT_AFTER + 1) - 0.001 : afterDraw.value >= (i - FLOAT_AFTER) / (n - 1 - FLOAT_AFTER) - 0.001;
/* Monthly mini-chart geometry (prices chapter) */
/* On phones the Jan–Apr gap is compressed so month labels at readable size do not collide */

/* Monthly mini-chart geometry (prices chapter) */
/* On phones the Jan–Apr gap is compressed so month labels at readable size do not collide */
const mpos = (k: number) => !narrow.value ? k : k <= 0 ? 0 : k < 5 ? k * 2 / 5 : k - 3;

const mx = (k: number) => L.value + 24 + (R.value - L.value - 48) * (mpos(k) / (narrow.value ? 6 : 9));

const my = (v: number) => B.value - v / 20 * (B.value - T.value);

const monthlyPath = computed(() => monthly.map((p, j) => (j ? 'L' : 'M') + mx(p.k).toFixed(1) + ' ' + my(p.v).toFixed(1)).join(''));
/* Before / latest / change chip above the chart */

const delta = computed(() => {
  const s = cur.value;
  if (!s || chapter.value === 'prices' && showMonthly.value) return null;
  const x = describe(s);
  return {
    l0: FY[x.b],
    v0: x.f0,
    l1: FY[x.a] + (s.id === 'exports' ? ' (prelim.)' : ' (est.)'),
    v1: x.f1,
    txt: x.txt,
    good: x.good
  };
});
/* Scorecard with sparklines */

const scoreRows = computed(() => {
  const rows = ['prices', 'growth', 'exports', 'reserves', 'revenue', 'deficit', 'debt'].map(id => {
    const s = series[id];
    const x = describe(s);
    return {
      id,
      label: s.label,
      unit: s.unit,
      base: FY[x.b],
      f0: x.f0,
      f1: x.f1,
      last: id === 'exports' ? 'prelim.' : 'est.',
      txt: x.txt,
      good: x.good,
      verdict: verdict(x.good, id),
      sp: spark(s)
    };
  });
  return [rows[0], rows[1], rows[2], rows[3], rows[4], rows[5], rows[6]];
});

/* Tooltip */
const tip = computed(() => {
  const s = cur.value;
  const i = shownIdx.value;
  if (!s || i == null || chapter.value === 'prices' && showMonthly.value) return null;
  const v = s.values[i];
  if (v == null) return {
    i,
    x: xAt(i),
    y: B.value - 30,
    title: FY[i],
    value: 'No comparable figure',
    side: '',
    src: '',
    est: false
  };
  const extra = s.id === 'reserves' && reservesUsd[i] != null ? ` · USD ${(reservesUsd[i]! / 1000).toFixed(1)} bn` : '';
  return {
    i,
    x: xAt(i),
    y: yOf(s, v),
    title: `${FY[i]}${i === EST ? s.id === 'exports' ? ' (preliminary)' : ' (estimate)' : ''}`,
    value: s.fmt(v) + extra,
    side: i > FLOAT_AFTER ? 'After the float' : 'Before the float',
    src: s.source(i),
    est: i === EST
  };
});
/* Chart labels: keep a constant on-screen size however the SVG is scaled.
--k = SVG user units per screen pixel (viewBox uses the default xMidYMid meet). */

/* Chart labels: keep a constant on-screen size however the SVG is scaled.
--k = SVG user units per screen pixel (viewBox uses the default xMidYMid meet). */
const chartSvg = elRef<SVGSVGElement | null>(null);

function measureChart() {
  const el = chartSvg.value;
  if (!el) return;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const aspect = r.width / r.height;
  if (Math.abs(chartAspect.value - aspect) > 0.001) chartAspect.value = aspect;
  const scale = Math.min(r.width / W.value, r.height / H.value);
  if (scale > 0) labelK.value = 1 / scale;
}

watchRef(narrow, () => nextTick(measureChart));
/* ---------------- scrolling ---------------- */

/* ---------------- scrolling ---------------- */
const stepEls = ref<HTMLElement[]>([]);

function onScroll() {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    if (chapterJump) return;
    const vh = window.innerHeight;
    const mobileStory = window.matchMedia('(max-width: 899px) and (min-height: 651px)').matches;
    const panelBottom = mobileStory ? document.querySelector('.rs-sticky')?.getBoundingClientRect().bottom ?? 0 : 0;
    const mid = mobileStory ? Math.min(vh - 24, Math.max(vh * 0.72, panelBottom + 32)) : vh * 0.55;
    let best = activeStep.value;
    stepEls.value.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) best = i;
    });
    if (best !== activeStep.value) {
      activeStep.value = best;
      hover.value = null;
      pinned.value = null;
      if (steps[best].chapter !== 'prices') showMonthly.value = false;
      gapPhaseOverride.value = null;
    }
    const el = stepEls.value[activeStep.value];
    if (el) {
      const r = el.getBoundingClientRect();
      progress.value = clamp((mid - r.top) / Math.max(1, r.height * 0.7));
    }
  });
}

async function goTo(chapterId: string) {
  const idx = steps.findIndex(s => s.chapter === chapterId);
  const el = stepEls.value[idx];
  if (!el) return;
  chapterJump = true;
  activeStep.value = idx;
  hover.value = null;
  pinned.value = null;
  if (chapterId !== 'prices') showMonthly.value = false;
  gapPhaseOverride.value = null;
  await nextTick();
  const mobileStory = window.matchMedia('(max-width: 899px) and (min-height: 651px)').matches;
  const panelHeight = mobileStory ? document.querySelector('.rs-sticky')?.getBoundingClientRect().height ?? 0 : 0;
  const top = el.getBoundingClientRect().top + window.scrollY - headerH.value - panelHeight - 24;
  window.scrollTo({
    top,
    behavior: reduced.value || mobileStory ? 'auto' : 'smooth'
  });
  window.setTimeout(() => {
    chapterJump = false;
    onScroll();
  }, reduced.value || mobileStory ? 120 : 700);
}

function selectPoint(i: number) {
  pinned.value = pinned.value === i ? null : i;
}
/* ---------------- headline results (count up) ---------------- */

const counted = ref(0);

const resultsEl = elRef<HTMLElement | null>(null);

function countUp() {
  if (reduced.value) {
    counted.value = 1;
    return;
  }
  const t0 = performance.now();
  const tick = (t: number) => {
    const k = Math.min(1, (t - t0) / 1400);
    counted.value = 1 - Math.pow(1 - k, 3);
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
/* ---------------- data table + download ---------------- */

/* ---------------- data table + download ---------------- */
const tableRows = computed(() => [{
  fy: '2019/20',
  pre: true,
  after: false,
  prices: 19.9,
  growth: 6.1,
  exports: null,
  reserves: null,
  revenue: null,
  deficit: null,
  debt: null
}, ...FY.map((fy, i) => ({
  fy: fy + (i === EST ? ' (est.)' : ''),
  pre: false,
  after: i > FLOAT_AFTER,
  prices: series.prices.values[i],
  growth: series.growth.values[i],
  exports: series.exports.values[i],
  reserves: series.reserves.values[i],
  revenue: series.revenue.values[i],
  deficit: series.deficit.values[i],
  debt: series.debt.values[i]
}))]);

function downloadCsv() {
  const head = 'Fiscal year,Average inflation (%),Real GDP growth (%),Goods exports (USD bn),Reserves (months of imports),Revenue (% of GDP),Budget deficit incl. grants (% of GDP),Public debt (% of GDP)';
  const body = tableRows.value.map(r => [r.fy, cell(r.prices), cell(r.growth), cell(r.exports, 2), cell(r.reserves), cell(r.revenue), cell(r.deficit), cell(r.debt)].join(','));
  const note = '"2025/26 values are IMF estimates (June 2026); 2025/26 exports are a preliminary press-reported figure. 2019/20: inflation and growth from NBE; other series begin 2020/21."';
  const blob = new Blob([[head, ...body, '', note].join('\n')], {
    type: 'text/csv'
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'mof-homegrown-reform-indicators.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

onMounted(async () => {
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mq = window.matchMedia('(max-width: 899px)');
  narrow.value = mq.matches;
  mq.addEventListener('change', e => {
    narrow.value = e.matches;
  });
  const hdr = document.querySelector('header');
  if (hdr) {
    const syncHeader = () => {
      headerH.value = Math.round(hdr.getBoundingClientRect().height);
    };
    syncHeader();
    if ('ResizeObserver' in window) {
      storyHeaderRO = new ResizeObserver(syncHeader);
      storyHeaderRO.observe(hdr);
    }
  }
  await nextTick();
  window.addEventListener('scroll', onScroll, {
    passive: true
  });
  window.addEventListener('resize', onScroll);
  onScroll();
  try {
    const qp = new URLSearchParams(window.location.search);
    const ch = qp.get('chapter');
    const ev = qp.get('event');
    if (ch || ev) setTimeout(() => {
      if (ev !== null && !isNaN(Number(ev))) selectJourney(Number(ev));else if (ch) goTo(ch as any);
    }, 400);
  } catch (e) {/* ignore */}
  resultsObs = new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) {
      countUp();
      resultsObs?.disconnect();
    }
  }, {
    threshold: 0.3
  });
  if (resultsEl.value) resultsObs.observe(resultsEl.value);
  if (chartSvg.value && 'ResizeObserver' in window) {
    chartRO = new ResizeObserver(measureChart);
    chartRO.observe(chartSvg.value);
  }
  measureChart();
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
  resultsObs?.disconnect();
  chartRO?.disconnect();
  storyHeaderRO?.disconnect();
});
/* The visible timeline follows ordinary page scrolling independently of the charts. */

/* The visible timeline follows ordinary page scrolling independently of the charts. */
const journeyTrack = elRef<HTMLElement | null>(null);

function syncJourney() {
  if (journeyRaf) return;
  journeyRaf = requestAnimationFrame(() => {
    journeyRaf = 0;
    const track = journeyTrack.value;
    const pin = track?.querySelector<HTMLElement>('.rs-journey-pin');
    if (!track || !pin || getComputedStyle(pin).position !== 'sticky') return;
    const distance = track.offsetHeight - pin.offsetHeight;
    if (distance <= 0) return;
    const amount = clamp((headerH.value + 16 - track.getBoundingClientRect().top) / distance);
    tlIdx.value = Math.min(timeline.length - 1, Math.floor(amount * timeline.length));
  });
}

function selectJourney(index: number) {
  const next = Math.max(0, Math.min(timeline.length - 1, index));
  const track = journeyTrack.value;
  const pin = track?.querySelector<HTMLElement>('.rs-journey-pin');
  if (!track || !pin) return;
  tlIdx.value = next;
  if (getComputedStyle(pin).position !== 'sticky') return;
  const distance = track.offsetHeight - pin.offsetHeight;
  const amount = next === 0 ? 0 : (next + .35) / timeline.length;
  window.scrollTo({
    top: track.getBoundingClientRect().top + window.scrollY - headerH.value - 16 + distance * amount,
    behavior: 'auto'
  });
}

watchRef(tlIdx, async () => {
  await nextTick();
  const rail = journeyTrack.value?.querySelector<HTMLElement>('.rs-journey-rail');
  const selected = rail?.querySelector<HTMLElement>('[aria-current="step"]');
  if (rail && selected && rail.scrollWidth > rail.clientWidth) {
    rail.scrollTo({
      left: selected.offsetLeft - rail.offsetLeft - (rail.clientWidth - selected.offsetWidth) / 2,
      behavior: reduced.value ? 'auto' : 'smooth'
    });
  }
});

onMounted(() => {
  window.addEventListener('scroll', syncJourney, {
    passive: true
  });
  window.addEventListener('resize', syncJourney);
  syncJourney();
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', syncJourney);
  window.removeEventListener('resize', syncJourney);
  if (journeyRaf) cancelAnimationFrame(journeyRaf);
});

/* Disclosure state belongs only to the supporting page sections. */

/* Disclosure state belongs only to the supporting page sections. */
const shellOpen = reactive({
  compare: false,
  terms: false,
  data: false,
  sources: false
});

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') return;
  shellEntranceObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('rs-shell-seen');
        shellEntranceObserver?.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });
  document.querySelectorAll('.rs-journey-intro, .rs-meaning .rs-shell-heading, .rs-takeaways, .rs-evidence-heading').forEach(el => shellEntranceObserver?.observe(el));
});

onBeforeUnmount(() => shellEntranceObserver?.disconnect());
/* ---- Understand the reform agenda (March 2020 public version) ---- */

const agendaPillar = ref('macro');

const agendaSel = ref('fx');

const agendaMore = reactive<Record<string, boolean>>({});

const agDetail = elRef<HTMLElement | null>(null);

const agendaCur = computed(() => agendaPillars.find(p => p.id === agendaPillar.value) as AgendaPillar);

const agendaT = computed(() => agendaCur.value.topics.find(t => t.id === agendaSel.value));

function agendaPick(id: string) {
  agendaMem[agendaPillar.value] = agendaSel.value;
  agendaPillar.value = id;
  agendaSel.value = agendaMem[id];
}

function agendaKey(e: KeyboardEvent) {
  const ids = agendaPillars.map(p => p.id);
  let i = ids.indexOf(agendaPillar.value);
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i = (i + 1) % ids.length;else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = (i + ids.length - 1) % ids.length;else if (e.key === 'Home') i = 0;else if (e.key === 'End') i = ids.length - 1;else return;
  e.preventDefault();
  agendaPick(ids[i]);
  nextTick(() => document.getElementById('ag-tab-' + ids[i])?.focus());
}

async function agendaSelect(id: string) {
  agendaSel.value = id;
  if (!window.matchMedia('(max-width: 759px)').matches) return;
  await nextTick();
  const el = agDetail.value;
  if (!el) return;
  el.scrollIntoView({
    behavior: reduced.value ? 'auto' : 'smooth',
    block: 'start'
  });
}

function agendaTimeline(k: number) {
  selectJourney(k);
  nextTick(() => {
    const pin = journeyTrack.value?.querySelector<HTMLElement>('.rs-journey-pin');
    if (pin && getComputedStyle(pin).position !== 'sticky') {
      document.getElementById('rs-journey-event')?.scrollIntoView({
        behavior: reduced.value ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  });
}

const agendaOpen = ref(false);

const agDialog = elRef<HTMLElement | null>(null);

async function agendaOpenModal() {
  agendaLast = document.activeElement as HTMLElement | null;
  agendaOpen.value = true;
  document.body.style.overflow = 'hidden';
  await nextTick();
  agDialog.value?.querySelector<HTMLElement>('.ag-x')?.focus();
}

function agendaClose(restore = true) {
  agendaOpen.value = false;
  document.body.style.overflow = '';
  if (restore) nextTick(() => agendaLast?.focus());
}

function agendaModalKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.stopPropagation();
    agendaClose();
    return;
  }
  if (e.key !== 'Tab' || !agDialog.value) return;
  const f = [...agDialog.value.querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]')].filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0],
    last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

onBeforeUnmount(() => {
  document.body.style.overflow = '';
});

async function agendaEvidence(e: AgendaEvidence) {
  agendaClose(false);
  await nextTick();
  if (e.tl !== undefined) agendaTimeline(e.tl);else if (e.chapter) goTo(e.chapter);
}

  return (<div  className={"rs"} style={sx({
  '--rs-top': headerH.value + 16 + 'px'
})} data-v-e8ee1946=""><section  ref={(el: any) => { heroEl.value = el }} aria-labelledby={"rs-title"} className={"rs-ph rs-clean-hero"} data-v-e8ee1946=""><div  aria-hidden={"true"} className={"rs-flow"} data-v-e8ee1946=""><svg  viewBox={"0 0 1440 420"} preserveAspectRatio={"xMaxYMax slice"} fill={"none"} focusable={"false"} data-v-e8ee1946=""><defs  data-v-e8ee1946=""><linearGradient  id={"rs-flow-fill"} x1={"0"} y1={"0"} x2={"0"} y2={"1"} data-v-e8ee1946=""><stop  offset={"0"} stopColor={"#c9a55c"} stopOpacity={".11"} data-v-e8ee1946="" /><stop  offset={"1"} stopColor={"#c9a55c"} stopOpacity={"0"} data-v-e8ee1946="" /></linearGradient></defs><path  d={"M-16 240.6L0 242.2L16 243.7L32 245.1L48 246.2L64 247.1L80 247.7L96 248.2L112 248.4L128 248.4L144 248.3L160 247.9L176 247.4L192 246.7L208 245.9L224 245.0L240 244.0L256 242.9L272 241.9L288 240.8L304 239.7L320 238.7L336 237.7L352 236.8L368 235.9L384 235.0L400 234.3L416 233.5L432 232.8L448 232.0L464 231.3L480 230.4L496 229.5L512 228.5L528 227.4L544 226.1L560 224.7L576 223.1L592 221.4L608 219.5L624 217.5L640 215.3L656 213.1L672 210.9L688 208.7L704 206.5L720 204.5L736 202.8L752 201.3L768 200.1L784 199.4L800 199.1L816 199.3L832 200.0L848 201.3L864 203.2L880 205.6L896 208.6L912 212.1L928 216.1L944 220.5L960 225.2L976 230.2L992 235.3L1008 240.4L1024 245.5L1040 250.5L1056 255.2L1072 259.5L1088 263.4L1104 266.8L1120 269.7L1136 272.0L1152 273.6L1168 274.6L1184 274.9L1200 274.7L1216 273.9L1232 272.6L1248 270.8L1264 268.6L1280 266.2L1296 263.5L1312 260.6L1328 257.7L1344 254.8L1360 251.9L1376 249.2L1392 246.6L1408 244.2L1424 241.9L1440 239.8L1456 237.9L1456 420L-16 420Z"} fill={"url(#rs-flow-fill)"} stroke={"none"} data-v-e8ee1946="" /><g  strokeWidth={"1"} strokeLinejoin={"round"} className={"rs-flow-lines"} data-v-e8ee1946=""><path  d={"M-16 216.9L0 216.7L16 216.5L32 216.2L48 215.9L64 215.6L80 215.3L96 215.1L112 214.9L128 214.8L144 214.7L160 214.8L176 214.9L192 215.2L208 215.5L224 216.0L240 216.6L256 217.2L272 217.9L288 218.7L304 219.4L320 220.1L336 220.7L352 221.2L368 221.5L384 221.6L400 221.5L416 221.0L432 220.3L448 219.2L464 217.7L480 215.8L496 213.5L512 210.8L528 207.8L544 204.3L560 200.6L576 196.6L592 192.4L608 188.0L624 183.5L640 179.0L656 174.6L672 170.2L688 166.1L704 162.2L720 158.6L736 155.4L752 152.6L768 150.2L784 148.2L800 146.7L816 145.7L832 145.0L848 144.8L864 144.9L880 145.4L896 146.1L912 147.0L928 148.1L944 149.2L960 150.4L976 151.6L992 152.8L1008 153.9L1024 154.8L1040 155.7L1056 156.5L1072 157.1L1088 157.7L1104 158.2L1120 158.7L1136 159.2L1152 159.8L1168 160.6L1184 161.4L1200 162.4L1216 163.7L1232 165.2L1248 166.9L1264 168.8L1280 171.0L1296 173.3L1312 175.7L1328 178.3L1344 180.8L1360 183.2L1376 185.5L1392 187.6L1408 189.3L1424 190.5L1440 191.3L1456 191.5"} stroke={"currentColor"} strokeOpacity={"0.07"} data-v-e8ee1946="" /><path  d={"M-16 221.3L0 221.5L16 221.5L32 221.6L48 221.5L64 221.4L80 221.3L96 221.1L112 220.9L128 220.8L144 220.7L160 220.6L176 220.7L192 220.7L208 220.9L224 221.2L240 221.5L256 221.9L272 222.3L288 222.8L304 223.3L320 223.8L336 224.2L352 224.6L368 224.8L384 224.9L400 224.7L416 224.3L432 223.6L448 222.6L464 221.2L480 219.5L496 217.4L512 214.9L528 212.0L544 208.8L560 205.3L576 201.4L592 197.4L608 193.1L624 188.7L640 184.3L656 179.9L672 175.6L688 171.5L704 167.6L720 164.0L736 160.8L752 158.0L768 155.7L784 153.9L800 152.6L816 151.8L832 151.5L848 151.6L864 152.2L880 153.3L896 154.6L912 156.3L928 158.1L944 160.2L960 162.3L976 164.5L992 166.6L1008 168.6L1024 170.6L1040 172.4L1056 174.0L1072 175.4L1088 176.6L1104 177.7L1120 178.6L1136 179.4L1152 180.1L1168 180.8L1184 181.5L1200 182.2L1216 183.1L1232 184.0L1248 185.0L1264 186.2L1280 187.6L1296 189.1L1312 190.7L1328 192.4L1344 194.1L1360 195.8L1376 197.5L1392 198.9L1408 200.1L1424 201.0L1440 201.4L1456 201.4"} stroke={"#91aaa9"} strokeOpacity={"0.09"} data-v-e8ee1946="" /><path  d={"M-16 225.5L0 226.1L16 226.5L32 226.8L48 227.0L64 227.1L80 227.1L96 227.0L112 226.9L128 226.8L144 226.6L160 226.5L176 226.4L192 226.3L208 226.2L224 226.2L240 226.3L256 226.4L272 226.5L288 226.7L304 227.0L320 227.2L336 227.4L352 227.6L368 227.6L384 227.6L400 227.3L416 226.9L432 226.3L448 225.3L464 224.1L480 222.5L496 220.6L512 218.4L528 215.8L544 212.9L560 209.6L576 206.0L592 202.2L608 198.3L624 194.1L640 189.9L656 185.7L672 181.6L688 177.6L704 173.8L720 170.3L736 167.2L752 164.6L768 162.4L784 160.7L800 159.5L816 158.9L832 158.9L848 159.4L864 160.4L880 161.9L896 163.8L912 166.1L928 168.7L944 171.5L960 174.4L976 177.4L992 180.4L1008 183.4L1024 186.2L1040 188.8L1056 191.2L1072 193.4L1088 195.3L1104 196.9L1120 198.3L1136 199.4L1152 200.3L1168 200.9L1184 201.5L1200 201.9L1216 202.3L1232 202.7L1248 203.1L1264 203.6L1280 204.1L1296 204.7L1312 205.4L1328 206.2L1344 207.0L1360 207.9L1376 208.7L1392 209.4L1408 210.0L1424 210.4L1440 210.4L1456 210.2"} stroke={"currentColor"} strokeOpacity={"0.12"} data-v-e8ee1946="" /><path  d={"M-16 229.6L0 230.5L16 231.2L32 231.8L48 232.3L64 232.6L80 232.8L96 232.8L112 232.8L128 232.7L144 232.5L160 232.2L176 232.0L192 231.7L208 231.4L224 231.2L240 230.9L256 230.7L272 230.6L288 230.5L304 230.4L320 230.3L336 230.2L352 230.2L368 230.0L384 229.8L400 229.5L416 229.0L432 228.4L448 227.5L464 226.4L480 225.0L496 223.4L512 221.4L528 219.1L544 216.5L560 213.7L576 210.5L592 207.1L608 203.5L624 199.7L640 195.8L656 191.9L672 188.1L688 184.4L704 180.8L720 177.6L736 174.7L752 172.2L768 170.1L784 168.6L800 167.6L816 167.2L832 167.4L848 168.2L864 169.5L880 171.4L896 173.8L912 176.5L928 179.7L944 183.1L960 186.7L976 190.5L992 194.3L1008 198.0L1024 201.6L1040 205.0L1056 208.2L1072 211.0L1088 213.5L1104 215.7L1120 217.4L1136 218.9L1152 219.9L1168 220.6L1184 221.1L1200 221.3L1216 221.3L1232 221.1L1248 220.9L1264 220.6L1280 220.3L1296 220.0L1312 219.8L1328 219.6L1344 219.5L1360 219.4L1376 219.3L1392 219.3L1408 219.2L1424 218.9L1440 218.6L1456 218.0"} stroke={"#91aaa9"} strokeOpacity={"0.15"} data-v-e8ee1946="" /><path  d={"M-16 233.5L0 234.7L16 235.8L32 236.6L48 237.3L64 237.8L80 238.1L96 238.3L112 238.4L128 238.3L144 238.1L160 237.8L176 237.4L192 236.9L208 236.5L224 236.0L240 235.4L256 234.9L272 234.5L288 234.0L304 233.6L320 233.2L336 232.8L352 232.5L368 232.1L384 231.7L400 231.3L416 230.7L432 230.1L448 229.3L464 228.3L480 227.1L496 225.7L512 224.0L528 222.1L544 219.9L560 217.5L576 214.8L592 211.9L608 208.7L624 205.4L640 202.0L656 198.6L672 195.2L688 191.8L704 188.7L720 185.7L736 183.1L752 180.8L768 179.0L784 177.7L800 176.9L816 176.7L832 177.1L848 178.1L864 179.7L880 181.9L896 184.5L912 187.7L928 191.3L944 195.2L960 199.3L976 203.6L992 208.0L1008 212.4L1024 216.7L1040 220.7L1056 224.5L1072 228.0L1088 231.1L1104 233.7L1120 235.9L1136 237.6L1152 238.8L1168 239.6L1184 240.0L1200 240.0L1216 239.7L1232 239.1L1248 238.2L1264 237.2L1280 236.1L1296 235.0L1312 233.8L1328 232.6L1344 231.6L1360 230.5L1376 229.6L1392 228.6L1408 227.8L1424 226.9L1440 226.0L1456 225.0"} stroke={"currentColor"} strokeOpacity={"0.19"} data-v-e8ee1946="" /><path  d={"M-16 237.2L0 238.7L16 239.9L32 241.0L48 241.9L64 242.6L80 243.2L96 243.5L112 243.6L128 243.6L144 243.4L160 243.0L176 242.5L192 242.0L208 241.3L224 240.6L240 239.8L256 239.0L272 238.2L288 237.5L304 236.7L320 236.0L336 235.3L352 234.7L368 234.0L384 233.4L400 232.8L416 232.2L432 231.5L448 230.7L464 229.9L480 228.9L496 227.7L512 226.4L528 224.8L544 223.1L560 221.1L576 219.0L592 216.6L608 214.1L624 211.4L640 208.5L656 205.7L672 202.8L688 200.0L704 197.3L720 194.7L736 192.5L752 190.6L768 189.0L784 188.0L800 187.4L816 187.4L832 188.0L848 189.2L864 190.9L880 193.3L896 196.2L912 199.6L928 203.4L944 207.6L960 212.1L976 216.9L992 221.7L1008 226.6L1024 231.3L1040 235.9L1056 240.2L1072 244.2L1088 247.7L1104 250.8L1120 253.4L1136 255.4L1152 256.8L1168 257.7L1184 258.0L1200 257.9L1216 257.3L1232 256.3L1248 254.9L1264 253.3L1280 251.5L1296 249.5L1312 247.4L1328 245.4L1344 243.3L1360 241.3L1376 239.5L1392 237.7L1408 236.0L1424 234.5L1440 233.0L1456 231.6"} stroke={"#91aaa9"} strokeOpacity={"0.23"} data-v-e8ee1946="" /><path  d={"M-16 243.7L0 245.5L16 247.1L32 248.6L48 249.9L64 251.0L80 251.8L96 252.4L112 252.7L128 252.8L144 252.7L160 252.4L176 251.8L192 251.1L208 250.2L224 249.1L240 247.9L256 246.7L272 245.4L288 244.0L304 242.7L320 241.4L336 240.1L352 238.9L368 237.8L384 236.7L400 235.7L416 234.9L432 234.1L448 233.3L464 232.6L480 232.0L496 231.3L512 230.6L528 229.9L544 229.1L560 228.3L576 227.3L592 226.2L608 225.0L624 223.7L640 222.3L656 220.9L672 219.4L688 217.9L704 216.4L720 215.1L736 213.8L752 212.8L768 212.1L784 211.7L800 211.7L816 212.1L832 213.1L848 214.5L864 216.4L880 218.9L896 221.9L912 225.4L928 229.4L944 233.8L960 238.5L976 243.5L992 248.7L1008 254.0L1024 259.2L1040 264.4L1056 269.3L1072 273.9L1088 278.0L1104 281.7L1120 284.8L1136 287.2L1152 289.0L1168 290.1L1184 290.5L1200 290.3L1216 289.3L1232 287.8L1248 285.7L1264 283.1L1280 280.2L1296 276.9L1312 273.4L1328 269.7L1344 266.0L1360 262.4L1376 258.8L1392 255.5L1408 252.3L1424 249.4L1440 246.8L1456 244.4"} stroke={"#91aaa9"} strokeOpacity={"0.23"} data-v-e8ee1946="" /><path  d={"M-16 246.4L0 248.3L16 250.1L32 251.7L48 253.1L64 254.3L80 255.3L96 256.0L112 256.5L128 256.7L144 256.6L160 256.3L176 255.8L192 255.0L208 254.1L224 252.9L240 251.7L256 250.3L272 248.8L288 247.2L304 245.6L320 244.1L336 242.6L352 241.1L368 239.8L384 238.5L400 237.4L416 236.4L432 235.5L448 234.8L464 234.2L480 233.6L496 233.2L512 232.9L528 232.5L544 232.2L560 231.9L576 231.6L592 231.2L608 230.7L624 230.2L640 229.6L656 228.9L672 228.2L688 227.5L704 226.8L720 226.2L736 225.6L752 225.2L768 224.9L784 225.0L800 225.3L816 226.0L832 227.1L848 228.6L864 230.6L880 233.0L896 235.9L912 239.4L928 243.2L944 247.5L960 252.1L976 257.0L992 262.0L1008 267.3L1024 272.5L1040 277.6L1056 282.6L1072 287.2L1088 291.5L1104 295.3L1120 298.5L1136 301.1L1152 303.0L1168 304.2L1184 304.7L1200 304.4L1216 303.5L1232 301.8L1248 299.5L1264 296.6L1280 293.3L1296 289.6L1312 285.6L1328 281.3L1344 277.0L1360 272.7L1376 268.5L1392 264.4L1408 260.6L1424 257.1L1440 254.0L1456 251.2"} stroke={"currentColor"} strokeOpacity={"0.19"} data-v-e8ee1946="" /><path  d={"M-16 248.9L0 250.8L16 252.7L32 254.3L48 255.9L64 257.1L80 258.2L96 259.0L112 259.6L128 259.9L144 260.0L160 259.8L176 259.3L192 258.6L208 257.6L224 256.5L240 255.1L256 253.6L272 252.0L288 250.3L304 248.6L320 246.9L336 245.2L352 243.5L368 242.0L384 240.6L400 239.3L416 238.2L432 237.3L448 236.5L464 236.0L480 235.6L496 235.4L512 235.3L528 235.4L544 235.5L560 235.7L576 236.0L592 236.3L608 236.6L624 236.8L640 237.1L656 237.3L672 237.4L688 237.5L704 237.6L720 237.7L736 237.8L752 238.1L768 238.4L784 238.9L800 239.6L816 240.6L832 241.9L848 243.5L864 245.5L880 247.8L896 250.7L912 253.9L928 257.5L944 261.5L960 265.8L976 270.4L992 275.2L1008 280.2L1024 285.2L1040 290.2L1056 295.0L1072 299.6L1088 303.8L1104 307.6L1120 310.9L1136 313.5L1152 315.5L1168 316.8L1184 317.4L1200 317.1L1216 316.2L1232 314.5L1248 312.1L1264 309.1L1280 305.5L1296 301.5L1312 297.2L1328 292.5L1344 287.8L1360 283.0L1376 278.2L1392 273.6L1408 269.3L1424 265.3L1440 261.7L1456 258.5"} stroke={"#91aaa9"} strokeOpacity={"0.15"} data-v-e8ee1946="" /><path  d={"M-16 251.0L0 253.0L16 254.8L32 256.5L48 258.1L64 259.4L80 260.6L96 261.5L112 262.2L128 262.6L144 262.8L160 262.7L176 262.3L192 261.6L208 260.8L224 259.6L240 258.3L256 256.8L272 255.2L288 253.4L304 251.6L320 249.8L336 247.9L352 246.2L368 244.5L384 243.0L400 241.6L416 240.4L432 239.5L448 238.7L464 238.2L480 238.0L496 238.0L512 238.2L528 238.6L544 239.1L560 239.9L576 240.7L592 241.7L608 242.7L624 243.7L640 244.8L656 245.8L672 246.8L688 247.8L704 248.7L720 249.6L736 250.5L752 251.4L768 252.3L784 253.3L800 254.5L816 255.8L832 257.2L848 259.0L864 261.0L880 263.3L896 265.9L912 268.9L928 272.2L944 275.8L960 279.7L976 283.9L992 288.3L1008 292.9L1024 297.5L1040 302.1L1056 306.6L1072 311.0L1088 315.0L1104 318.7L1120 321.9L1136 324.5L1152 326.5L1168 327.8L1184 328.4L1200 328.3L1216 327.4L1232 325.8L1248 323.4L1264 320.4L1280 316.8L1296 312.7L1312 308.2L1328 303.3L1344 298.3L1360 293.2L1376 288.1L1392 283.1L1408 278.4L1424 274.1L1440 270.1L1456 266.7"} stroke={"currentColor"} strokeOpacity={"0.12"} data-v-e8ee1946="" /><path  d={"M-16 252.9L0 254.8L16 256.5L32 258.2L48 259.8L64 261.2L80 262.4L96 263.4L112 264.2L128 264.7L144 265.0L160 265.0L176 264.8L192 264.2L208 263.5L224 262.5L240 261.2L256 259.8L272 258.2L288 256.5L304 254.6L320 252.8L336 250.9L352 249.1L368 247.4L384 245.8L400 244.4L416 243.2L432 242.2L448 241.5L464 241.1L480 240.9L496 241.1L512 241.5L528 242.2L544 243.2L560 244.4L576 245.8L592 247.4L608 249.1L624 250.8L640 252.7L656 254.5L672 256.4L688 258.2L704 260.0L720 261.7L736 263.3L752 264.9L768 266.5L784 268.1L800 269.7L816 271.3L832 273.0L848 274.9L864 276.9L880 279.1L896 281.5L912 284.2L928 287.1L944 290.3L960 293.7L976 297.4L992 301.2L1008 305.3L1024 309.4L1040 313.5L1056 317.5L1072 321.5L1088 325.2L1104 328.6L1120 331.6L1136 334.1L1152 336.0L1168 337.4L1184 338.0L1200 338.0L1216 337.2L1232 335.7L1248 333.4L1264 330.6L1280 327.1L1296 323.0L1312 318.5L1328 313.7L1344 308.6L1360 303.3L1376 298.1L1392 293.0L1408 288.1L1424 283.5L1440 279.3L1456 275.7"} stroke={"#91aaa9"} strokeOpacity={"0.09"} data-v-e8ee1946="" /><path  d={"M-16 254.5L0 256.3L16 257.9L32 259.6L48 261.1L64 262.4L80 263.7L96 264.7L112 265.6L128 266.2L144 266.7L160 266.8L176 266.7L192 266.4L208 265.8L224 264.9L240 263.8L256 262.5L272 261.1L288 259.5L304 257.7L320 256.0L336 254.1L352 252.4L368 250.7L384 249.1L400 247.7L416 246.5L432 245.5L448 244.9L464 244.5L480 244.5L496 244.9L512 245.5L528 246.5L544 247.9L560 249.5L576 251.4L592 253.5L608 255.8L624 258.2L640 260.8L656 263.4L672 266.1L688 268.7L704 271.3L720 273.8L736 276.2L752 278.6L768 280.8L784 282.9L800 285.0L816 287.0L832 289.0L848 291.0L864 293.0L880 295.1L896 297.3L912 299.7L928 302.2L944 304.9L960 307.7L976 310.8L992 314.0L1008 317.4L1024 320.8L1040 324.3L1056 327.8L1072 331.2L1088 334.4L1104 337.4L1120 340.1L1136 342.4L1152 344.2L1168 345.4L1184 346.1L1200 346.2L1216 345.5L1232 344.2L1248 342.2L1264 339.6L1280 336.3L1296 332.5L1312 328.2L1328 323.5L1344 318.6L1360 313.5L1376 308.3L1392 303.2L1408 298.3L1424 293.7L1440 289.5L1456 285.8"} stroke={"currentColor"} strokeOpacity={"0.07"} data-v-e8ee1946="" /></g><g  stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"} className={"rs-art-gold"} data-v-e8ee1946=""><path  pathLength={"1"} d={"M-16 240.6L0 242.2L16 243.7L32 245.1L48 246.2L64 247.1L80 247.7L96 248.2L112 248.4L128 248.4L144 248.3L160 247.9L176 247.4L192 246.7L208 245.9L224 245.0L240 244.0L256 242.9L272 241.9L288 240.8L304 239.7L320 238.7L336 237.7L352 236.8L368 235.9L384 235.0L400 234.3L416 233.5L432 232.8L448 232.0L464 231.3L480 230.4L496 229.5L512 228.5L528 227.4L544 226.1L560 224.7L576 223.1L592 221.4L608 219.5L624 217.5L640 215.3L656 213.1L672 210.9L688 208.7L704 206.5L720 204.5L736 202.8L752 201.3L768 200.1L784 199.4L800 199.1L816 199.3L832 200.0L848 201.3L864 203.2L880 205.6L896 208.6L912 212.1L928 216.1L944 220.5L960 225.2L976 230.2L992 235.3L1008 240.4L1024 245.5L1040 250.5L1056 255.2L1072 259.5L1088 263.4L1104 266.8L1120 269.7L1136 272.0L1152 273.6L1168 274.6L1184 274.9L1200 274.7L1216 273.9L1232 272.6L1248 270.8L1264 268.6L1280 266.2L1296 263.5L1312 260.6L1328 257.7L1344 254.8L1360 251.9L1376 249.2L1392 246.6L1408 244.2L1424 241.9L1440 239.8L1456 237.9"} data-v-e8ee1946="" /></g></svg></div><div  className={"rs-wrap"} data-v-e8ee1946=""><nav  aria-label={"Breadcrumb"} className={"rs-crumbs"} data-v-e8ee1946=""><RouterLink  to={"/"} data-v-e8ee1946="">{"Home"}</RouterLink><span  aria-hidden={"true"} data-v-e8ee1946="">{"/"}</span><span  aria-current={"page"} data-v-e8ee1946="">{"Homegrown Economic Reform"}</span></nav><div  className={"rs-clean-grid"} data-v-e8ee1946=""><div  className={"rs-clean-copy"} data-v-e8ee1946=""><p  className={"rs-kicker"} data-v-e8ee1946="">{"Homegrown Economic Reform"}</p><h1  id={"rs-title"} className={"rs-title"} data-v-e8ee1946="">{"The reform in figures"}</h1><p  className={"rs-dek"} data-v-e8ee1946="">{"Explore Ethiopia’s economic changes since July 2024."}</p><div  className={"rs-cta"} data-v-e8ee1946=""><button  type={"button"} aria-haspopup={"dialog"} onClick={($event: any) => { agendaOpenModal($event) }} className={"rs-btn gold"} data-v-e8ee1946="">{"Understand the reform agenda "}<span  aria-hidden={"true"} data-v-e8ee1946="">{"→"}</span></button></div></div></div></div></section><Transition  name={"ag-pop"}>{(agendaOpen.value) ? <div  onKeyDown={($event: any) => { agendaModalKey($event) }} className={"ag-modal"} data-v-e8ee1946=""><div  onClick={($event: any) => { (async $event => {
  agendaClose();
})($event) }} className={"ag-scrim"} data-v-e8ee1946="" /><div  ref={(el: any) => { agDialog.value = el }} role={"dialog"} aria-modal={"true"} aria-labelledby={"rs-agenda-title"} tabIndex={"-1"} className={"rs-agenda ag-dialog"} data-v-e8ee1946=""><button  type={"button"} aria-label={"Close"} onClick={($event: any) => { (async $event => {
  agendaClose();
})($event) }} className={"ag-x"} data-v-e8ee1946=""><span  aria-hidden={"true"} data-v-e8ee1946="">{"×"}</span></button><div  className={"ag-inner"} data-v-e8ee1946=""><header  className={"ag-top"} data-v-e8ee1946=""><div  className={"ag-head"} data-v-e8ee1946=""><p  className={"rs-eyebrow"} data-v-e8ee1946="">{"The March 2020 reform agenda"}</p><h2  id={"rs-agenda-title"} data-v-e8ee1946="">{"Understand the reform agenda"}</h2><p  data-v-e8ee1946="">{"What the Government’s March 2020 plan proposed, in three parts. These pages describe the plan as written. Later policy decisions and measured results are separate: see the timeline and figures below."}</p></div><div  role={"tablist"} aria-label={"Reform pillars"} onKeyDown={($event: any) => { agendaKey($event) }} className={"ag-tabs"} data-v-e8ee1946="">{vfor(agendaPillars, (p) => <button  key={p.id} id={'ag-tab-' + p.id} type={"button"} role={"tab"} aria-selected={agendaPillar.value === p.id} aria-controls={"ag-panel"} tabIndex={agendaPillar.value === p.id ? 0 : -1} onClick={($event: any) => { (async $event => {
  agendaPick(p.id);
})($event) }} className={cx("ag-tab", {
  on: agendaPillar.value === p.id
})} data-v-e8ee1946=""><span  aria-hidden={"true"} className={"ag-tab-n"} data-v-e8ee1946="">{ds(p.n)}</span><span  data-v-e8ee1946="">{ds(p.name)}</span></button>)}</div></header><div  id={"ag-panel"} role={"tabpanel"} aria-labelledby={'ag-tab-' + agendaPillar.value} className={"ag-body"} data-v-e8ee1946=""><nav  aria-label={"Topics in this pillar"} className={"ag-list"} data-v-e8ee1946=""><ul  data-v-e8ee1946=""><li  data-v-e8ee1946=""><button  type={"button"} aria-current={agendaSel.value === 'overview' ? 'true' : undefined} onClick={($event: any) => { (async $event => {
  agendaSelect('overview');
})($event) }} className={cx("ag-topic", {
  on: agendaSel.value === 'overview'
})} data-v-e8ee1946=""><span  className={"ag-topic-name"} data-v-e8ee1946="">{"Pillar overview"}</span><span  className={"ag-topic-ref"} data-v-e8ee1946="">{ds(agendaCur.value.section) + " · p. " + ds(agendaCur.value.page)}</span></button></li>{vfor(agendaCur.value.topics, (tp) => <li  key={tp.id} data-v-e8ee1946=""><button  type={"button"} aria-current={agendaSel.value === tp.id ? 'true' : undefined} onClick={($event: any) => { (async $event => {
  agendaSelect(tp.id);
})($event) }} className={cx("ag-topic", {
  on: agendaSel.value === tp.id
})} data-v-e8ee1946=""><span  className={"ag-topic-name"} data-v-e8ee1946="">{ds(tp.name)}</span><span  className={"ag-topic-ref"} data-v-e8ee1946="">{ds(tp.ref) + " · p. " + ds(tp.page)}</span></button></li>)}</ul></nav><div  ref={(el: any) => { agDetail.value = el }} className={"ag-detail"} data-v-e8ee1946=""><Transition  name={"ag-fade"} mode={"out-in"}>{(agendaSel.value === 'overview' || !agendaT.value) ? <article  key={agendaCur.value.id + '-ov'} data-v-e8ee1946=""><p  className={"ag-label"} data-v-e8ee1946="">{"Pillar overview"}</p><h3  data-v-e8ee1946="">{ds(agendaCur.value.name)}</h3><p  className={"ag-meta"} data-v-e8ee1946="">{ds(agendaCur.value.section) + " · p. " + ds(agendaCur.value.page)}</p><div  className={"ag-blk"} data-v-e8ee1946=""><p  data-v-e8ee1946="">{ds(agendaCur.value.lead)}</p></div><div  className={"ag-blk"} data-v-e8ee1946=""><h4  data-v-e8ee1946="">{"The stated aim"}</h4><p  data-v-e8ee1946="">{ds(agendaCur.value.aim)}</p></div><div  className={"ag-blk"} data-v-e8ee1946=""><h4  data-v-e8ee1946="">{"What this pillar covers"}</h4><ul  className={"ag-cover"} data-v-e8ee1946="">{vfor(agendaCur.value.topics, (tp) => <li  key={tp.id} data-v-e8ee1946=""><button  type={"button"} onClick={($event: any) => { (async $event => {
  agendaSelect(tp.id);
})($event) }} className={"rs-link"} data-v-e8ee1946="">{ds(tp.name)}</button>{" "}<span  className={"ag-topic-ref"} data-v-e8ee1946="">{ds(tp.ref) + " · p. " + ds(tp.page)}</span></li>)}{vfor(agendaCur.value.other, (o) => <li  key={o.ref} data-v-e8ee1946="">{ds(o.name)}{" "}<span  className={"ag-topic-ref"} data-v-e8ee1946="">{ds(o.ref) + " · p. " + ds(o.page) + " · read in the source"}</span></li>)}</ul></div><p  className={"ag-src"} data-v-e8ee1946=""><strong  data-v-e8ee1946="">{"Read the source"}</strong>{" · "}<a  href={AGENDA_URL} target={"_blank"} rel={"noopener"} data-v-e8ee1946="">{"A Homegrown Economic Reform Agenda, public version, March 2020 (PDF)"}<span  className={"ag-sr"} data-v-e8ee1946="">{" (opens in a new tab)"}</span></a>{" · "}{ds(agendaCur.value.section)}{", p. "}{ds(agendaCur.value.page)}</p></article> : <article  key={agendaT.value.id} data-v-e8ee1946=""><p  className={"ag-label"} data-v-e8ee1946="">{"Proposed in the March 2020 agenda"}</p><h3  data-v-e8ee1946="">{ds(agendaT.value.name)}</h3><p  className={"ag-meta"} data-v-e8ee1946="">{ds(agendaT.value.ref) + " · p. " + ds(agendaT.value.page)}</p><div  className={"ag-blk"} data-v-e8ee1946=""><h4  data-v-e8ee1946="">{"The challenge"}</h4><p  data-v-e8ee1946="">{ds(agendaT.value.challenge)}</p></div><div  className={"ag-blk"} data-v-e8ee1946=""><h4  data-v-e8ee1946="">{"The proposed reform"}</h4><p  data-v-e8ee1946="">{ds(agendaT.value.reform)}</p></div>{(agendaT.value.benefit) ? <div  className={"ag-blk ag-benefit"} data-v-e8ee1946=""><h4  data-v-e8ee1946="">{"The intended benefit"}</h4><p  data-v-e8ee1946="">{ds(agendaT.value.benefit)}</p></div> : null}{(agendaT.value.more) ? <div  className={"ag-blk"} data-v-e8ee1946=""><button  type={"button"} aria-expanded={!!agendaMore[agendaT.value.id]} aria-controls={'ag-more-' + agendaT.value.id} onClick={($event: any) => { (async $event => {
  agendaMore[agendaT.value.id] = !agendaMore[agendaT.value.id];
})($event) }} className={"rs-link ag-more-btn"} data-v-e8ee1946="">{ds(agendaMore[agendaT.value.id] ? 'Hide detail' : 'More detail')}{" "}<span  aria-hidden={"true"} data-v-e8ee1946="">{ds(agendaMore[agendaT.value.id] ? '−' : '+')}</span></button><ul  id={'ag-more-' + agendaT.value.id} className={"ag-more"} style={sx(!(agendaMore[agendaT.value.id]) && { display: 'none' })} data-v-e8ee1946="">{vfor(agendaT.value.more, (m) => <li  key={m} data-v-e8ee1946="">{ds(m)}</li>)}</ul></div> : null}{(agendaT.value.evidence) ? <div  className={"ag-ev"} data-v-e8ee1946=""><h4  data-v-e8ee1946="">{"Explore the evidence"}</h4><p  className={"ag-note-s"} data-v-e8ee1946="">{"Related figures from this page. They show how measures moved over time. They do not on their own show that the reform caused a change."}</p><div  className={"ag-ev-links"} data-v-e8ee1946="">{vfor(agendaT.value.evidence, (e) => <button  key={e.label} type={"button"} onClick={($event: any) => { (async $event => {
  agendaEvidence(e);
})($event) }} className={"rs-link"} data-v-e8ee1946="">{ds(e.label)}{" "}<span  aria-hidden={"true"} data-v-e8ee1946="">{"→"}</span></button>)}</div></div> : null}<p  className={"ag-src"} data-v-e8ee1946=""><strong  data-v-e8ee1946="">{"Read the source"}</strong>{" · "}<a  href={AGENDA_URL} target={"_blank"} rel={"noopener"} data-v-e8ee1946="">{"A Homegrown Economic Reform Agenda, public version, March 2020 (PDF)"}<span  className={"ag-sr"} data-v-e8ee1946="">{" (opens in a new tab)"}</span></a>{" · "}{ds(agendaT.value.ref)}{", p. "}{ds(agendaT.value.page)}</p></article>}</Transition></div></div><p  className={"ag-note ag-full"} data-v-e8ee1946=""><RouterLink  to={"/reform/agenda/"} data-v-e8ee1946="">{"Open the full page version →"}</RouterLink></p><p  className={"ag-note"} data-v-e8ee1946="">{"Summaries are plain-language paraphrases of the March 2020 public version. Page numbers follow the document’s contents list. Market-sensitive information was removed from the document before publication."}</p></div></div></div> : null}</Transition><section  aria-labelledby={"rs-journey-title"} className={"rs-journey"} data-v-e8ee1946=""><div  className={"rs-wrap rs-journey-intro"} data-v-e8ee1946=""><p  className={"rs-eyebrow"} data-v-e8ee1946="">{"The reform timeline"}</p><h2  id={"rs-journey-title"} data-v-e8ee1946="">{"How we got here"}</h2><p  data-v-e8ee1946="">{"The reform agenda began in 2019. July 2024 marked a turning point, when the birr moved to a market-set exchange rate. Trace the milestones, then explore what changed in the figures below."}</p></div><div  ref={(el: any) => { journeyTrack.value = el }} className={"rs-journey-track"} data-v-e8ee1946=""><div  className={"rs-journey-pin"} data-v-e8ee1946=""><div  className={"rs-wrap"} data-v-e8ee1946=""><nav  aria-label={"Reform timeline"} className={"rs-journey-rail"} data-v-e8ee1946="">{vfor(timeline, (event, k) => <button  key={event.y} type={"button"} aria-current={tlIdx.value === k ? 'step' : undefined} aria-label={event.y + ': ' + event.t} aria-controls={"rs-journey-event"} onClick={($event: any) => { (async $event => {
  selectJourney(k);
})($event) }} className={cx("rs-journey-stop", {
  on: tlIdx.value === k,
  passed: tlIdx.value > k,
  turning: k === 3
})} data-v-e8ee1946=""><span  aria-hidden={"true"} className={"rs-journey-dot"} data-v-e8ee1946="" /><span  data-v-e8ee1946="">{ds(event.y)}</span></button>)}</nav><div  className={"rs-journey-feature"} data-v-e8ee1946=""><div  className={"rs-journey-date"} data-v-e8ee1946=""><p  className={"rs-journey-year"} data-v-e8ee1946="">{ds(timeline[tlIdx.value].y)}</p><p  className={"rs-journey-phase"} data-v-e8ee1946="">{ds(tlIdx.value < 3 ? 'Before the float' : tlIdx.value === 3 ? 'The turning point' : 'After the float')}</p></div><Transition  name={"rs-journey-change"} mode={"out-in"}><article  key={tlIdx.value} id={"rs-journey-event"} aria-label={timeline[tlIdx.value].y + ' milestone'} className={"rs-journey-event"} data-v-e8ee1946=""><h3  data-v-e8ee1946="">{ds(timeline[tlIdx.value].t)}</h3><p  data-v-e8ee1946="">{ds(timeline[tlIdx.value].d)}</p>{(timeline[tlIdx.value].chapter) ? <button  type={"button"} onClick={($event: any) => { (async $event => {
  goTo(timeline[tlIdx.value].chapter);
})($event) }} className={"rs-link"} data-v-e8ee1946="">{"Explore the figures "}<span  aria-hidden={"true"} data-v-e8ee1946="">{"↗"}</span></button> : null}</article></Transition></div><div  className={"rs-journey-bottom"} data-v-e8ee1946=""><p  className={"rs-journey-hint"} data-v-e8ee1946=""><span  aria-hidden={"true"} data-v-e8ee1946="">{"↓"}</span>{" Scroll to explore"}</p><div  className={"rs-journey-controls"} data-v-e8ee1946=""><button  type={"button"} aria-label={"Previous milestone"} disabled={tlIdx.value === 0} onClick={($event: any) => { (async $event => {
  selectJourney(tlIdx.value - 1);
})($event) }} data-v-e8ee1946="">{"←"}</button><span  data-v-e8ee1946="">{ds(String(tlIdx.value + 1).padStart(2, '0'))}{" "}<i  aria-hidden={"true"} data-v-e8ee1946="">{"/"}</i>{" "}{ds(String(timeline.length).padStart(2, '0'))}</span><button  type={"button"} aria-label={"Next milestone"} disabled={tlIdx.value === timeline.length - 1} onClick={($event: any) => { (async $event => {
  selectJourney(tlIdx.value + 1);
})($event) }} data-v-e8ee1946="">{"→"}</button></div></div><div  aria-hidden={"true"} className={"rs-journey-progress"} data-v-e8ee1946=""><span  style={sx({
  transform: `scaleX(${tlIdx.value / (timeline.length - 1)})`
})} data-v-e8ee1946="" /></div></div></div></div></section><svg  width={"0"} height={"0"} aria-hidden={"true"} focusable={"false"} style={sx("position:absolute")} data-v-e8ee1946=""><defs  data-v-e8ee1946=""><linearGradient  id={"rsc-edge"} x1={"0"} y1={"0"} x2={"0"} y2={"1"} data-v-e8ee1946=""><stop  offset={"0"} stopColor={"#e6c677"} data-v-e8ee1946="" /><stop  offset={"1"} stopColor={"#8c6620"} data-v-e8ee1946="" /></linearGradient><symbol  id={"rs-coin-line"} viewBox={"0 0 200 200"} data-v-e8ee1946=""><circle  cx={"100"} cy={"100"} r={"96"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} data-v-e8ee1946="" /><circle  cx={"100"} cy={"100"} r={"86"} fill={"none"} stroke={"currentColor"} strokeWidth={"3"} strokeDasharray={"2 5"} data-v-e8ee1946="" /><circle  cx={"100"} cy={"100"} r={"72"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.5"} data-v-e8ee1946="" /><g  stroke={"currentColor"} strokeWidth={"2.5"} strokeLinecap={"round"} data-v-e8ee1946="">{vfor(24, (k) => <line  key={k} x1={"100"} y1={"42"} x2={"100"} y2={"56"} transform={`rotate(${k * 15} 100 100)`} data-v-e8ee1946="" />)}</g><circle  cx={"100"} cy={"100"} r={"30"} fill={"none"} stroke={"currentColor"} strokeWidth={"2.5"} data-v-e8ee1946="" /></symbol></defs></svg><section  aria-label={"The reform in nine measures"} className={"rs-story"} data-v-e8ee1946=""><div  className={"rs-wrap rs-story-grid"} data-v-e8ee1946=""><div  className={"rs-sticky"} data-v-e8ee1946=""><div  className={"rs-panel"} data-v-e8ee1946=""><svg  aria-hidden={"true"} viewBox={"0 0 200 200"} className={"rs-wm"} style={sx({
  transform: `rotate(${activeStep.value * 45 + progress.value * 45}deg)`
})} data-v-e8ee1946=""><use  href={"#rs-coin-line"} data-v-e8ee1946="" /></svg><svg  aria-hidden={"true"} viewBox={"0 0 200 200"} className={"rs-wm2"} style={sx({
  transform: `rotate(${-(activeStep.value * 30 + progress.value * 30)}deg)`
})} data-v-e8ee1946=""><use  href={"#rs-coin-line"} data-v-e8ee1946="" /></svg><nav  aria-label={"Chapters"} className={"rs-rail"} data-v-e8ee1946="">{vfor(chapters, (c, k) => <button  key={c.id} type={"button"} aria-current={chapter.value === c.id ? 'step' : undefined} onClick={($event: any) => { (async $event => {
  goTo(c.id);
})($event) }} className={cx("rs-rail-b", {
  on: chapter.value === c.id
})} data-v-e8ee1946=""><span  className={"rs-rail-n"} data-v-e8ee1946="">{ds(String(k + 1).padStart(2, '0'))}</span><span  className={"rs-rail-t"} data-v-e8ee1946="">{ds(c.short)}</span></button>)}</nav><div  className={"rs-head"} data-v-e8ee1946=""><p  className={"rs-head-k"} data-v-e8ee1946="">{ds(step.value.kicker)}</p><h3  className={"rs-chart-title"} data-v-e8ee1946="">{ds(chapter.value === 'prices' && showMonthly.value ? 'Inflation, month by month' : cur.value ? cur.value.label : chapter.value === 'gap' ? 'The dollar exchange-rate gap' : 'Direct central-bank advances')}</h3>{(cur.value && !(chapter.value === 'prices' && showMonthly.value)) ? <p  className={"rs-head-u"} data-v-e8ee1946="">{ds(cur.value.unit) + " · by fiscal year"}</p> : (chapter.value === 'prices') ? <p  className={"rs-head-u"} data-v-e8ee1946="">{"Year-on-year inflation, latest months"}</p> : (chapter.value === 'gap') ? <p  className={"rs-head-u"} data-v-e8ee1946="">{"Price of one US dollar, with the bank rate set to 100"}</p> : <p  className={"rs-head-u"} data-v-e8ee1946="">{"New direct advances from the National Bank to the government"}</p>}{(delta.value) ? <div  aria-label={"Change over the period"} className={"rs-delta"} data-v-e8ee1946=""><span  data-v-e8ee1946=""><small  data-v-e8ee1946="">{ds(delta.value.l0)}</small>{" "}<b  data-v-e8ee1946="">{ds(delta.value.v0)}</b></span><i  aria-hidden={"true"} data-v-e8ee1946="">{"→"}</i><span  data-v-e8ee1946=""><small  data-v-e8ee1946="">{ds(delta.value.l1)}</small>{" "}<b  data-v-e8ee1946="">{ds(delta.value.v1)}</b></span><em  className={cx(delta.value.good ? 'up' : 'down')} data-v-e8ee1946="">{ds(delta.value.txt)}</em></div> : null}<div  className={"rs-tools"} data-v-e8ee1946="">{(chapter.value === 'gap') ? <div  role={"group"} aria-label={"Compare"} className={"rs-seg"} data-v-e8ee1946=""><button  type={"button"} aria-pressed={gapPhase.value === 'before'} onClick={($event: any) => { (async $event => {
  gapPhaseOverride.value = 'before';
})($event) }} className={cx({
  on: gapPhase.value === 'before'
})} data-v-e8ee1946="">{"Mid-2024"}</button><button  type={"button"} aria-pressed={gapPhase.value === 'after'} onClick={($event: any) => { (async $event => {
  gapPhaseOverride.value = 'after';
})($event) }} className={cx({
  on: gapPhase.value === 'after'
})} data-v-e8ee1946="">{"May 2026"}</button></div> : null}{(chapter.value === 'prices') ? <div  role={"group"} aria-label={"View"} className={"rs-seg"} data-v-e8ee1946=""><button  type={"button"} aria-pressed={!showMonthly.value} onClick={($event: any) => { (async $event => {
  showMonthly.value = false;
})($event) }} className={cx({
  on: !showMonthly.value
})} data-v-e8ee1946="">{"By year"}</button><button  type={"button"} aria-pressed={showMonthly.value} onClick={($event: any) => { (async $event => {
  showMonthly.value = true;
})($event) }} className={cx({
  on: showMonthly.value
})} data-v-e8ee1946="">{"Latest months"}</button></div> : null}</div></div><div  className={"rs-chart"} data-v-e8ee1946=""><svg  ref={(el: any) => { chartSvg.value = el }} viewBox={`0 0 ${W.value} ${H.value}`} role={"group"} aria-label={step.value.title} onPointerLeave={($event: any) => { (async $event => {
  hover.value = null;
})($event) }} style={sx({
  '--k': labelK.value
})} data-v-e8ee1946=""><defs  data-v-e8ee1946=""><linearGradient  id={"rs-after"} x1={"0"} x2={"1"} data-v-e8ee1946=""><stop  offset={"0"} stopColor={"#c9a55c"} stopOpacity={".16"} data-v-e8ee1946="" /><stop  offset={"1"} stopColor={"#c9a55c"} stopOpacity={".03"} data-v-e8ee1946="" /></linearGradient><linearGradient  id={"rs-gold"} x1={"0"} x2={"0"} y1={"0"} y2={"1"} data-v-e8ee1946=""><stop  offset={"0"} stopColor={"#e2c27d"} data-v-e8ee1946="" /><stop  offset={"1"} stopColor={"#b8924a"} data-v-e8ee1946="" /></linearGradient></defs><g  className={cx("rs-frame", {
  on: axisOn.value
})} data-v-e8ee1946=""><rect  x={hingeX.value} y={T.value - 30} width={R.value - hingeX.value} height={B.value - T.value + 30} fill={"url(#rs-after)"} data-v-e8ee1946="" /><line  x1={hingeX.value} x2={hingeX.value} y1={T.value - 34} y2={B.value} className={"rs-hinge"} data-v-e8ee1946="" /><text  x={hingeX.value - 8} y={T.value - 40} textAnchor={"end"} className={"rs-zone"} data-v-e8ee1946="">{ds(narrow.value ? 'Before' : 'Before the float')}</text><text  x={hingeX.value + 8} y={T.value - 40} className={"rs-zone gold"} data-v-e8ee1946="">{ds(narrow.value ? 'After' : 'After · July 2024')}</text><line  x1={L.value} x2={R.value} y1={B.value} y2={B.value} className={"rs-base"} data-v-e8ee1946="" />{vfor(FY, (fy, i) => <text  key={fy} x={xAt(i)} y={B.value + 22 + (narrow.value && i % 2 === 1 ? 19 : 0)} textAnchor={"middle"} className={cx("rs-xl", {
  hot: shownIdx.value === i,
  after: i > FLOAT_AFTER
})} data-v-e8ee1946="">{ds(fyLabel(fy)) + ds(i === EST ? '*' : '')}</text>)}</g>{vfor(Object.values(series), (s) => <g  key={s.id} className={cx("rs-layer", {
  on: chapter.value === s.id && axisOn.value
})} data-v-e8ee1946=""><g  className={"rs-grid"} data-v-e8ee1946="">{vfor(s.ticks, (t) => <g  key={t} data-v-e8ee1946="">{(t > 0) ? <line  x1={L.value} x2={R.value} y1={yOf(s, t)} y2={yOf(s, t)} data-v-e8ee1946="" /> : null}<text  x={L.value - 10} y={yOf(s, t) + 4} textAnchor={"end"} data-v-e8ee1946="">{ds(t)}</text></g>)}</g>{(s.ref) ? <g  className={"rs-ref"} data-v-e8ee1946=""><line  x1={L.value} x2={R.value} y1={yOf(s, s.ref.v)} y2={yOf(s, s.ref.v)} data-v-e8ee1946="" /><text  x={L.value + 6} y={yOf(s, s.ref.v) - 8} data-v-e8ee1946="">{ds(s.ref.label)}</text></g> : null}{(s.kind === 'bar') ? <>{vfor(s.values, (v, i) => <g  key={i} data-v-e8ee1946="">{(v != null) ? <g  className={cx("rs-stack", {
  after: i > FLOAT_AFTER,
  est: i === EST,
  dim: shownIdx.value != null && shownIdx.value !== i,
  on: chapter.value === s.id
})} data-v-e8ee1946="">{vfor(coinsFor(s, v), (k) => <ellipse  key={k} cx={xAt(i)} cy={B.value - (k - 0.5) * COIN_H - 1} rx={band.value * 0.3} ry={COIN_H * 0.62} className={"rs-c"} style={sx({
  transitionDelay: chapter.value === s.id ? `${i * 90 + k * 14}ms` : '0ms'
})} data-v-e8ee1946="" />)}</g> : null}{(v != null) ? <text  x={xAt(i)} y={yOf(s, v) - 12} textAnchor={"middle"} className={cx("rs-val", {
  after: i > FLOAT_AFTER,
  show: chapter.value === s.id
})} style={sx({
  transitionDelay: chapter.value === s.id ? `${400 + i * 90}ms` : '0ms'
})} data-v-e8ee1946="">{ds(v.toFixed(1))}</text> : null}</g>)}</> : <><path  d={linePath(s, firstIdx(s), FLOAT_AFTER)} pathLength={"1"} className={"rs-line"} style={sx({
  strokeDashoffset: chapter.value === s.id ? 1 - beforeDraw.value : 1
})} data-v-e8ee1946="" /><path  d={linePath(s, FLOAT_AFTER, n - 1)} pathLength={"1"} className={"rs-line after"} style={sx({
  strokeDashoffset: chapter.value === s.id ? 1 - afterDraw.value : 1
})} data-v-e8ee1946="" />{vfor(s.values, (v, i) => <g  key={i} data-v-e8ee1946="">{(v != null) ? <><circle  cx={xAt(i)} cy={yOf(s, v)} r={shownIdx.value === i ? 8 : 5.5} className={cx("rs-pt", {
  after: i > FLOAT_AFTER,
  on: chapter.value === s.id && pointOn(i),
  hot: shownIdx.value === i,
  est: i === EST
})} data-v-e8ee1946="" /><text  x={xAt(i)} y={yOf(s, v) - 14} textAnchor={"middle"} className={cx("rs-val", {
  after: i > FLOAT_AFTER,
  show: chapter.value === s.id && pointOn(i)
})} data-v-e8ee1946="">{ds(v.toFixed(1))}</text></> : null}</g>)}</>}{(chapter.value === s.id) ? <g  data-v-e8ee1946="">{vfor(s.values, (v, i) => <rect  key={'h' + i} x={xAt(i) - band.value / 2} y={T.value - 30} width={band.value} height={B.value - T.value + 46} tabIndex={"0"} role={"button"} aria-label={`${FY[i]}: ${v == null ? 'no figure' : s.fmt(v)}`} aria-pressed={pinned.value === i} onPointerEnter={($event: any) => { (async $event => {
  hover.value = i;
})($event) }} onFocus={($event: any) => { (async $event => {
  hover.value = i;
})($event) }} onBlur={($event: any) => { (async $event => {
  hover.value = null;
})($event) }} onClick={($event: any) => { (async $event => {
  selectPoint(i);
})($event) }} onKeyDown={($event: any) => { if ($event.key !== "Enter") return; $event.preventDefault(); (async $event => {
  selectPoint(i);
})($event) }} className={"rs-hit"} data-v-e8ee1946="" />)}</g> : null}</g>)}<g  className={cx("rs-layer", {
  on: chapter.value === 'prices' && showMonthly.value
})} data-v-e8ee1946=""><g  className={"rs-grid"} data-v-e8ee1946="">{vfor([0, 5, 10, 15, 20], (t) => <g  key={t} data-v-e8ee1946="">{(t > 0) ? <line  x1={L.value} x2={R.value} y1={my(t)} y2={my(t)} data-v-e8ee1946="" /> : null}<text  x={L.value - 10} y={my(t) + 4} textAnchor={"end"} data-v-e8ee1946="">{ds(t)}</text></g>)}</g><line  x1={L.value} x2={R.value} y1={B.value} y2={B.value} className={"rs-base"} data-v-e8ee1946="" /><path  d={monthlyPath.value} pathLength={"1"} className={"rs-line after"} style={sx({
  strokeDasharray: '0.012 0.01',
  strokeDashoffset: 0,
  opacity: .55
})} data-v-e8ee1946="" />{vfor(monthly, (p, j) => <g  key={p.m} data-v-e8ee1946=""><circle  cx={mx(p.k)} cy={my(p.v)} r={"6"} className={"rs-pt after on"} data-v-e8ee1946=""><title  data-v-e8ee1946="">{ds(p.m) + ": " + ds(p.v) + "%"}</title></circle><text  x={mx(p.k)} y={j % 2 === 1 ? my(p.v) + 30 : my(p.v) - 14} textAnchor={"middle"} className={"rs-val after show"} data-v-e8ee1946="">{ds(p.v) + "%"}</text><text  x={mx(p.k)} y={B.value + 22 + (j % 2 === 1 ? 19 : 0)} textAnchor={"middle"} className={"rs-xl"} data-v-e8ee1946="">{ds(narrow.value ? p.m.slice(0, 3) : p.m.replace(' 20', ' ’'))}</text></g>)}<text  x={mx(2.5)} y={my(9.7) + 34} textAnchor={"middle"} className={"rs-note"} data-v-e8ee1946="">{ds(narrow.value ? 'Jan–Apr not shown' : 'No published figures shown for Jan–Apr 2026')}</text></g><g  className={cx("rs-layer", {
  on: chapter.value === 'gap'
})} data-v-e8ee1946=""><text  x={L.value} y={140} className={"rs-row-l"} data-v-e8ee1946="">{"At the bank (official rate)"}</text><rect  x={L.value} y={"152"} width={R.value - L.value - gapGutter.value} height={"44"} rx={"4"} className={"rs-hbar"} style={sx({
  transform: `scaleX(${chapter.value === 'gap' ? 100 / 200 : 0})`
})} data-v-e8ee1946="" /><text  x={L.value + (R.value - L.value - gapGutter.value) * 0.5 + 12} y={"181"} className={"rs-hval"} data-v-e8ee1946="">{"100"}</text><text  x={L.value} y={246} className={"rs-row-l"} data-v-e8ee1946="">{"On the parallel market"}</text><rect  x={L.value} y={"258"} width={R.value - L.value - gapGutter.value} height={"44"} rx={"4"} className={"rs-hbar gold"} style={sx({
  transform: `scaleX(${chapter.value === 'gap' ? (gapPhase.value === 'before' ? 200 : 111) / 200 : 0})`
})} data-v-e8ee1946="" /><text  x={L.value + 12} y={"287"} className={"rs-hval gold"} style={sx({
  transform: `translateX(${(R.value - L.value - gapGutter.value) * (chapter.value === 'gap' ? gapPhase.value === 'before' ? 1 : 0.555 : 0)}px)`
})} data-v-e8ee1946="">{"≈ " + ds(gapPhase.value === 'before' ? 200 : 111)}</text><g  className={"rs-gapnote"} data-v-e8ee1946=""><text  x={L.value} y={"350"} data-v-e8ee1946="">{ds(gapPhase.value === 'before' ? 'Premium above 100% (IMF, late 2023 to June 2024)' : 'Premium around 11% (IMF, late May 2026)')}</text></g></g><g  className={cx("rs-layer", {
  on: chapter.value === 'printing'
})} data-v-e8ee1946=""><circle  cx={W.value / 2} cy={"200"} r={"126"} className={"rs-reed"} data-v-e8ee1946="" /><circle  cx={W.value / 2} cy={"200"} r={"104"} className={"rs-ring-face"} data-v-e8ee1946="" /><circle  cx={W.value / 2} cy={"200"} r={"104"} className={"rs-ring-bg"} data-v-e8ee1946="" /><circle  cx={W.value / 2} cy={"200"} r={"104"} pathLength={"1"} transform={`rotate(-90 ${W.value / 2} 200)`} className={"rs-ring"} style={sx({
  strokeDashoffset: chapter.value === 'printing' ? 1 - draw.value : 1
})} data-v-e8ee1946="" /><text  x={W.value / 2} y={"226"} textAnchor={"middle"} className={"rs-zero"} data-v-e8ee1946="">{"0"}</text><text  x={W.value / 2} y={"346"} textAnchor={"middle"} className={"rs-zero-l"} data-v-e8ee1946="">{"birr in new central bank advances since the reform"}</text><text  x={W.value / 2} y={"370"} textAnchor={"middle"} className={"rs-note"} data-v-e8ee1946="">{"IMF check at end-December 2025: none provided"}</text></g></svg><Transition  name={"rs-fade"}>{(tip.value) ? <div  role={"status"} className={cx("rs-tip", {
  left: tip.value.x > W.value * 0.6,
  pinned: pinned.value === tip.value.i
})} style={sx({
  left: tip.value.x / W.value * 100 + '%',
  top: tip.value.y / H.value * 100 + '%'
})} data-v-e8ee1946=""><p  className={"rs-tip-t"} data-v-e8ee1946="">{ds(tip.value.title)}{" "}{(tip.value.side) ? <span  className={cx({
  gold: tip.value.side.startsWith('After')
})} data-v-e8ee1946="">{"· " + ds(tip.value.side)}</span> : null}</p><p  className={"rs-tip-v"} data-v-e8ee1946="">{ds(tip.value.value)}</p>{(tip.value.src) ? <p  className={"rs-tip-s"} data-v-e8ee1946="">{ds(tip.value.src)}</p> : null}{(pinned.value === tip.value.i) ? <p  className={"rs-tip-hint"} data-v-e8ee1946="">{"Tap again to unpin"}</p> : null}</div> : null}</Transition></div></div></div><ol  className={"rs-steps"} data-v-e8ee1946="">{vfor(steps, (s, i) => <li  key={s.id} ref={el => {
  if (el) stepEls.value[i] = el as HTMLElement;
}} className={cx("rs-step", {
  on: activeStep.value === i
})} data-v-e8ee1946=""><div  className={"rs-card"} data-v-e8ee1946=""><p  className={"rs-card-k"} data-v-e8ee1946="">{ds(s.kicker)}</p><h2  className={"rs-card-t"} data-v-e8ee1946="">{ds(s.title)}</h2><p  className={"rs-card-b"} data-v-e8ee1946="">{ds(s.body)}</p><dl  className={"rs-plain"} data-v-e8ee1946=""><div  data-v-e8ee1946=""><dt  data-v-e8ee1946=""><i  aria-hidden={"true"} data-v-e8ee1946="">{"★"}</i>{"What it means"}</dt><dd  data-v-e8ee1946="">{ds(extra[s.id].means)}</dd></div>{(extra[s.id].watch) ? <div  className={"warn"} data-v-e8ee1946=""><dt  data-v-e8ee1946=""><i  aria-hidden={"true"} data-v-e8ee1946="">{"!"}</i>{"Keep in mind"}</dt><dd  data-v-e8ee1946="">{ds(extra[s.id].watch)}</dd></div> : null}</dl>{(s.note) ? <p  className={"rs-card-n"} data-v-e8ee1946="">{ds(s.note)}</p> : null}</div></li>)}</ol></div></section><section  id={"rs-results"} ref={(el: any) => { resultsEl.value = el }} aria-labelledby={"rs-meaning-title"} className={"rs-meaning"} data-v-e8ee1946=""><div  className={"rs-wrap"} data-v-e8ee1946=""><div  className={"rs-shell-heading"} data-v-e8ee1946=""><p  className={"rs-eyebrow"} data-v-e8ee1946="">{"Beyond the charts"}</p><h2  id={"rs-meaning-title"} className={"rs-h2 section-title"} data-v-e8ee1946="">{"What the changes mean for you"}</h2><p  data-v-e8ee1946="">{"Choose a situation to explore the impact, then compare all nine measures."}</p></div><div  className={"rs-situation-grid"} data-v-e8ee1946=""><div  role={"tablist"} aria-label={"Choose a situation"} aria-orientation={"vertical"} className={"rs-persona"} data-v-e8ee1946="">{vfor(personas, (p) => <button  key={p.id} id={'rs-persona-' + p.id} type={"button"} role={"tab"} aria-selected={personaId.value === p.id} aria-controls={"rs-persona-panel"} onClick={($event: any) => { (async $event => {
  personaId.value = p.id;
})($event) }} className={cx({
  on: personaId.value === p.id
})} data-v-e8ee1946=""><span  aria-hidden={"true"} className={"rs-persona-c"} data-v-e8ee1946="" />{ds(p.label)}<span  aria-hidden={"true"} className={"rs-persona-arrow"} data-v-e8ee1946="">{"↗"}</span></button>)}</div><Transition  name={"rs-fade"} mode={"out-in"}><div  key={persona.value.id} id={"rs-persona-panel"} role={"tabpanel"} aria-labelledby={'rs-persona-' + persona.value.id} tabIndex={"0"} className={"rs-you-card"} data-v-e8ee1946=""><p  className={"rs-you-big"} data-v-e8ee1946="">{ds(persona.value.big)}</p><p  className={"rs-you-bl"} data-v-e8ee1946="">{ds(persona.value.bigL)}</p><p  className={"rs-you-says"} data-v-e8ee1946="">{ds(persona.value.says)}</p><p  className={"rs-you-cav"} data-v-e8ee1946=""><b  data-v-e8ee1946="">{"Keep in mind."}</b>{" "}{ds(persona.value.caveat)}</p><button  type={"button"} onClick={($event: any) => { (async $event => {
  goTo(persona.value.chapter);
})($event) }} className={"rs-link rs-chart-back"} data-v-e8ee1946="">{"Explore this in the story "}<span  aria-hidden={"true"} data-v-e8ee1946="">{"↗"}</span></button></div></Transition></div><div  aria-label={"Progress and remaining challenges"} className={"rs-takeaways"} data-v-e8ee1946=""><div  className={"rs-takeaway"} data-v-e8ee1946=""><span  aria-hidden={"true"} className={"rs-takeaway-mark"} data-v-e8ee1946="">{"↗"}</span><div  data-v-e8ee1946=""><h3  data-v-e8ee1946="">{"Progress to build on"}</h3><p  data-v-e8ee1946="">{"Slower average price rises, stronger exports and more domestic revenue."}</p><button  type={"button"} onClick={($event: any) => { (async $event => {
  goTo('growth');
})($event) }} className={"rs-link"} data-v-e8ee1946="">{"Revisit the growth story ↑"}</button></div></div><div  className={"rs-takeaway rs-takeaway-watch"} data-v-e8ee1946=""><span  aria-hidden={"true"} className={"rs-takeaway-mark"} data-v-e8ee1946="">{"↔"}</span><div  data-v-e8ee1946=""><h3  data-v-e8ee1946="">{"What still needs attention"}</h3><p  data-v-e8ee1946="">{"Renewed monthly inflation, a remaining dollar gap, and pressure on debt and reserves."}</p><button  type={"button"} onClick={($event: any) => { (async $event => {
  goTo('debt');
})($event) }} className={"rs-link"} data-v-e8ee1946="">{"Revisit the debt story ↑"}</button></div></div></div><div  className={cx("rs-fold", {
  'is-open': shellOpen.compare
})} data-v-e8ee1946=""><button  type={"button"} aria-expanded={shellOpen.compare} aria-controls={"rs-shell-compare"} onClick={($event: any) => { (async $event => {
  shellOpen.compare = !shellOpen.compare;
})($event) }} className={"rs-fold-trigger"} data-v-e8ee1946=""><span  className={"rs-fold-label"} data-v-e8ee1946="">{"Compare all measures"}</span><span  className={"rs-fold-hint"} data-v-e8ee1946="">{"Before, latest, trend & status"}</span><span  aria-hidden={"true"} className={"rs-fold-plus"} data-v-e8ee1946="" /></button><div  id={"rs-shell-compare"} aria-hidden={!shellOpen.compare} inert={!shellOpen.compare ? true : undefined} className={cx("rs-fold-content", {
  on: shellOpen.compare
})} data-v-e8ee1946=""><div  data-v-e8ee1946=""><div  className={"rs-fold-body"} data-v-e8ee1946=""><p  className={"rs-sec-lede"} data-v-e8ee1946="">{"Each row compares 2023/24, the year before the float, with the latest figure. The line shows all six years; the gold dot is the latest value and the dashed mark is July 2024. Select a row to see its chart."}</p><p  className={"rs-sec-note"} data-v-e8ee1946=""><b  data-v-e8ee1946="">{"Comparison periods."}</b>{" The budget deficit is compared with 2021/22, when it was widest (4.2% of GDP). In 2023/24 it was 2.0%, the same as the 2025/26 estimate, so that comparison would show no change. The parallel-market premium uses mid-2024 and May 2026, and central bank financing uses the position before and after the reform."}</p><div  className={"rs-score-wrap"} data-v-e8ee1946=""><table  className={"rs-score-t"} data-v-e8ee1946=""><caption  className={"sr-only"} data-v-e8ee1946="">{"Reform scorecard"}</caption><thead  data-v-e8ee1946=""><tr  data-v-e8ee1946=""><th  scope={"col"} data-v-e8ee1946="">{"Measure"}</th><th  scope={"col"} data-v-e8ee1946="">{"Before"}</th><th  scope={"col"} data-v-e8ee1946="">{"Latest"}</th><th  scope={"col"} data-v-e8ee1946="">{"Change"}</th><th  scope={"col"} data-v-e8ee1946="">{"Trend"}</th><th  scope={"col"} data-v-e8ee1946="">{"Status"}</th></tr></thead><tbody  data-v-e8ee1946="">{vfor([...scoreRows.value, ...scoreExtra], (r) => <tr  key={r.id} onClick={($event: any) => { (async $event => {
  goTo(r.id);
})($event) }} className={cx({
  alt: r.id === 'deficit'
})} data-v-e8ee1946=""><th  scope={"row"} data-v-e8ee1946=""><button  type={"button"} onClick={($event: any) => { $event.stopPropagation(); (async $event => {
  goTo(r.id);
})($event) }} className={"rs-score-b"} data-v-e8ee1946="">{ds(r.label)}</button><small  data-v-e8ee1946="">{ds(r.unit)}</small></th><td  data-v-e8ee1946="">{ds(r.f0)}<small  data-v-e8ee1946="">{ds(r.base)}{(r.id === 'deficit') ? <>{" (see note)"}</> : null}</small></td><td  className={"gold"} data-v-e8ee1946="">{ds(r.f1)}<small  data-v-e8ee1946="">{ds(r.last)}</small></td><td  data-v-e8ee1946=""><span  className={"rs-chg"} data-v-e8ee1946="">{ds(r.txt)}</span></td><td  className={"rs-sp"} data-v-e8ee1946="">{('sp' in r) ? <svg  viewBox={`0 0 ${SW} ${SH}`} width={SW} height={SH} aria-hidden={"true"} data-v-e8ee1946=""><line  x1={(r as any).sp.hinge} x2={(r as any).sp.hinge} y1={"2"} y2={SH - 2} className={"h"} data-v-e8ee1946="" /><path  d={(r as any).sp.d} className={"l"} data-v-e8ee1946="" /><circle  cx={(r as any).sp.lx} cy={(r as any).sp.ly} r={"3.6"} className={"d"} data-v-e8ee1946="" /></svg> : <span  className={"rs-sp-n"} data-v-e8ee1946="">{"–"}</span>}</td><td  data-v-e8ee1946=""><span  className={cx("rs-verdict", {
  warn: r.id === 'debt'
})} data-v-e8ee1946="">{ds(r.verdict)}</span></td></tr>)}</tbody></table></div></div></div></div></div></div></section><section  aria-labelledby={"rs-evidence-title"} className={"rs-evidence"} data-v-e8ee1946=""><div  className={"rs-wrap"} data-v-e8ee1946=""><div  className={"rs-evidence-heading"} data-v-e8ee1946=""><div  className={"rs-shell-heading"} data-v-e8ee1946=""><p  className={"rs-eyebrow"} data-v-e8ee1946="">{"Go a little deeper"}</p><h2  id={"rs-evidence-title"} className={"rs-h2 section-title"} data-v-e8ee1946="">{"Explore the evidence"}</h2><p  data-v-e8ee1946="">{"Understand the terms, inspect the data or check the original sources."}</p></div><button  type={"button"} onClick={($event: any) => { downloadCsv($event) }} className={"rs-btn"} data-v-e8ee1946="">{"Download complete data "}<span  aria-hidden={"true"} data-v-e8ee1946="">{"↓"}</span></button></div><div  className={cx("rs-fold", {
  'is-open': shellOpen.terms
})} data-v-e8ee1946=""><button  type={"button"} aria-expanded={shellOpen.terms} aria-controls={"rs-shell-terms"} onClick={($event: any) => { (async $event => {
  shellOpen.terms = !shellOpen.terms;
})($event) }} className={"rs-fold-trigger"} data-v-e8ee1946=""><span  className={"rs-fold-label"} data-v-e8ee1946="">{"Definitions in plain language"}</span><span  className={"rs-fold-hint"} data-v-e8ee1946="">{"Six useful explanations"}</span><span  aria-hidden={"true"} className={"rs-fold-plus"} data-v-e8ee1946="" /></button><div  id={"rs-shell-terms"} aria-hidden={!shellOpen.terms} inert={!shellOpen.terms ? true : undefined} className={cx("rs-fold-content", {
  on: shellOpen.terms
})} data-v-e8ee1946=""><div  data-v-e8ee1946=""><div  className={"rs-fold-body"} data-v-e8ee1946=""><div  className={"rs-acc"} data-v-e8ee1946="">{vfor(glossary, (g, k) => <div  key={g.q} className={cx("rs-acc-i", {
  open: openQ.value === k
})} data-v-e8ee1946=""><h3  data-v-e8ee1946=""><button  type={"button"} aria-expanded={openQ.value === k} aria-controls={'rs-a' + k} onClick={($event: any) => { (async $event => {
  openQ.value = openQ.value === k ? null : k;
})($event) }} data-v-e8ee1946=""><span  data-v-e8ee1946="">{ds(g.q)}</span><i  aria-hidden={"true"} data-v-e8ee1946="" /></button></h3><div  id={'rs-a' + k} hidden={openQ.value !== k} className={"rs-acc-a"} data-v-e8ee1946=""><p  data-v-e8ee1946="">{ds(g.a)}</p></div></div>)}</div></div></div></div></div><div  className={cx("rs-fold", {
  'is-open': shellOpen.data
})} data-v-e8ee1946=""><button  type={"button"} aria-expanded={shellOpen.data} aria-controls={"rs-shell-data"} onClick={($event: any) => { (async $event => {
  shellOpen.data = !shellOpen.data;
})($event) }} className={"rs-fold-trigger"} data-v-e8ee1946=""><span  className={"rs-fold-label"} data-v-e8ee1946="">{"Complete data table"}</span><span  className={"rs-fold-hint"} data-v-e8ee1946="">{"By fiscal year · 2019/20–2025/26"}</span><span  aria-hidden={"true"} className={"rs-fold-plus"} data-v-e8ee1946="" /></button><div  id={"rs-shell-data"} aria-hidden={!shellOpen.data} inert={!shellOpen.data ? true : undefined} className={cx("rs-fold-content", {
  on: shellOpen.data
})} data-v-e8ee1946=""><div  data-v-e8ee1946=""><div  className={"rs-fold-body"} data-v-e8ee1946=""><p  className={"rs-fold-intro"} data-v-e8ee1946="">{"Fiscal years run July to June. Estimates and preliminary figures remain marked; missing values are shown as a dash."}</p><div  className={"rs-table-wrap"} data-v-e8ee1946=""><table  className={"rs-table"} data-v-e8ee1946=""><caption  data-v-e8ee1946="">{"Reform indicators by Ethiopian fiscal year (July–June)"}</caption><thead  data-v-e8ee1946=""><tr  data-v-e8ee1946=""><th  scope={"col"} data-v-e8ee1946="">{"Fiscal year"}</th><th  scope={"col"} data-v-e8ee1946="">{"Average inflation (%)"}</th><th  scope={"col"} data-v-e8ee1946="">{"Real GDP growth (%)"}</th><th  scope={"col"} data-v-e8ee1946="">{"Goods exports (USD bn)"}</th><th  scope={"col"} data-v-e8ee1946="">{"Reserves (months of imports)"}</th><th  scope={"col"} data-v-e8ee1946="">{"Revenue (% of GDP)"}</th><th  scope={"col"} data-v-e8ee1946="">{"Budget deficit (% of GDP)"}</th><th  scope={"col"} data-v-e8ee1946="">{"Public debt (% of GDP)"}</th></tr></thead><tbody  data-v-e8ee1946="">{vfor(tableRows.value, (r) => <tr  key={r.fy} className={cx({
  after: r.after,
  pre: r.pre
})} data-v-e8ee1946=""><th  scope={"row"} data-v-e8ee1946="">{ds(r.fy)}</th><td  data-v-e8ee1946="">{ds(cell(r.prices))}</td><td  data-v-e8ee1946="">{ds(cell(r.growth))}</td><td  data-v-e8ee1946="">{ds(cell(r.exports, 2))}</td><td  data-v-e8ee1946="">{ds(cell(r.reserves))}</td><td  data-v-e8ee1946="">{ds(cell(r.revenue))}</td><td  data-v-e8ee1946="">{ds(cell(r.deficit))}</td><td  data-v-e8ee1946="">{ds(cell(r.debt))}</td></tr>)}</tbody></table></div></div></div></div></div></div></section></div>)
}
