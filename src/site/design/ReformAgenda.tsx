// @ts-nocheck
'use client'
/* Ported from the Figma Make design (ReformAgenda.vue). Markup and styles are kept identical to the design; edit with care. */
/* eslint-disable */
import { Fragment, type ReactNode } from 'react'
import { ref, elRef, computed, watch, watchEffect, onMounted, onBeforeUnmount, onUnmounted, nextTick, reactive, shallowRef, useRoute, useRouter, RouterLink, Dyn, Transition, cx, sx, vb, vfor, ds } from './vue-compat'
import { useSiteIndex, useSiteContent, useHomeMedia } from './site-data'
import './ReformAgenda.css'


/* ------------------------------------------------------------------
The March 2020 reform agenda, explained.
Source: A Homegrown Economic Reform Agenda: A Pathway to Prosperity
(public version, edited, March 2020). Summaries are paraphrases.
Page numbers follow the document's contents list.
------------------------------------------------------------------ */
const PDF = 'https://www.mofed.gov.et/media/filer_public/38/78/3878265a-1565-4be4-8ac9-dee9ea1f4f1a/a_homegrown_economic_reform_agenda-_a_pathway_to_prosperity_-_public_version_-_march_2020-.pdf';

type Stat = {
  id: string;
  to: number;
  dec: number;
  pre?: string;
  suf?: string;
  l: string;
  s: string;
};

const record: Stat[] = [{
  id: 'gdp',
  to: 10.5,
  dec: 1,
  suf: '%',
  l: 'average yearly real GDP growth, 2004–17',
  s: 'Section 1'
}, {
  id: 'pc',
  to: 865,
  dec: 0,
  pre: 'US$',
  l: 'GDP per person in 2018, more than six times the earlier level',
  s: 'Section 1'
}, {
  id: 'pov',
  to: 23.5,
  dec: 1,
  suf: '%',
  l: 'poverty headcount in 2015, down from 44.2% in 2000',
  s: 'Section 1'
}, {
  id: 'inv',
  to: 38,
  dec: 0,
  suf: '%',
  l: 'investment as a share of GDP at its peak in 2016/17',
  s: 'Section 1'
}];

const strain: Stat[] = [{
  id: 'ext',
  to: 31.6,
  dec: 1,
  suf: '%',
  l: 'external debt as a share of GDP in 2017/18',
  s: 'Section 2'
}, {
  id: 'svc',
  to: 26.6,
  dec: 1,
  suf: '%',
  l: 'of export earnings went to external debt service in 2018/19, up from 2.5% a decade earlier',
  s: 'Section 2'
}, {
  id: 'soe',
  to: 62,
  dec: 0,
  suf: '%',
  l: 'of bank credit went to state-owned enterprises in 2017/18, up from 7.6% in 2002/03',
  s: 'Section 2'
}, {
  id: 'inf',
  to: 15.4,
  dec: 1,
  suf: '%',
  l: 'average yearly inflation, 2005–2018',
  s: 'Section 2'
}];

const statusQuo = ['The financing model built on public investment had reached its limits.', 'Financing from abroad and at home would dry up unless we fixed the imbalances and weaknesses in the financial sector.', 'With exports growing slowly and a high risk of debt distress, there was little room left to borrow from abroad.', 'An overvalued real exchange rate kept holding back exports and official remittances.', 'Double-digit inflation was eroding purchasing power and confidence in the monetary system.'];

const objectives = [{
  n: '1',
  t: 'Macroeconomic stability',
  d: 'Ensure the stability needed to sustain rapid growth.'
}, {
  n: '2',
  t: 'A better balance of roles',
  d: 'Rebalance the roles of the public and private sectors in the economy.'
}, {
  n: '3',
  t: 'Unlock growth potential',
  d: 'Unlock new and existing sources of growth.'
}];

const shifts = [{
  a: 'Demand-driven growth',
  b: 'Supply-driven growth'
}, {
  a: 'Debt financing',
  b: 'Saving and equity financing'
}, {
  a: 'Public-led growth',
  b: 'Private-led growth'
}];

type Fig = {
  v: string;
  l: string;
};

type Topic = {
  id: string;
  name: string;
  ref: string;
  page: string;
  challenge: string;
  measures: string[];
  outcome: string;
  figures?: Fig[];
  chapter?: string;
  note?: string;
};

type Pillar = {
  id: string;
  n: string;
  name: string;
  section: string;
  page: string;
  intro: string;
  aim: string;
  topics: Topic[];
};

const pillars: Pillar[] = [{
  id: 'macro',
  n: '01',
  name: 'Macro-financial reforms',
  section: 'Section 4.2',
  page: '15',
  intro: 'Correct the imbalances in public finances, foreign exchange, money and finance. We planned to coordinate and sequence these steps over about three years, and to avoid “shock therapy”.',
  aim: 'Reduce the risk from public debt, ease external vulnerabilities, bring down inflation, and support growth, investment and exports.',
  topics: [{
    id: 'pf',
    name: 'Public finances and state-owned enterprises',
    ref: 'Section 4.2.1',
    page: '16',
    chapter: 'revenue',
    challenge: 'Public investment had been financed largely by borrowing. Public debt roughly doubled to about 50% of GDP in the decade to 2017/18, and state-owned enterprises took most of the banking system’s credit.',
    measures: ['Raise tax revenue toward a potential of up to 20% of GDP.', 'Overhaul VAT and excise laws and rationalise exemptions.', 'Modernise tax administration, including e-filing, e-payment and audits.', 'Review subsidies, and introduce a public expenditure monitoring system and stricter feasibility checks for projects.', 'Widen financing options, such as public-private partnerships.', 'Accelerate state-enterprise reform, including partial or full privatisation and stronger governance.', 'Reprofile state-enterprise debt and prepare an investment plan for the sector.', 'Limit new non-concessional borrowing, reprofile external debt where possible and prepare a medium-term debt strategy.', 'Improve transparency of total government debt, including enterprise debt.'],
    outcome: 'Higher revenue would fund public investment without changing the fiscal stance. The risk of external debt distress would fall from “high” to “moderate” by the end of the reform period.',
    figures: [{
      v: '≈50%',
      l: 'public debt, share of GDP, 2017/18'
    }, {
      v: '26.6%',
      l: 'of export earnings spent on external debt service, 2018/19'
    }, {
      v: '62%',
      l: 'of bank credit to state enterprises, 2017/18'
    }],
    note: 'Different sections of the plan describe the deficit path differently, so we do not state a deficit target here.'
  }, {
    id: 'fx',
    name: 'Foreign exchange',
    ref: 'Section 4.2.2',
    page: '17',
    chapter: 'gap',
    challenge: 'Demand for foreign exchange had outpaced supply, and large projects absorbed scarce foreign currency before their export earnings arrived. An overvalued official rate and a widening gap with the parallel-market rate discouraged exports. We described the resulting real appreciation as equivalent to a tax on exports.',
    measures: ['Move gradually to a market-based exchange rate regime, with no controls on current account transactions such as imports.', 'Not a free float: the National Bank of Ethiopia would intervene in the interbank market rather than set the rate by itself.', 'Mobilise cheaper foreign exchange for urgent needs and rebuild reserves.', 'Correct the overvaluation of the exchange rate.', 'Gradually ease foreign exchange controls and widen the private sector’s access to foreign exchange.', 'Promote exports, tourism and foreign direct investment through macro and structural reforms.', 'Improve foreign exchange management and the functioning of the interbank market.', 'Steps already under way before the plan: changing the rate at which banks surrender foreign exchange to the central bank, lifting limits on diaspora foreign exchange accounts, and allowing foreign exchange transactions in industrial parks.'],
    outcome: 'A sustainable solution to the foreign exchange shortage, a smaller misalignment of the rate, and stronger incentives for exports. These outcomes are described in words, without numerical targets.',
    note: 'Some market-sensitive details are left out of the published plan.'
  }, {
    id: 'mp',
    name: 'Monetary policy and financial regulation',
    ref: 'Section 4.2.3',
    page: '18',
    chapter: 'prices',
    challenge: 'Inflation averaged 15.4% a year over 2005–2018 and peaked at 16.8% in June 2018 against an 8% target. High inflation erodes purchasing power, turns real interest rates negative and overvalues the real exchange rate.',
    measures: ['Gradually reduce direct central bank advances to the budget and contain reserve money growth.', 'Introduce market-based instruments: non-tradable term deposits and tradable certificates of deposit.', 'Strengthen the central bank’s capacity to pursue price and financial stability.', 'Shift from quantitative monetary targets to interest-rate-based policy.', 'Tighten monetary policy when pressure on the currency calls for it.'],
    outcome: 'Lower inflation and support for the shift to private-sector-led growth. The plan sets no numerical inflation target for the reform period.',
    figures: [{
      v: '15.4%',
      l: 'average yearly inflation, 2005–2018'
    }, {
      v: '16.8%',
      l: 'peak, June 2018'
    }, {
      v: '10.9%',
      l: 'January 2019'
    }]
  }, {
    id: 'pb',
    name: 'Public financial institutions',
    ref: 'Section 4.2.4',
    page: '18',
    challenge: 'State-owned enterprises account for a large share of the Commercial Bank of Ethiopia’s lending, which exposes its balance sheet. The Development Bank of Ethiopia relies on central bank sourced funding that the reforms plan to phase out.',
    measures: ['Review asset quality and adopt international accounting and governance standards at public banks.', 'Strengthen financial viability analysis before lending.', 'Modernise both banks’ operations to industry best practice.', 'Commercial Bank of Ethiopia: the government would take over the distressed part of state-enterprise debt, and enterprise governance would improve.', 'Development Bank of Ethiopia: complete the study of reform options, design a sustainable financing mechanism, revise its business model and credit policy, and improve loan collection.'],
    outcome: 'Better financial viability at the Commercial Bank of Ethiopia and protection for both banks’ balance sheets. The resources and methods for resolving legacy problems were still being analysed.'
  }, {
    id: 'fs',
    name: 'Financial sector and capital markets',
    ref: 'Section 4.2.5',
    page: '19',
    challenge: 'A 27% requirement on private banks to hold central bank bills earned well below the minimum deposit rate. Credit bureau coverage reached under 5% of adults, and private credit was about 12% of GDP in 2018/19 against more than 20% in Sub-Saharan Africa.',
    measures: ['Repeal the 27% central bank bill requirement and release liquidity for lending.', 'Allow private banks to invest in treasury bills and launch a competitive treasury bill market.', 'Develop the interbank money market.', 'Launch a stock exchange with private-sector participation, then secondary markets for treasury bills and bonds.', 'Expand the credit reference bureau to microfinance and leasing companies.', 'Promote financial inclusion: mobile payments, leasing, insurance, rules for movable-asset collateral and a financial education strategy.'],
    outcome: 'More bank liquidity for private credit, market-based interest rates, deeper capital markets and broader access to finance. No numerical targets were set.',
    figures: [{
      v: '27%',
      l: 'central bank bill requirement to be repealed'
    }, {
      v: '<5%',
      l: 'of adults covered by the credit bureau'
    }, {
      v: '12%',
      l: 'private credit, share of GDP, 2018/19'
    }],
    note: 'The plan describes the 27% requirement as a share of new lending in one place and of the loan portfolio in another.'
  }]
}, {
  id: 'structural',
  n: '02',
  name: 'Structural reforms',
  section: 'Section 4.3',
  page: '20',
  intro: 'Remove the constraints on doing business: licensing and regulation, trade barriers, weak public institutions, logistics, power and telecoms.',
  aim: 'Create an economic environment that supports higher private investment and structural transformation.',
  topics: [{
    id: 'biz',
    name: 'Ease of doing business',
    ref: 'Section 4.3.1',
    page: '21',
    challenge: 'Excessive licensing, unnecessary competence certificates, inconsistent policy interpretation, slow tax and customs procedures and a costly exit process for failing firms. We ranked 176th of 189 economies on starting a business.',
    measures: ['Streamline licensing and simplify procedures.', 'Clarify agency mandates and improve coordination between agencies.', 'Review market entry and exit rules and remove unjustified regulations.', 'Overhaul regulations for transparency, with clearly divided supervision and enforcement roles.'],
    outcome: 'A better business climate and private-sector-led growth. No numerical targets were set.',
    figures: [{
      v: '176th',
      l: 'of 189 on starting a business (Doing Business)'
    }, {
      v: '30%',
      l: 'cut in business licences already made'
    }]
  }, {
    id: 'trade',
    name: 'Trade barriers',
    ref: 'Section 4.3.2',
    page: '22',
    chapter: 'exports',
    challenge: 'High tariffs on intermediate inputs bias against exports. In a 2018 survey, 96% of traders reported burdensome trade rules, including 90% of exporters.',
    measures: ['Revise tariffs to remove disincentives to export.', 'Cut the time to import and export, including for standards and conformity assessment.', 'Ratify the African Continental Free Trade Area agreement and accede to the WTO.'],
    outcome: 'Better market access, support for exports and more predictability for investors. No numerical targets were set.',
    figures: [{
      v: '96%',
      l: 'of surveyed traders found rules burdensome (2018)'
    }, {
      v: '90%',
      l: 'of exporters'
    }]
  }, {
    id: 'gov',
    name: 'Public institutions',
    ref: 'Section 4.3.3',
    page: '22',
    challenge: 'Capacity gaps and weak coordination between ministries and between federal, regional and local government, and mutual distrust between the public and private sectors.',
    measures: ['Strengthen capacity and coordination across levels of government.', 'Use ICT tools to improve efficiency, transparency and accountability.', 'Build regular public-private dialogue and a shared national development vision.'],
    outcome: 'No numerical targets were set.'
  }, {
    id: 'log',
    name: 'Logistics',
    ref: 'Section 4.3.4',
    page: '23',
    challenge: 'Ethiopia ranked 126th of 160 on the 2016 Logistics Performance Index. Shipping costs exceeded those of comparators, with customs bureaucracy, weak terminals, underused ICT and a fragmented regulatory framework.',
    measures: ['Modernise governance and operations at the Ethiopian Shipping and Logistics Services Enterprise, consider private participation and open the sector to investors.', 'Separate ownership from regulation at the Ethiopian Maritime Affairs Authority.', 'Expand value-added services such as warehousing and distribution.', 'Create a logistics coordination structure.', 'Digitise customs, including automated clearance and a web portal.'],
    outcome: 'Shorter transit times, lower costs and better competitiveness for exports, agriculture and manufacturing. No numerical targets were set.',
    figures: [{
      v: '126th',
      l: 'of 160 on the 2016 Logistics Performance Index'
    }]
  }, {
    id: 'pow',
    name: 'Power',
    ref: 'Section 4.3.5',
    page: '24',
    challenge: 'Installed capacity rose from under 2 GW in 2007 to 4.5 GW in 2018, but consumption per person was about 70 kWh in 2014, far below the African average of about 500 kWh. Tariffs were below cost recovery, and the two utilities had efficiency and loss problems.',
    measures: ['Restructure and modernise the generation and distribution utilities and cut technical and commercial losses.', 'Strengthen the Ethiopian Energy Authority as regulator.', 'Move to cost-reflective tariffs, with differentiated household and commercial rates.', 'Expand private participation through independent power producers and public-private partnerships, and pursue power exports.', 'Pursue universal access by 2025, through grid connections (65%) and off-grid connections (35%).'],
    outcome: 'Universal access by 2025, with financial sustainability and reliability.',
    figures: [{
      v: '4.5 GW',
      l: 'installed capacity, 2018'
    }, {
      v: '2025',
      l: 'universal access goal: 65% grid, 35% off-grid'
    }]
  }, {
    id: 'tel',
    name: 'Telecoms',
    ref: 'Section 4.3.6',
    page: '25',
    challenge: 'Limited coverage, high costs, poor quality and little local content. Telecoms is a binding constraint on private-sector growth.',
    measures: ['Liberalise the sector and issue additional telecom licences.', 'Partially privatise Ethio telecom.', 'Strengthen the sector regulators.'],
    outcome: 'More investment, competition, choice and affordability. No numerical targets were set.'
  }]
}, {
  id: 'sectoral',
  n: '03',
  name: 'Sectoral reforms',
  section: 'Section 4.4',
  page: '26',
  intro: 'Address market failures and regulatory constraints in agriculture, manufacturing and emerging sectors: mining, tourism and ICT.',
  aim: 'Raise productivity and rebalance growth toward a diversified economy.',
  topics: [{
    id: 'agri',
    name: 'Agriculture',
    ref: 'Section 4.4.1',
    page: '26',
    chapter: 'growth',
    challenge: 'Agriculture provides over three-quarters of employment, about 36% of output and over a third of exports. Smallholders produce about 95% of crop output, and over 64% of them farm less than a hectare. More than US$700 million of food and animal products Ethiopia can produce were imported in 2017.',
    measures: ['Land: legal frameworks for land-use rights, leasing and consolidation, and a national land-use policy.', 'Smallholders: modern inputs, farmer training centres, extension services and out-grower schemes.', 'Livestock: veterinary infrastructure, vaccine production, health certification, and better hides and skins.', 'Markets: market infrastructure, price information, grading, traceability and branding.', 'Import substitution and exports: wheat, cotton, rice, oilseeds, pulses and sesame; export competitiveness in coffee, horticulture and livestock.', 'Finance: agricultural finance products, cooperatives, a warehouse receipts system, insurance and mobile banking.'],
    outcome: 'Higher productivity, import substitution, export growth and better farmer incomes, with no numerical targets set.',
    figures: [{
      v: '36%',
      l: 'of output from agriculture'
    }, {
      v: '95%',
      l: 'of crop output from smallholders'
    }, {
      v: '≈10%',
      l: 'of outstanding credit to agriculture'
    }]
  }, {
    id: 'min',
    name: 'Mining',
    ref: 'Section 4.4.2',
    page: '29',
    challenge: 'Mining is about 1% of output and 10% of exports. Artisanal and small-scale mining employs at least 1.5 million people and earns about 65% of mining foreign exchange, but licences last only two years with no renewal. Large projects have stalled on bureaucratic hurdles.',
    measures: ['Formalise artisanal miners with longer licences, designated zones, credit and grant facilities, and better market access.', 'Simplify licensing, modernise the mining cadastre and unblock large-scale projects.', 'Integrate geological data and promote investment.', 'Adopt a national corporate social responsibility policy, grievance mechanisms and early community consultation.', 'Tackle contraband by improving buyer access and setting competitive gold prices.'],
    outcome: 'Export growth, formalisation and sector promotion. No numerical targets were set.',
    figures: [{
      v: '1.5m',
      l: 'people in artisanal mining, at least'
    }, {
      v: '65%',
      l: 'of mining foreign exchange earnings'
    }]
  }, {
    id: 'man',
    name: 'Manufacturing',
    ref: 'Section 4.4.3',
    page: '31',
    challenge: 'Manufacturing is about 6% of GDP, with weak input supply, limited productivity gains and industrial parks poorly linked to the wider economy. Labour productivity grew 4.6% a year over two decades.',
    measures: ['Better link industrial parks to the economy, with a service-oriented park developer, private and public-private models, and support for small firms outside parks.', 'Strengthen supply of local inputs: seed varieties, contract farming, agro-industrial parks, and local chemicals, packaging and cold chain.', 'Raise skills and productivity through technical and vocational training, internships and worker support services.', 'Carry over the ease-of-doing-business measures from the structural pillar.', 'Revise the labour law to international standards and build an industrial relations framework.', 'Strengthen research and sector institutions and public-private dialogue.'],
    outcome: 'Structural transformation, jobs, productivity and stronger linkages. No numerical targets were set.',
    figures: [{
      v: '≈6%',
      l: 'of GDP from manufacturing'
    }, {
      v: '4.6%',
      l: 'yearly labour productivity growth over two decades'
    }],
    note: 'Manufacturing is given as about 5% of GDP in one section of the plan and about 6% in another.'
  }, {
    id: 'tou',
    name: 'Tourism',
    ref: 'Section 4.4.4',
    page: '34',
    challenge: 'Potential is large but underused, with weak infrastructure and limited product variety.',
    measures: ['Improve tourist mobility and site infrastructure, and add online booking and customer services.', 'Modernise destination promotion and package offers by customer segment.', 'Strengthen online marketing and e-commerce capacity for tourism institutions.', 'Strengthen professional development institutions and link training institutes with businesses.', 'Use Addis Ababa’s role as a regional air hub for stopover and conference tourism, with packages developed alongside Ethiopian Airlines.', 'Link tourism to local agriculture and creative sectors.'],
    outcome: 'More visitors, more local linkages and better services. No numerical targets were set.'
  }, {
    id: 'ict',
    name: 'ICT and the digital economy',
    ref: 'Section 4.4.5',
    page: '36',
    challenge: 'ICT changes quickly, so prescriptive regulation struggles to keep pace, and access and service quality remain limited. We see ICT both as an industry and as an enabler of wider change.',
    measures: ['E-government: scale up e-governance, rural connectivity and public internet access centres.', 'Digital payments, a national addressing system and geospatial logistics.', 'Expand broadband, digital ID and the ICT park.', 'Expand short-term digital training and internships, and build digital literacy into curricula.', 'Adopt consultative policymaking and sandbox-style regulation, and explore risk capital for start-ups.', 'Promote IT-enabled services and business process outsourcing as exports.'],
    outcome: 'We expect youth jobs, an inclusive digital economy and better public services.',
    figures: [{
      v: '250,000+',
      l: 'graduates enter the workforce each year, over 65% in STEM'
    }],
    note: 'In the plan’s contents list this section starts on p. 36, while the text itself runs on pp. 37–38.'
  }]
}];

type OrgNode = {
  id: string;
  name: string;
  who: string;
  body: string;
};

const org: OrgNode[] = [{
  id: 'mec',
  name: 'Macro-Economic Committee',
  who: 'Led by the Prime Minister',
  body: 'Brings together ministers from the Ministry of Finance, the National Bank of Ethiopia and the Planning and Development Commission, with senior advisors from the Prime Minister’s Office. It receives reports from the Economic Reforms Unit.'
}, {
  id: 'macro',
  name: 'Macro-financial Sub-committee',
  who: 'Led jointly by the Ministry of Finance and the National Bank of Ethiopia',
  body: 'One of three sub-committees reporting into the Macro-Economic Committee.'
}, {
  id: 'struct',
  name: 'Structural Reforms Sub-committee',
  who: 'Co-led by the Ministry of Finance, the Ministry of Industry and Trade and the Ethiopian Investment Commission',
  body: 'The Investment Commission leads doing-business reforms, the trade ministry leads trade and private-sector development, and the Ministry of Finance leads telecom, logistics and electricity.'
}, {
  id: 'sect',
  name: 'Sectoral Reforms Sub-committee',
  who: 'Led by the Planning and Development Commission',
  body: 'Includes the ministers responsible for agriculture, manufacturing, tourism, mining and ICT.'
}, {
  id: 'eru',
  name: 'Economic Reforms Unit',
  who: 'Hosted at the Ministry of Finance as secretariat',
  body: 'Consolidates plans, monitors and evaluates performance, provides technical support and reports to the Macro-Economic Committee.'
}, {
  id: 'eac',
  name: 'Economic Advisory Council',
  who: 'Independent',
  body: 'Private-sector, academic and political members who give objective policy advice.'
}, {
  id: 'sec',
  name: 'Ministry reform secretariats',
  who: 'One in each ministry or office',
  body: 'Each secretariat drafts detailed policy, regulatory and investment plans. We described this as a whole-of-government effort, with consultation involving the private sector, academia and development partners.'
}];

/* ---- plain-language layer: approachable labels over the official terms ---- */
const PL: Record<string, {
  label: string;
  official: string;
  blurb: string;
}> = {
  macro: {
    label: 'Prices, money and public finances',
    official: 'Macro-financial reforms',
    blurb: 'Steadier prices and public finances, and better access to foreign currency.'
  },
  structural: {
    label: 'Starting and running a business',
    official: 'Structural reforms',
    blurb: 'Fewer obstacles to doing business: licensing, trade, institutions, logistics, power and telecoms.'
  },
  sectoral: {
    label: 'Farming, industry and services',
    official: 'Sectoral reforms',
    blurb: 'Higher productivity in agriculture, manufacturing, mining, tourism and ICT.'
  }
};

type Plain = {
  title?: string;
  problem: string;
  propose: string;
  matters: string;
};

const plain: Record<string, Plain> = {
  pf: {
    problem: 'For years we paid for public investment mainly by borrowing. Public debt roughly doubled to about 50% of GDP in the decade to 2017/18, and state-owned enterprises (companies the government owns) took most of the banking system’s credit.',
    propose: 'Raise more tax revenue by modernising tax laws and administration, review subsidies and project spending, reform state-owned enterprises (including partial or full privatisation), limit new borrowing on non-concessional terms (loans at market rather than favourable rates), and be more open about total government debt.',
    matters: 'The intended outcome was higher revenue to fund public investment, and a lower risk of external debt distress (struggling to repay what we owe abroad), from “high” to “moderate” by the end of the reform period. It could also leave more of the banking system’s credit for private businesses.'
  },
  fx: {
    title: 'Access to foreign currency',
    problem: 'Demand for foreign currency outpaced supply, and large projects used up scarce foreign currency before they earned any from exports. The official exchange rate was overvalued and a gap opened with the parallel-market rate (the rate in unofficial trading). We described this as equivalent to a tax on exports.',
    propose: 'Move gradually to a market-based exchange rate, without controls on current account transactions such as imports. This was not a free float: the National Bank of Ethiopia would take part in the interbank market (where banks trade foreign currency with each other) instead of setting the rate alone. We also planned to widen the private sector’s access to foreign currency and rebuild reserves.',
    matters: 'The intended outcome was a lasting solution to the shortage of foreign currency, a smaller misalignment of the exchange rate and stronger incentives to export. For businesses that import inputs or sell abroad, easier access to foreign currency could matter day to day. These outcomes are described in words, without numerical targets.'
  },
  mp: {
    problem: 'Prices rose by an average of 15.4% a year over 2005–2018 and peaked at 16.8% in June 2018, against an 8% target. High inflation erodes what people’s money can buy and can turn real interest rates (interest minus inflation) negative.',
    propose: 'Gradually reduce the central bank’s direct advances to the budget, contain growth in reserve money, introduce market-based instruments such as term deposits and tradable certificates of deposit, and shift from quantity targets to interest-rate-based policy.',
    matters: 'The intended outcome was lower inflation and support for private-sector-led growth. Steadier prices could help households plan and businesses invest. The plan sets no numerical inflation target for the reform period.'
  },
  pb: {
    problem: 'State-owned enterprises account for a large share of the Commercial Bank of Ethiopia’s lending, which exposes the bank’s balance sheet. The Development Bank of Ethiopia relies on central bank sourced funding that the reforms planned to phase out.',
    propose: 'Review asset quality, adopt international accounting and governance standards, strengthen checks before lending and modernise both banks. For the Commercial Bank of Ethiopia, the government would take over the distressed part of state-enterprise debt. For the Development Bank, we planned a sustainable financing mechanism and better loan collection.',
    matters: 'The intended outcome was better financial viability at the Commercial Bank of Ethiopia and protection for both banks’ balance sheets. Stronger public banks could support lending to the wider economy. The resources and methods for resolving legacy problems were still being analysed.'
  },
  fs: {
    problem: 'A 27% requirement on private banks to hold central bank bills earned well below the minimum deposit rate. Credit bureau coverage reached under 5% of adults, and private credit was about 12% of GDP in 2018/19, against more than 20% in Sub-Saharan Africa.',
    propose: 'Repeal the 27% requirement to release money for lending, let private banks invest in treasury bills, develop the interbank money market, launch a stock exchange, widen the credit reference bureau (which records borrowers’ repayment history), and promote financial inclusion through mobile payments, leasing, insurance and financial education.',
    matters: 'The intended outcomes were more bank liquidity for private credit, market-based interest rates, deeper capital markets and broader access to finance. That could make it easier for people and small firms to borrow or open an account. No numerical targets were set.'
  },
  biz: {
    problem: 'Excessive licensing, unnecessary competence certificates, inconsistent policy interpretation, slow tax and customs procedures and a costly exit process for failing firms made it hard to start and run a business. We ranked 176th of 189 economies on starting a business.',
    propose: 'Streamline licensing, simplify procedures, clarify which agency does what, review the rules for entering and leaving markets, and remove unjustified regulations.',
    matters: 'The intended outcome was a better business climate and private-sector-led growth. Simpler rules could mean less time and cost for anyone opening or running a business. No numerical targets were set.'
  },
  trade: {
    problem: 'High tariffs on intermediate inputs (materials and parts businesses buy to make other goods) work against exporters. In a 2018 survey, 96% of traders found trade rules burdensome, including 90% of exporters.',
    propose: 'Revise tariffs to remove disincentives to export, cut the time it takes to import and export, including for standards and conformity assessment, ratify the African Continental Free Trade Area agreement and accede to the WTO.',
    matters: 'The intended outcomes were better market access, support for exports and more predictability for investors. Faster, cheaper trade could matter for anyone who buys inputs or sells abroad. No numerical targets were set.'
  },
  gov: {
    problem: 'There were capacity gaps and weak coordination between ministries and between federal, regional and local government, and mutual distrust between the public and private sectors.',
    propose: 'Strengthen capacity and coordination across levels of government, use ICT tools to improve efficiency, transparency and accountability, and build regular public-private dialogue and a shared national development vision.',
    matters: 'Better coordination could make public services more consistent for people and businesses. No numerical targets were set.'
  },
  log: {
    problem: 'Ethiopia ranked 126th of 160 on the 2016 Logistics Performance Index. Shipping costs exceeded those of comparators, with customs bureaucracy, weak terminals, underused ICT and a fragmented regulatory framework.',
    propose: 'Modernise the Ethiopian Shipping and Logistics Services Enterprise and consider private participation, separate ownership from regulation at the Ethiopian Maritime Affairs Authority, expand warehousing and distribution services, create a logistics coordination structure and digitise customs.',
    matters: 'The intended outcomes were shorter transit times, lower costs and better competitiveness for exports, agriculture and manufacturing. Goods could reach markets faster and at lower cost. No numerical targets were set.'
  },
  pow: {
    problem: 'Installed capacity rose from under 2 GW in 2007 to 4.5 GW in 2018, but consumption per person was about 70 kWh in 2014, far below the African average of about 500 kWh. Tariffs were below cost recovery, and the two utilities had efficiency and loss problems.',
    propose: 'Restructure and modernise the utilities and cut technical and commercial losses, strengthen the Ethiopian Energy Authority as regulator, move to cost-reflective tariffs, expand private participation, and pursue universal access by 2025 through grid connections (65%) and off-grid connections (35%).',
    matters: 'The intended outcome was universal access by 2025, with financial sustainability and reliability. Reliable electricity could matter for households, farms and factories.'
  },
  tel: {
    problem: 'Coverage was limited, costs were high, quality was poor and there was little local content. Telecoms is a binding constraint on private-sector growth.',
    propose: 'Liberalise the sector and issue additional telecom licences, partially privatise Ethio telecom, and strengthen the sector regulators.',
    matters: 'The intended outcomes were more investment, competition, choice and affordability. Competition could bring customers more choice and lower prices. No numerical targets were set.'
  },
  agri: {
    problem: 'Agriculture provides over three-quarters of employment, about 36% of output and over a third of exports. Smallholders produce about 95% of crop output, and over 64% of them farm less than a hectare. More than US$700 million of food and animal products that Ethiopia can produce were imported in 2017.',
    propose: 'Clearer land-use rights and leasing rules, modern inputs, training and extension services for smallholders, better veterinary services, market infrastructure and price information, support for import substitution and exports, and finance such as cooperatives, warehouse receipts and insurance.',
    matters: 'The intended outcomes were higher productivity, import substitution, export growth and better farmer incomes. No numerical targets were set.'
  },
  min: {
    problem: 'Mining is about 1% of output and 10% of exports. Artisanal and small-scale mining employs at least 1.5 million people and earns about 65% of mining foreign exchange, but licences last only two years with no renewal. Large projects have stalled on bureaucratic hurdles.',
    propose: 'Formalise artisanal miners with longer licences, designated zones, credit and better market access, simplify licensing and unblock large-scale projects, integrate geological data, adopt a national corporate social responsibility policy, and tackle contraband by improving buyer access and setting competitive gold prices.',
    matters: 'The intended outcomes were export growth, formalisation and sector promotion. Longer licences could give small-scale miners more security. No numerical targets were set.'
  },
  man: {
    problem: 'Manufacturing is about 6% of GDP. Input supply is weak, productivity gains are limited and industrial parks are poorly linked to the wider economy. Labour productivity grew 4.6% a year over two decades.',
    propose: 'Link industrial parks better to the economy, strengthen the supply of local inputs, raise skills through technical and vocational training, carry over the ease-of-doing-business measures, revise the labour law to international standards, and strengthen research and sector institutions.',
    matters: 'The intended outcomes were structural transformation, jobs, productivity and stronger linkages. More local supply could mean more work for local firms and workers. No numerical targets were set.'
  },
  tou: {
    problem: 'The potential is large but underused, with weak infrastructure and limited product variety.',
    propose: 'Improve tourist mobility and site infrastructure, add online booking, modernise promotion and packages, strengthen online marketing and professional training, use Addis Ababa’s role as a regional air hub for stopover and conference tourism, and link tourism to local agriculture and creative sectors.',
    matters: 'The intended outcomes were more visitors, more local linkages and better services. Local suppliers and creative businesses could benefit from tourist spending. No numerical targets were set.'
  },
  ict: {
    title: 'ICT and the digital economy',
    problem: 'ICT (information and communications technology) changes quickly, so prescriptive regulation struggles to keep pace, and access and service quality remain limited. We see ICT both as an industry and as an enabler of wider change.',
    propose: 'Scale up e-government, rural connectivity and public internet access, develop digital payments and a national addressing system, expand broadband, digital ID and the ICT park, expand digital training, adopt consultative policymaking and sandbox-style regulation, and promote IT-enabled services and business process outsourcing as exports.',
    matters: 'We expect youth jobs, an inclusive digital economy and better public services.'
  }
};

const featured = [{
  id: 'gdp',
  v: '10.5%',
  t: 'average yearly growth in real GDP',
  when: '2004–17',
  src: 'Section 1'
}, {
  id: 'debt',
  v: '31.6%',
  t: 'external debt as a share of GDP, the money we owed to lenders outside the country',
  when: '2017/18',
  src: 'Section 2'
}, {
  id: 'soe',
  v: '62%',
  t: 'of bank credit went to state-owned enterprises, up from 7.6% in 2002/03',
  when: '2017/18',
  src: 'Section 2'
}];

const statText = (s: Stat) => (s.pre || '') + s.to.toFixed(s.dec) + (s.suf || '');

/* ---- more figures (shown on request) ---- */

/* ---- more figures (shown on request) ---- */
type Slope = {
  id: string;
  title: string;
  a: {
    y: string;
    v: number;
  };
  b: {
    y: string;
    v: number;
  };
  max: number;
  note: string;
};

const slopes: Slope[] = [{
  id: 'pov',
  title: 'Poverty headcount',
  a: {
    y: '2000',
    v: 44.2
  },
  b: {
    y: '2015',
    v: 23.5
  },
  max: 50,
  note: 'Down 20.7 percentage points'
}, {
  id: 'svc',
  title: 'External debt service, share of export earnings',
  a: {
    y: 'A decade earlier',
    v: 2.5
  },
  b: {
    y: '2018/19',
    v: 26.6
  },
  max: 30,
  note: 'More than ten times higher'
}, {
  id: 'soe',
  title: 'State-owned enterprises, share of bank credit',
  a: {
    y: '2002/03',
    v: 7.6
  },
  b: {
    y: '2017/18',
    v: 62
  },
  max: 70,
  note: 'About eight times higher'
}];

const sy = (v: number, max: number) => 142 - v / max * 112;

/* ---- explorer state ---- */

const topicMem: Record<string, string> = {
  macro: 'fx',
  structural: 'biz',
  sectoral: 'agri'
};

const relatedLinks = pillars.flatMap(p => p.topics.filter(t => t.chapter).map(t => ({
  id: t.id,
  name: plain[t.id].title || t.name,
  chapter: t.chapter as string
})));

function wrap(s: string, n: number) {
  const out: string[] = [];
  let cur = '';
  for (const w of s.split(' ')) {
    if (cur && (cur + ' ' + w).length > n) {
      out.push(cur);
      cur = w;
    } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

const mapCols = pillars.map((p, i) => {
  let y = 0;
  return {
    id: p.id,
    x: 24 + i * 296,
    label: PL[p.id].label,
    official: PL[p.id].official,
    lines: wrap(PL[p.id].label, 30),
    topics: p.topics.map(t => {
      const name = plain[t.id].title || t.name;
      const lines = wrap(name, 34);
      const node = {
        id: t.id,
        name,
        lines,
        y: 176 + y
      };
      y += lines.length * 16 + 20;
      return node;
    })
  };
});

const mapH = Math.max(...mapCols.map(c => c.topics[c.topics.length - 1].y + 40));

/* ---- page behaviour ---- */

/* ---- page behaviour ---- */
const sections = [{
  id: 'ra-what',
  label: 'What it was'
}, {
  id: 'ra-why',
  label: 'Why reform'
}, {
  id: 'ra-explore',
  label: 'Explore a topic'
}, {
  id: 'ra-after',
  label: 'Related figures'
}, {
  id: 'ra-who',
  label: 'Who was responsible'
}, {
  id: 'ra-source',
  label: 'Original document'
}];

const pick = (ids: string[]) => ids.map(i => org.find(n => n.id === i) as OrgNode);

function waveMove(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--wy', String(((e.clientY - r.top) / r.height - 0.5) * 2));
}

export default function ReformAgenda({ children }: { children?: ReactNode }) {

const orgSel = ref('mec');

const orgNode = computed(() => org.find(n => n.id === orgSel.value) as OrgNode);

/* ---- plain-language layer: approachable labels over the official terms ---- */

/* ---- explorer state ---- */
const pillarId = ref('macro');

const topicId = ref('fx');

const openDetail = reactive<Record<string, boolean>>({});

const pillar = computed(() => pillars.find(p => p.id === pillarId.value) as Pillar);

const topic = computed(() => pillar.value.topics.find(t => t.id === topicId.value) as Topic);

const pl = computed(() => plain[topic.value.id]);

const topicTitle = computed(() => pl.value.title || topic.value.name);

const detailEl = elRef<HTMLElement | null>(null);

const reduced = ref(false);

const headerH = ref(88);

const active = ref('ra-what');

function pickPillar(id: string) {
  topicMem[pillarId.value] = topicId.value;
  pillarId.value = id;
  topicId.value = topicMem[id];
}

function startPillar(id: string) {
  pickPillar(id);
  jump('ra-explore');
}

function pillarKey(e: KeyboardEvent) {
  const ids = pillars.map(p => p.id);
  let i = ids.indexOf(pillarId.value);
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i = (i + 1) % ids.length;else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = (i + ids.length - 1) % ids.length;else if (e.key === 'Home') i = 0;else if (e.key === 'End') i = ids.length - 1;else return;
  e.preventDefault();
  pickPillar(ids[i]);
  nextTick(() => document.getElementById('ra-pt-' + ids[i])?.focus());
}

async function pickTopic(id: string) {
  topicId.value = id;
  topicMem[pillarId.value] = id;
  if (!window.matchMedia('(max-width: 899px)').matches) return;
  await nextTick();
  detailEl.value?.scrollIntoView({
    behavior: reduced.value ? 'auto' : 'smooth',
    block: 'start'
  });
}

function mapPick(pid: string, tid: string) {
  topicMem[pid] = tid;
  pillarId.value = pid;
  topicId.value = tid;
  jump('ra-explore');
}

/* ---- the full reform map ---- */

/* ---- the full reform map ---- */
const mapHover = ref<string | null>(null);

function jump(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY - headerH.value - 56,
    behavior: reduced.value ? 'auto' : 'smooth'
  });
}

function onScroll() {
  let cur = sections[0].id;
  for (const s of sections) {
    const el = document.getElementById(s.id);
    if (el && el.getBoundingClientRect().top <= headerH.value + 120) cur = s.id;
  }
  active.value = cur;
}

onMounted(() => {
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hdr = document.querySelector('header');
  if (hdr) headerH.value = Math.round(hdr.getBoundingClientRect().height);
  window.addEventListener('scroll', onScroll, {
    passive: true
  });
  window.addEventListener('resize', onScroll);
  onScroll();
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
});

  return (<div  className={cx("ra", {
  'ra-static': reduced.value
})} data-v-ed5ba662=""><section  aria-labelledby={"ra-title"} className={"ra-hero"} data-v-ed5ba662=""><div  aria-hidden={"true"} className={"rs-flow"} data-v-ed5ba662=""><svg  viewBox={"0 0 1440 420"} preserveAspectRatio={"xMaxYMax slice"} fill={"none"} focusable={"false"} data-v-ed5ba662=""><defs  data-v-ed5ba662=""><linearGradient  id={"rs-flow-fill"} x1={"0"} y1={"0"} x2={"0"} y2={"1"} data-v-ed5ba662=""><stop  offset={"0"} stopColor={"#c9a55c"} stopOpacity={".11"} data-v-ed5ba662="" /><stop  offset={"1"} stopColor={"#c9a55c"} stopOpacity={"0"} data-v-ed5ba662="" /></linearGradient></defs><path  d={"M-16 240.6L0 242.2L16 243.7L32 245.1L48 246.2L64 247.1L80 247.7L96 248.2L112 248.4L128 248.4L144 248.3L160 247.9L176 247.4L192 246.7L208 245.9L224 245.0L240 244.0L256 242.9L272 241.9L288 240.8L304 239.7L320 238.7L336 237.7L352 236.8L368 235.9L384 235.0L400 234.3L416 233.5L432 232.8L448 232.0L464 231.3L480 230.4L496 229.5L512 228.5L528 227.4L544 226.1L560 224.7L576 223.1L592 221.4L608 219.5L624 217.5L640 215.3L656 213.1L672 210.9L688 208.7L704 206.5L720 204.5L736 202.8L752 201.3L768 200.1L784 199.4L800 199.1L816 199.3L832 200.0L848 201.3L864 203.2L880 205.6L896 208.6L912 212.1L928 216.1L944 220.5L960 225.2L976 230.2L992 235.3L1008 240.4L1024 245.5L1040 250.5L1056 255.2L1072 259.5L1088 263.4L1104 266.8L1120 269.7L1136 272.0L1152 273.6L1168 274.6L1184 274.9L1200 274.7L1216 273.9L1232 272.6L1248 270.8L1264 268.6L1280 266.2L1296 263.5L1312 260.6L1328 257.7L1344 254.8L1360 251.9L1376 249.2L1392 246.6L1408 244.2L1424 241.9L1440 239.8L1456 237.9L1456 420L-16 420Z"} fill={"url(#rs-flow-fill)"} stroke={"none"} data-v-ed5ba662="" /><g  strokeWidth={"1"} strokeLinejoin={"round"} className={"rs-flow-lines"} data-v-ed5ba662=""><path  d={"M-16 216.9L0 216.7L16 216.5L32 216.2L48 215.9L64 215.6L80 215.3L96 215.1L112 214.9L128 214.8L144 214.7L160 214.8L176 214.9L192 215.2L208 215.5L224 216.0L240 216.6L256 217.2L272 217.9L288 218.7L304 219.4L320 220.1L336 220.7L352 221.2L368 221.5L384 221.6L400 221.5L416 221.0L432 220.3L448 219.2L464 217.7L480 215.8L496 213.5L512 210.8L528 207.8L544 204.3L560 200.6L576 196.6L592 192.4L608 188.0L624 183.5L640 179.0L656 174.6L672 170.2L688 166.1L704 162.2L720 158.6L736 155.4L752 152.6L768 150.2L784 148.2L800 146.7L816 145.7L832 145.0L848 144.8L864 144.9L880 145.4L896 146.1L912 147.0L928 148.1L944 149.2L960 150.4L976 151.6L992 152.8L1008 153.9L1024 154.8L1040 155.7L1056 156.5L1072 157.1L1088 157.7L1104 158.2L1120 158.7L1136 159.2L1152 159.8L1168 160.6L1184 161.4L1200 162.4L1216 163.7L1232 165.2L1248 166.9L1264 168.8L1280 171.0L1296 173.3L1312 175.7L1328 178.3L1344 180.8L1360 183.2L1376 185.5L1392 187.6L1408 189.3L1424 190.5L1440 191.3L1456 191.5"} stroke={"currentColor"} strokeOpacity={"0.07"} data-v-ed5ba662="" /><path  d={"M-16 221.3L0 221.5L16 221.5L32 221.6L48 221.5L64 221.4L80 221.3L96 221.1L112 220.9L128 220.8L144 220.7L160 220.6L176 220.7L192 220.7L208 220.9L224 221.2L240 221.5L256 221.9L272 222.3L288 222.8L304 223.3L320 223.8L336 224.2L352 224.6L368 224.8L384 224.9L400 224.7L416 224.3L432 223.6L448 222.6L464 221.2L480 219.5L496 217.4L512 214.9L528 212.0L544 208.8L560 205.3L576 201.4L592 197.4L608 193.1L624 188.7L640 184.3L656 179.9L672 175.6L688 171.5L704 167.6L720 164.0L736 160.8L752 158.0L768 155.7L784 153.9L800 152.6L816 151.8L832 151.5L848 151.6L864 152.2L880 153.3L896 154.6L912 156.3L928 158.1L944 160.2L960 162.3L976 164.5L992 166.6L1008 168.6L1024 170.6L1040 172.4L1056 174.0L1072 175.4L1088 176.6L1104 177.7L1120 178.6L1136 179.4L1152 180.1L1168 180.8L1184 181.5L1200 182.2L1216 183.1L1232 184.0L1248 185.0L1264 186.2L1280 187.6L1296 189.1L1312 190.7L1328 192.4L1344 194.1L1360 195.8L1376 197.5L1392 198.9L1408 200.1L1424 201.0L1440 201.4L1456 201.4"} stroke={"#91aaa9"} strokeOpacity={"0.09"} data-v-ed5ba662="" /><path  d={"M-16 225.5L0 226.1L16 226.5L32 226.8L48 227.0L64 227.1L80 227.1L96 227.0L112 226.9L128 226.8L144 226.6L160 226.5L176 226.4L192 226.3L208 226.2L224 226.2L240 226.3L256 226.4L272 226.5L288 226.7L304 227.0L320 227.2L336 227.4L352 227.6L368 227.6L384 227.6L400 227.3L416 226.9L432 226.3L448 225.3L464 224.1L480 222.5L496 220.6L512 218.4L528 215.8L544 212.9L560 209.6L576 206.0L592 202.2L608 198.3L624 194.1L640 189.9L656 185.7L672 181.6L688 177.6L704 173.8L720 170.3L736 167.2L752 164.6L768 162.4L784 160.7L800 159.5L816 158.9L832 158.9L848 159.4L864 160.4L880 161.9L896 163.8L912 166.1L928 168.7L944 171.5L960 174.4L976 177.4L992 180.4L1008 183.4L1024 186.2L1040 188.8L1056 191.2L1072 193.4L1088 195.3L1104 196.9L1120 198.3L1136 199.4L1152 200.3L1168 200.9L1184 201.5L1200 201.9L1216 202.3L1232 202.7L1248 203.1L1264 203.6L1280 204.1L1296 204.7L1312 205.4L1328 206.2L1344 207.0L1360 207.9L1376 208.7L1392 209.4L1408 210.0L1424 210.4L1440 210.4L1456 210.2"} stroke={"currentColor"} strokeOpacity={"0.12"} data-v-ed5ba662="" /><path  d={"M-16 229.6L0 230.5L16 231.2L32 231.8L48 232.3L64 232.6L80 232.8L96 232.8L112 232.8L128 232.7L144 232.5L160 232.2L176 232.0L192 231.7L208 231.4L224 231.2L240 230.9L256 230.7L272 230.6L288 230.5L304 230.4L320 230.3L336 230.2L352 230.2L368 230.0L384 229.8L400 229.5L416 229.0L432 228.4L448 227.5L464 226.4L480 225.0L496 223.4L512 221.4L528 219.1L544 216.5L560 213.7L576 210.5L592 207.1L608 203.5L624 199.7L640 195.8L656 191.9L672 188.1L688 184.4L704 180.8L720 177.6L736 174.7L752 172.2L768 170.1L784 168.6L800 167.6L816 167.2L832 167.4L848 168.2L864 169.5L880 171.4L896 173.8L912 176.5L928 179.7L944 183.1L960 186.7L976 190.5L992 194.3L1008 198.0L1024 201.6L1040 205.0L1056 208.2L1072 211.0L1088 213.5L1104 215.7L1120 217.4L1136 218.9L1152 219.9L1168 220.6L1184 221.1L1200 221.3L1216 221.3L1232 221.1L1248 220.9L1264 220.6L1280 220.3L1296 220.0L1312 219.8L1328 219.6L1344 219.5L1360 219.4L1376 219.3L1392 219.3L1408 219.2L1424 218.9L1440 218.6L1456 218.0"} stroke={"#91aaa9"} strokeOpacity={"0.15"} data-v-ed5ba662="" /><path  d={"M-16 233.5L0 234.7L16 235.8L32 236.6L48 237.3L64 237.8L80 238.1L96 238.3L112 238.4L128 238.3L144 238.1L160 237.8L176 237.4L192 236.9L208 236.5L224 236.0L240 235.4L256 234.9L272 234.5L288 234.0L304 233.6L320 233.2L336 232.8L352 232.5L368 232.1L384 231.7L400 231.3L416 230.7L432 230.1L448 229.3L464 228.3L480 227.1L496 225.7L512 224.0L528 222.1L544 219.9L560 217.5L576 214.8L592 211.9L608 208.7L624 205.4L640 202.0L656 198.6L672 195.2L688 191.8L704 188.7L720 185.7L736 183.1L752 180.8L768 179.0L784 177.7L800 176.9L816 176.7L832 177.1L848 178.1L864 179.7L880 181.9L896 184.5L912 187.7L928 191.3L944 195.2L960 199.3L976 203.6L992 208.0L1008 212.4L1024 216.7L1040 220.7L1056 224.5L1072 228.0L1088 231.1L1104 233.7L1120 235.9L1136 237.6L1152 238.8L1168 239.6L1184 240.0L1200 240.0L1216 239.7L1232 239.1L1248 238.2L1264 237.2L1280 236.1L1296 235.0L1312 233.8L1328 232.6L1344 231.6L1360 230.5L1376 229.6L1392 228.6L1408 227.8L1424 226.9L1440 226.0L1456 225.0"} stroke={"currentColor"} strokeOpacity={"0.19"} data-v-ed5ba662="" /><path  d={"M-16 237.2L0 238.7L16 239.9L32 241.0L48 241.9L64 242.6L80 243.2L96 243.5L112 243.6L128 243.6L144 243.4L160 243.0L176 242.5L192 242.0L208 241.3L224 240.6L240 239.8L256 239.0L272 238.2L288 237.5L304 236.7L320 236.0L336 235.3L352 234.7L368 234.0L384 233.4L400 232.8L416 232.2L432 231.5L448 230.7L464 229.9L480 228.9L496 227.7L512 226.4L528 224.8L544 223.1L560 221.1L576 219.0L592 216.6L608 214.1L624 211.4L640 208.5L656 205.7L672 202.8L688 200.0L704 197.3L720 194.7L736 192.5L752 190.6L768 189.0L784 188.0L800 187.4L816 187.4L832 188.0L848 189.2L864 190.9L880 193.3L896 196.2L912 199.6L928 203.4L944 207.6L960 212.1L976 216.9L992 221.7L1008 226.6L1024 231.3L1040 235.9L1056 240.2L1072 244.2L1088 247.7L1104 250.8L1120 253.4L1136 255.4L1152 256.8L1168 257.7L1184 258.0L1200 257.9L1216 257.3L1232 256.3L1248 254.9L1264 253.3L1280 251.5L1296 249.5L1312 247.4L1328 245.4L1344 243.3L1360 241.3L1376 239.5L1392 237.7L1408 236.0L1424 234.5L1440 233.0L1456 231.6"} stroke={"#91aaa9"} strokeOpacity={"0.23"} data-v-ed5ba662="" /><path  d={"M-16 243.7L0 245.5L16 247.1L32 248.6L48 249.9L64 251.0L80 251.8L96 252.4L112 252.7L128 252.8L144 252.7L160 252.4L176 251.8L192 251.1L208 250.2L224 249.1L240 247.9L256 246.7L272 245.4L288 244.0L304 242.7L320 241.4L336 240.1L352 238.9L368 237.8L384 236.7L400 235.7L416 234.9L432 234.1L448 233.3L464 232.6L480 232.0L496 231.3L512 230.6L528 229.9L544 229.1L560 228.3L576 227.3L592 226.2L608 225.0L624 223.7L640 222.3L656 220.9L672 219.4L688 217.9L704 216.4L720 215.1L736 213.8L752 212.8L768 212.1L784 211.7L800 211.7L816 212.1L832 213.1L848 214.5L864 216.4L880 218.9L896 221.9L912 225.4L928 229.4L944 233.8L960 238.5L976 243.5L992 248.7L1008 254.0L1024 259.2L1040 264.4L1056 269.3L1072 273.9L1088 278.0L1104 281.7L1120 284.8L1136 287.2L1152 289.0L1168 290.1L1184 290.5L1200 290.3L1216 289.3L1232 287.8L1248 285.7L1264 283.1L1280 280.2L1296 276.9L1312 273.4L1328 269.7L1344 266.0L1360 262.4L1376 258.8L1392 255.5L1408 252.3L1424 249.4L1440 246.8L1456 244.4"} stroke={"#91aaa9"} strokeOpacity={"0.23"} data-v-ed5ba662="" /><path  d={"M-16 246.4L0 248.3L16 250.1L32 251.7L48 253.1L64 254.3L80 255.3L96 256.0L112 256.5L128 256.7L144 256.6L160 256.3L176 255.8L192 255.0L208 254.1L224 252.9L240 251.7L256 250.3L272 248.8L288 247.2L304 245.6L320 244.1L336 242.6L352 241.1L368 239.8L384 238.5L400 237.4L416 236.4L432 235.5L448 234.8L464 234.2L480 233.6L496 233.2L512 232.9L528 232.5L544 232.2L560 231.9L576 231.6L592 231.2L608 230.7L624 230.2L640 229.6L656 228.9L672 228.2L688 227.5L704 226.8L720 226.2L736 225.6L752 225.2L768 224.9L784 225.0L800 225.3L816 226.0L832 227.1L848 228.6L864 230.6L880 233.0L896 235.9L912 239.4L928 243.2L944 247.5L960 252.1L976 257.0L992 262.0L1008 267.3L1024 272.5L1040 277.6L1056 282.6L1072 287.2L1088 291.5L1104 295.3L1120 298.5L1136 301.1L1152 303.0L1168 304.2L1184 304.7L1200 304.4L1216 303.5L1232 301.8L1248 299.5L1264 296.6L1280 293.3L1296 289.6L1312 285.6L1328 281.3L1344 277.0L1360 272.7L1376 268.5L1392 264.4L1408 260.6L1424 257.1L1440 254.0L1456 251.2"} stroke={"currentColor"} strokeOpacity={"0.19"} data-v-ed5ba662="" /><path  d={"M-16 248.9L0 250.8L16 252.7L32 254.3L48 255.9L64 257.1L80 258.2L96 259.0L112 259.6L128 259.9L144 260.0L160 259.8L176 259.3L192 258.6L208 257.6L224 256.5L240 255.1L256 253.6L272 252.0L288 250.3L304 248.6L320 246.9L336 245.2L352 243.5L368 242.0L384 240.6L400 239.3L416 238.2L432 237.3L448 236.5L464 236.0L480 235.6L496 235.4L512 235.3L528 235.4L544 235.5L560 235.7L576 236.0L592 236.3L608 236.6L624 236.8L640 237.1L656 237.3L672 237.4L688 237.5L704 237.6L720 237.7L736 237.8L752 238.1L768 238.4L784 238.9L800 239.6L816 240.6L832 241.9L848 243.5L864 245.5L880 247.8L896 250.7L912 253.9L928 257.5L944 261.5L960 265.8L976 270.4L992 275.2L1008 280.2L1024 285.2L1040 290.2L1056 295.0L1072 299.6L1088 303.8L1104 307.6L1120 310.9L1136 313.5L1152 315.5L1168 316.8L1184 317.4L1200 317.1L1216 316.2L1232 314.5L1248 312.1L1264 309.1L1280 305.5L1296 301.5L1312 297.2L1328 292.5L1344 287.8L1360 283.0L1376 278.2L1392 273.6L1408 269.3L1424 265.3L1440 261.7L1456 258.5"} stroke={"#91aaa9"} strokeOpacity={"0.15"} data-v-ed5ba662="" /><path  d={"M-16 251.0L0 253.0L16 254.8L32 256.5L48 258.1L64 259.4L80 260.6L96 261.5L112 262.2L128 262.6L144 262.8L160 262.7L176 262.3L192 261.6L208 260.8L224 259.6L240 258.3L256 256.8L272 255.2L288 253.4L304 251.6L320 249.8L336 247.9L352 246.2L368 244.5L384 243.0L400 241.6L416 240.4L432 239.5L448 238.7L464 238.2L480 238.0L496 238.0L512 238.2L528 238.6L544 239.1L560 239.9L576 240.7L592 241.7L608 242.7L624 243.7L640 244.8L656 245.8L672 246.8L688 247.8L704 248.7L720 249.6L736 250.5L752 251.4L768 252.3L784 253.3L800 254.5L816 255.8L832 257.2L848 259.0L864 261.0L880 263.3L896 265.9L912 268.9L928 272.2L944 275.8L960 279.7L976 283.9L992 288.3L1008 292.9L1024 297.5L1040 302.1L1056 306.6L1072 311.0L1088 315.0L1104 318.7L1120 321.9L1136 324.5L1152 326.5L1168 327.8L1184 328.4L1200 328.3L1216 327.4L1232 325.8L1248 323.4L1264 320.4L1280 316.8L1296 312.7L1312 308.2L1328 303.3L1344 298.3L1360 293.2L1376 288.1L1392 283.1L1408 278.4L1424 274.1L1440 270.1L1456 266.7"} stroke={"currentColor"} strokeOpacity={"0.12"} data-v-ed5ba662="" /><path  d={"M-16 252.9L0 254.8L16 256.5L32 258.2L48 259.8L64 261.2L80 262.4L96 263.4L112 264.2L128 264.7L144 265.0L160 265.0L176 264.8L192 264.2L208 263.5L224 262.5L240 261.2L256 259.8L272 258.2L288 256.5L304 254.6L320 252.8L336 250.9L352 249.1L368 247.4L384 245.8L400 244.4L416 243.2L432 242.2L448 241.5L464 241.1L480 240.9L496 241.1L512 241.5L528 242.2L544 243.2L560 244.4L576 245.8L592 247.4L608 249.1L624 250.8L640 252.7L656 254.5L672 256.4L688 258.2L704 260.0L720 261.7L736 263.3L752 264.9L768 266.5L784 268.1L800 269.7L816 271.3L832 273.0L848 274.9L864 276.9L880 279.1L896 281.5L912 284.2L928 287.1L944 290.3L960 293.7L976 297.4L992 301.2L1008 305.3L1024 309.4L1040 313.5L1056 317.5L1072 321.5L1088 325.2L1104 328.6L1120 331.6L1136 334.1L1152 336.0L1168 337.4L1184 338.0L1200 338.0L1216 337.2L1232 335.7L1248 333.4L1264 330.6L1280 327.1L1296 323.0L1312 318.5L1328 313.7L1344 308.6L1360 303.3L1376 298.1L1392 293.0L1408 288.1L1424 283.5L1440 279.3L1456 275.7"} stroke={"#91aaa9"} strokeOpacity={"0.09"} data-v-ed5ba662="" /><path  d={"M-16 254.5L0 256.3L16 257.9L32 259.6L48 261.1L64 262.4L80 263.7L96 264.7L112 265.6L128 266.2L144 266.7L160 266.8L176 266.7L192 266.4L208 265.8L224 264.9L240 263.8L256 262.5L272 261.1L288 259.5L304 257.7L320 256.0L336 254.1L352 252.4L368 250.7L384 249.1L400 247.7L416 246.5L432 245.5L448 244.9L464 244.5L480 244.5L496 244.9L512 245.5L528 246.5L544 247.9L560 249.5L576 251.4L592 253.5L608 255.8L624 258.2L640 260.8L656 263.4L672 266.1L688 268.7L704 271.3L720 273.8L736 276.2L752 278.6L768 280.8L784 282.9L800 285.0L816 287.0L832 289.0L848 291.0L864 293.0L880 295.1L896 297.3L912 299.7L928 302.2L944 304.9L960 307.7L976 310.8L992 314.0L1008 317.4L1024 320.8L1040 324.3L1056 327.8L1072 331.2L1088 334.4L1104 337.4L1120 340.1L1136 342.4L1152 344.2L1168 345.4L1184 346.1L1200 346.2L1216 345.5L1232 344.2L1248 342.2L1264 339.6L1280 336.3L1296 332.5L1312 328.2L1328 323.5L1344 318.6L1360 313.5L1376 308.3L1392 303.2L1408 298.3L1424 293.7L1440 289.5L1456 285.8"} stroke={"currentColor"} strokeOpacity={"0.07"} data-v-ed5ba662="" /></g><g  stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"} className={"rs-art-gold"} data-v-ed5ba662=""><path  pathLength={"1"} d={"M-16 240.6L0 242.2L16 243.7L32 245.1L48 246.2L64 247.1L80 247.7L96 248.2L112 248.4L128 248.4L144 248.3L160 247.9L176 247.4L192 246.7L208 245.9L224 245.0L240 244.0L256 242.9L272 241.9L288 240.8L304 239.7L320 238.7L336 237.7L352 236.8L368 235.9L384 235.0L400 234.3L416 233.5L432 232.8L448 232.0L464 231.3L480 230.4L496 229.5L512 228.5L528 227.4L544 226.1L560 224.7L576 223.1L592 221.4L608 219.5L624 217.5L640 215.3L656 213.1L672 210.9L688 208.7L704 206.5L720 204.5L736 202.8L752 201.3L768 200.1L784 199.4L800 199.1L816 199.3L832 200.0L848 201.3L864 203.2L880 205.6L896 208.6L912 212.1L928 216.1L944 220.5L960 225.2L976 230.2L992 235.3L1008 240.4L1024 245.5L1040 250.5L1056 255.2L1072 259.5L1088 263.4L1104 266.8L1120 269.7L1136 272.0L1152 273.6L1168 274.6L1184 274.9L1200 274.7L1216 273.9L1232 272.6L1248 270.8L1264 268.6L1280 266.2L1296 263.5L1312 260.6L1328 257.7L1344 254.8L1360 251.9L1376 249.2L1392 246.6L1408 244.2L1424 241.9L1440 239.8L1456 237.9"} data-v-ed5ba662="" /></g></svg></div><div  className={"ra-wrap ra-hero-grid"} data-v-ed5ba662=""><div  className={"ra-hero-copy"} data-v-ed5ba662=""><p  className={"ra-kicker"} data-v-ed5ba662="">{"The March 2020 agenda"}</p><h1  id={"ra-title"} data-v-ed5ba662="">{"A homegrown economic reform agenda"}</h1><p  className={"ra-dek"} data-v-ed5ba662="">{"In March 2020 we set out a plan to put Ethiopia’s economy on a steadier footing and to make more room for private enterprise. This page explains the plan as we wrote it. Later developments are shown separately, with their dates."}</p><div  className={"ra-cta"} data-v-ed5ba662=""><button  type={"button"} onClick={($event: any) => { (async $event => {
  jump('ra-explore');
})($event) }} className={"ra-btn gold"} data-v-ed5ba662="">{"Explore the reform topics "}<span  aria-hidden={"true"} data-v-ed5ba662="">{"↓"}</span></button><a  href={PDF} target={"_blank"} rel={"noopener"} className={"ra-btn ghost"} data-v-ed5ba662="">{"Read the original (PDF)"}<span  className={"ra-sr"} data-v-ed5ba662="">{" (opens in a new tab)"}</span></a></div></div></div></section><section  aria-labelledby={"ra-areas-t"} className={"ra-areas"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><h2  id={"ra-areas-t"} className={"ra-areas-h"} data-v-ed5ba662="">{"Three areas of reform"}</h2><p  className={"ra-areas-s"} data-v-ed5ba662="">{"Choose an area to open its topics."}</p><ol  data-v-ed5ba662="">{vfor(pillars, (p) => <li  key={p.id} data-v-ed5ba662=""><button  type={"button"} onClick={($event: any) => { (async $event => {
  startPillar(p.id);
})($event) }} data-v-ed5ba662=""><span  aria-hidden={"true"} className={"n"} data-v-ed5ba662="">{ds(p.n)}</span><span  className={"t"} data-v-ed5ba662=""><b  data-v-ed5ba662="">{ds(PL[p.id].label)}</b><small  data-v-ed5ba662="">{ds(PL[p.id].official)}</small></span></button></li>)}</ol></div></section><section  aria-labelledby={"ra-facts-t"} className={"ra-facts"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><h2  id={"ra-facts-t"} className={"ra-facts-h"} data-v-ed5ba662="">{"Where we stood: three figures from the agenda"}</h2><ul  className={"ra-fact-list"} data-v-ed5ba662="">{vfor(featured, (f) => <li  key={f.id} data-v-ed5ba662=""><b  className={"ra-bigfig"} data-v-ed5ba662="">{ds(f.v)}</b><span  className={"ra-fact-t"} data-v-ed5ba662="">{ds(f.t)}</span><span  className={"ra-fact-m"} data-v-ed5ba662="">{ds(f.when) + " · March 2020 agenda, " + ds(f.src)}</span></li>)}</ul><p  className={"ra-fine"} data-v-ed5ba662="">{"GDP is the total value of the goods and services an economy produces in a year. More figures are in the sections below. "}<a  href={PDF} target={"_blank"} rel={"noopener"} data-v-ed5ba662="">{"Read the full plan"}<span  className={"ra-sr"} data-v-ed5ba662="">{" (opens in a new tab)"}</span></a></p></div></section><nav  aria-label={"On this page"} className={"ra-nav"} style={sx({
  top: headerH.value + 'px'
})} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><ul  data-v-ed5ba662="">{vfor(sections, (s) => <li  key={s.id} data-v-ed5ba662=""><button  type={"button"} aria-current={active.value === s.id ? 'true' : undefined} onClick={($event: any) => { (async $event => {
  jump(s.id);
})($event) }} className={cx({
  on: active.value === s.id
})} data-v-ed5ba662="">{ds(s.label)}</button></li>)}</ul></div></nav><section  id={"ra-what"} aria-labelledby={"ra-what-t"} className={"ra-sec"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><header  className={"ra-sh"} data-v-ed5ba662=""><p  className={"ra-eyebrow"} data-v-ed5ba662="">{"1 · The agenda"}</p><h2  id={"ra-what-t"} data-v-ed5ba662="">{"What the agenda was"}</h2><p  className={"ra-lede"} data-v-ed5ba662="">{"The Homegrown Economic Reform Agenda is the plan we published in March 2020. It set three objectives and described a change in how the economy grows. We planned the reform over about three years, led by the Ministry of Finance and reporting to the Prime Minister through a Macro-Economic Committee."}</p></header><div  className={"ra-what-grid"} data-v-ed5ba662=""><div  data-v-ed5ba662=""><h3  className={"ra-h3"} data-v-ed5ba662="">{"Three objectives"}</h3><ol  className={"ra-obj"} data-v-ed5ba662="">{vfor(objectives, (o) => <li  key={o.n} data-v-ed5ba662=""><span  aria-hidden={"true"} className={"no"} data-v-ed5ba662="">{ds(o.n)}</span><span  data-v-ed5ba662=""><b  data-v-ed5ba662="">{ds(o.t)}</b><span  className={"d"} data-v-ed5ba662="">{ds(o.d)}</span></span></li>)}</ol></div><div  data-v-ed5ba662=""><h3  className={"ra-h3"} data-v-ed5ba662="">{"The shift we planned"}</h3><ul  className={"ra-shifts"} data-v-ed5ba662="">{vfor(shifts, (s, i) => <li  key={i} data-v-ed5ba662=""><span  className={"from"} data-v-ed5ba662="">{ds(s.a)}</span><span  aria-hidden={"true"} className={"arr"} data-v-ed5ba662="">{"→"}</span><span  className={"to"} data-v-ed5ba662="">{ds(s.b)}</span></li>)}</ul></div></div><p  className={"ra-src"} data-v-ed5ba662="">{"Source: March 2020 agenda, Section 4.1, p. 14"}</p></div></section><section  id={"ra-why"} aria-labelledby={"ra-why-t"} className={"ra-sec tint"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><header  className={"ra-sh"} data-v-ed5ba662=""><p  className={"ra-eyebrow"} data-v-ed5ba662="">{"2 · The case for reform"}</p><h2  id={"ra-why-t"} data-v-ed5ba662="">{"Why reform was proposed"}</h2><p  className={"ra-lede"} data-v-ed5ba662="">{"For fifteen years Ethiopia grew fast. But the model that delivered that growth was running into limits. The agenda gave five reasons not to carry on as before."}</p></header><ol  className={"ra-reasons"} data-v-ed5ba662="">{vfor(statusQuo, (q, i) => <li  key={i} data-v-ed5ba662=""><span  aria-hidden={"true"} className={"no"} data-v-ed5ba662="">{ds(i + 1)}</span><span  data-v-ed5ba662="">{ds(q)}</span></li>)}</ol><p  className={"ra-src"} data-v-ed5ba662="">{"Source: March 2020 agenda, Section 3, p. 13"}</p><details  className={"ra-disc"} data-v-ed5ba662=""><summary  data-v-ed5ba662="">{"More figures from the agenda"}</summary><div  className={"ra-disc-body"} data-v-ed5ba662=""><div  className={"ra-cols"} data-v-ed5ba662=""><div  data-v-ed5ba662=""><h3  className={"ra-h3"} data-v-ed5ba662="">{"What we achieved"}</h3><dl  className={"ra-stats"} data-v-ed5ba662="">{vfor(record, (s) => <div  key={s.id} data-v-ed5ba662=""><dt  data-v-ed5ba662="">{ds(statText(s))}</dt><dd  data-v-ed5ba662="">{ds(s.l)}</dd></div>)}</dl></div><div  data-v-ed5ba662=""><h3  className={"ra-h3"} data-v-ed5ba662="">{"Where strain was building"}</h3><dl  className={"ra-stats"} data-v-ed5ba662="">{vfor(strain, (s) => <div  key={s.id} data-v-ed5ba662=""><dt  data-v-ed5ba662="">{ds(statText(s))}</dt><dd  data-v-ed5ba662="">{ds(s.l)}</dd></div>)}</dl></div></div><div  className={"ra-slopes"} data-v-ed5ba662="">{vfor(slopes, (s) => <figure  key={s.id} className={"ra-fig"} data-v-ed5ba662=""><figcaption  className={"ra-figt"} data-v-ed5ba662="">{ds(s.title)}</figcaption><svg  viewBox={"0 0 260 180"} role={"img"} aria-label={s.title + ': ' + s.a.v + '% in ' + s.a.y + ', ' + s.b.v + '% in ' + s.b.y} data-v-ed5ba662=""><line  x1={"14"} y1={"142"} x2={"246"} y2={"142"} className={"ra-ax"} data-v-ed5ba662="" /><polygon  points={'50,142 50,' + sy(s.a.v, s.max) + ' 210,' + sy(s.b.v, s.max) + ' 210,142'} className={"ra-ar"} data-v-ed5ba662="" /><line  x1={"50"} y1={sy(s.a.v, s.max)} x2={"210"} y2={sy(s.b.v, s.max)} className={"ra-sl"} data-v-ed5ba662="" /><circle  cx={"50"} cy={sy(s.a.v, s.max)} r={"5.5"} className={"ra-pt a"} data-v-ed5ba662="" /><circle  cx={"210"} cy={sy(s.b.v, s.max)} r={"5.5"} className={"ra-pt b"} data-v-ed5ba662="" /><text  x={"50"} y={sy(s.a.v, s.max) - 12} textAnchor={"middle"} className={"ra-v"} data-v-ed5ba662="">{ds(s.a.v) + "%"}</text><text  x={"210"} y={sy(s.b.v, s.max) - 12} textAnchor={"middle"} className={"ra-v"} data-v-ed5ba662="">{ds(s.b.v) + "%"}</text><text  x={"14"} y={"162"} className={"ra-yr2"} data-v-ed5ba662="">{ds(s.a.y)}</text><text  x={"246"} y={"162"} textAnchor={"end"} className={"ra-yr2"} data-v-ed5ba662="">{ds(s.b.y)}</text></svg><p  className={"ra-fnote"} data-v-ed5ba662=""><b  data-v-ed5ba662="">{ds(s.note)}</b></p></figure>)}</div><p  className={"ra-fine"} data-v-ed5ba662="">{"Each chart compares two points in time, as the agenda states them. It shows direction, not the path in between. Source: March 2020 agenda, Sections 1 and 2."}</p></div></details></div></section><section  id={"ra-explore"} aria-labelledby={"ra-exp-t"} className={"ra-sec"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><header  className={"ra-sh"} data-v-ed5ba662=""><p  className={"ra-eyebrow"} data-v-ed5ba662="">{"3 · The plan, topic by topic"}</p><h2  id={"ra-exp-t"} data-v-ed5ba662="">{"Explore a reform topic"}</h2><p  className={"ra-lede"} data-v-ed5ba662="">{"Choose one of the three areas, then a topic. This is what we planned in March 2020. What has happened since is covered separately on our reform page."}</p></header><div  role={"tablist"} aria-label={"Areas of reform"} onKeyDown={($event: any) => { pillarKey($event) }} className={"ra-pills"} data-v-ed5ba662="">{vfor(pillars, (p) => <button  key={p.id} id={'ra-pt-' + p.id} type={"button"} role={"tab"} aria-selected={pillarId.value === p.id} aria-controls={"ra-panel"} tabIndex={pillarId.value === p.id ? 0 : -1} onClick={($event: any) => { (async $event => {
  pickPillar(p.id);
})($event) }} className={cx("ra-pill", {
  on: pillarId.value === p.id
})} data-v-ed5ba662=""><b  data-v-ed5ba662="">{ds(PL[p.id].label)}</b><small  data-v-ed5ba662="">{ds(PL[p.id].official)}</small></button>)}</div><div  id={"ra-panel"} role={"tabpanel"} aria-labelledby={'ra-pt-' + pillarId.value} className={"ra-explorer"} data-v-ed5ba662=""><p  className={"ra-aim"} data-v-ed5ba662=""><strong  data-v-ed5ba662="">{"What this area aims for."}</strong>{" "}{ds(pillar.value.aim)}</p><div  className={"ra-ex"} data-v-ed5ba662=""><nav  aria-label={"Topics in this area"} className={"ra-rail"} data-v-ed5ba662=""><ul  data-v-ed5ba662="">{vfor(pillar.value.topics, (t) => <li  key={t.id} data-v-ed5ba662=""><button  type={"button"} aria-current={topicId.value === t.id ? 'true' : undefined} onClick={($event: any) => { (async $event => {
  pickTopic(t.id);
})($event) }} className={cx("ra-topic", {
  on: topicId.value === t.id
})} data-v-ed5ba662="">{ds(plain[t.id].title || t.name)}</button></li>)}</ul></nav><article  key={topic.value.id} ref={(el: any) => { detailEl.value = el }} className={"ra-detail"} data-v-ed5ba662=""><h3  data-v-ed5ba662="">{ds(topicTitle.value)}</h3>{(pl.value.title) ? <p  className={"ra-official"} data-v-ed5ba662="">{"Official topic name: " + ds(topic.value.name)}</p> : null}<div  className={"ra-qa"} data-v-ed5ba662=""><h4  data-v-ed5ba662="">{"What was the problem?"}</h4><p  data-v-ed5ba662="">{ds(pl.value.problem)}</p></div><div  className={"ra-qa"} data-v-ed5ba662=""><h4  data-v-ed5ba662="">{"What did the plan propose?"}</h4><p  data-v-ed5ba662="">{ds(pl.value.propose)}</p></div><div  className={"ra-qa"} data-v-ed5ba662=""><h4  data-v-ed5ba662="">{"Why could this matter to people and businesses?"}</h4><p  data-v-ed5ba662="">{ds(pl.value.matters)}</p></div>{(topic.value.note) ? <p  className={"ra-check"} data-v-ed5ba662=""><strong  data-v-ed5ba662="">{"Please note."}</strong>{" "}{ds(topic.value.note)}</p> : null}<div  className={"ra-actions"} data-v-ed5ba662=""><button  type={"button"} aria-expanded={!!openDetail[topic.value.id]} aria-controls={"ra-more-panel"} onClick={($event: any) => { (async $event => {
  openDetail[topic.value.id] = !openDetail[topic.value.id];
})($event) }} className={"ra-act"} data-v-ed5ba662="">{ds(openDetail[topic.value.id] ? 'Hide the detailed measures' : 'Read the detailed measures')}</button>{(topic.value.chapter) ? <RouterLink  to={{
  path: '/reform/',
  query: {
    chapter: topic.value.chapter
  }
}} className={"ra-act link"} data-v-ed5ba662="">{"Explore related figures "}<span  aria-hidden={"true"} data-v-ed5ba662="">{"→"}</span></RouterLink> : null}<a  href={PDF} target={"_blank"} rel={"noopener"} className={"ra-act link"} data-v-ed5ba662="">{"Read the original source"}<span  className={"ra-sr"} data-v-ed5ba662="">{" (opens in a new tab)"}</span>{" "}<span  aria-hidden={"true"} data-v-ed5ba662="">{"↗"}</span></a></div>{(openDetail[topic.value.id]) ? <div  id={"ra-more-panel"} className={"ra-more"} data-v-ed5ba662=""><div  className={"ra-qa"} data-v-ed5ba662=""><h4  data-v-ed5ba662="">{"What the agenda identified"}</h4><p  data-v-ed5ba662="">{ds(topic.value.challenge)}</p></div>{(topic.value.figures && topic.value.figures.length) ? <div  className={"ra-figs"} data-v-ed5ba662="">{vfor(topic.value.figures, (f) => <div  key={f.l} data-v-ed5ba662=""><b  data-v-ed5ba662="">{ds(f.v)}</b><span  data-v-ed5ba662="">{ds(f.l)}</span></div>)}</div> : null}<div  className={"ra-qa"} data-v-ed5ba662=""><h4  data-v-ed5ba662="">{"All proposed measures"}</h4><ul  className={"ra-meas"} data-v-ed5ba662="">{vfor(topic.value.measures, (m) => <li  key={m} data-v-ed5ba662="">{ds(m)}</li>)}</ul></div><div  className={"ra-qa"} data-v-ed5ba662=""><h4  data-v-ed5ba662="">{"Intended outcome, as the agenda states it"}</h4><p  data-v-ed5ba662="">{ds(topic.value.outcome)}</p></div></div> : null}<p  className={"ra-src"} data-v-ed5ba662="">{"Source: March 2020 agenda, " + ds(topic.value.ref) + ", p. " + ds(topic.value.page)}</p>{(topic.value.chapter) ? <p  className={"ra-fine"} data-v-ed5ba662="">{"The related figures show how measures moved over time. They do not on their own show that a policy caused a change."}</p> : null}</article></div></div><details  className={"ra-disc ra-mapd"} data-v-ed5ba662=""><summary  data-v-ed5ba662="">{"View the full reform map"}</summary><div  className={"ra-disc-body"} data-v-ed5ba662=""><p  className={"ra-fine"} data-v-ed5ba662="">{"All three areas and every topic in one view. Select a topic to open it in the explorer above."}</p><div  className={"ra-mapwrap"} data-v-ed5ba662=""><svg  viewBox={'0 0 900 ' + mapH} role={"group"} aria-label={"Map of the reform agenda: three areas and their topics"} className={"ra-map"} data-v-ed5ba662="">{vfor(mapCols, (c) => <g  key={c.id} data-v-ed5ba662=""><g  role={"button"} tabIndex={"0"} aria-label={c.label + ', ' + c.official} onClick={($event: any) => { (async $event => {
  pickPillar(c.id);
})($event) }} onKeyDown={($event: any) => { if ($event.key !== "Enter") return; $event.preventDefault(); (async $event => {
  pickPillar(c.id);
})($event); if ($event.key !== " ") return; $event.preventDefault(); (async $event => {
  pickPillar(c.id);
})($event) }} className={cx("ra-mp", {
  on: pillarId.value === c.id
})} data-v-ed5ba662=""><rect  x={c.x - 8} y={"14"} width={"276"} height={"112"} rx={"6"} data-v-ed5ba662="" />{vfor(c.lines, (ln, k) => <text  key={k} x={c.x + 6} y={44 + k * 20} className={"h"} data-v-ed5ba662="">{ds(ln)}</text>)}<text  x={c.x + 6} y={44 + c.lines.length * 20 + 6} className={"o"} data-v-ed5ba662="">{ds(c.official)}</text></g><line  x1={c.x + 10} y1={"140"} x2={c.x + 10} y2={c.topics[c.topics.length - 1].y - 4} className={"ra-spine"} data-v-ed5ba662="" />{vfor(c.topics, (t) => <g  key={t.id} role={"button"} tabIndex={"0"} aria-label={t.name + ', ' + c.official} onClick={($event: any) => { (async $event => {
  mapPick(c.id, t.id);
})($event) }} onKeyDown={($event: any) => { if ($event.key !== "Enter") return; $event.preventDefault(); (async $event => {
  mapPick(c.id, t.id);
})($event); if ($event.key !== " ") return; $event.preventDefault(); (async $event => {
  mapPick(c.id, t.id);
})($event) }} onMouseEnter={($event: any) => { (async $event => {
  mapHover.value = t.id;
})($event) }} onMouseLeave={($event: any) => { (async $event => {
  mapHover.value = null;
})($event) }} className={cx("ra-mt", {
  on: topicId.value === t.id
})} data-v-ed5ba662=""><rect  x={c.x} y={t.y - 15} width={"270"} height={t.lines.length * 16 + 10} rx={"4"} data-v-ed5ba662="" /><line  x1={c.x + 10} y1={t.y - 4} x2={c.x + 20} y2={t.y - 4} className={"tick"} data-v-ed5ba662="" /><circle  cx={c.x + 10} cy={t.y - 4} r={"5"} data-v-ed5ba662="" />{vfor(t.lines, (ln, k) => <text  key={k} x={c.x + 28} y={t.y + k * 16} data-v-ed5ba662="">{ds(ln)}</text>)}</g>)}</g>)}</svg></div><p  className={"ra-fine ra-swipe"} data-v-ed5ba662="">{"On a small screen, scroll the map sideways."}</p></div></details></div></section><section  id={"ra-after"} aria-labelledby={"ra-after-t"} className={"ra-sec tint"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><header  className={"ra-sh"} data-v-ed5ba662=""><p  className={"ra-eyebrow"} data-v-ed5ba662="">{"4 · After March 2020"}</p><h2  id={"ra-after-t"} data-v-ed5ba662="">{"Related developments and figures"}</h2><p  className={"ra-lede"} data-v-ed5ba662="">{"The agenda is what we proposed in March 2020. Decisions taken since, and the measured changes that followed, are on our reform page, each dated and sourced. A chart on its own does not show that a policy caused a change."}</p></header><div  className={"ra-fx"} data-v-ed5ba662=""><div  className={"ra-fx-a"} data-v-ed5ba662=""><h3  className={"ra-h3"} data-v-ed5ba662="">{"One plan, followed through"}</h3><p  className={"ra-fx-lab"} data-v-ed5ba662="">{"March 2020 · what we planned"}</p><p  className={"ra-fx-big"} data-v-ed5ba662="">{"Move gradually to a market-based exchange rate, with the National Bank taking part in the interbank market instead of setting the rate alone."}</p><p  className={"ra-src"} data-v-ed5ba662="">{"Source: March 2020 agenda, Section 4.2.2, p. 17"}</p></div><div  className={"ra-fx-b"} data-v-ed5ba662=""><p  className={"ra-fx-lab"} data-v-ed5ba662="">{"What has happened since · after March 2020"}</p><ol  data-v-ed5ba662=""><li  data-v-ed5ba662=""><b  data-v-ed5ba662="">{"July 2024"}</b><span  data-v-ed5ba662="">{"Banks begin trading dollars at market prices."}</span><RouterLink  to={{
  path: '/reform/',
  query: {
    event: '3'
  }
}} data-v-ed5ba662="">{"View on the timeline →"}</RouterLink></li><li  data-v-ed5ba662=""><b  data-v-ed5ba662="">{"May 2026"}</b><span  data-v-ed5ba662="">{"The gap between the bank and parallel-market price of the dollar is around 11%."}</span><RouterLink  to={{
  path: '/reform/',
  query: {
    event: '6'
  }
}} data-v-ed5ba662="">{"View on the timeline →"}</RouterLink></li></ol></div></div><div  className={"ra-rel"} data-v-ed5ba662=""><h3  className={"ra-h3"} data-v-ed5ba662="">{"Related figures by topic"}</h3><ul  data-v-ed5ba662="">{vfor(relatedLinks, (r) => <li  key={r.id} data-v-ed5ba662=""><RouterLink  to={{
  path: '/reform/',
  query: {
    chapter: r.chapter
  }
}} data-v-ed5ba662="">{ds(r.name)}{" "}<span  aria-hidden={"true"} data-v-ed5ba662="">{"→"}</span></RouterLink></li>)}</ul><RouterLink  to={"/reform/"} className={"ra-btn solid"} data-v-ed5ba662="">{"Go to the reform page "}<span  aria-hidden={"true"} data-v-ed5ba662="">{"→"}</span></RouterLink></div></div></section><section  id={"ra-who"} aria-labelledby={"ra-who-t"} className={"ra-sec dark"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><header  className={"ra-sh light"} data-v-ed5ba662=""><p  className={"ra-eyebrow"} data-v-ed5ba662="">{"5 · Delivery"}</p><h2  id={"ra-who-t"} data-v-ed5ba662="">{"Who was responsible?"}</h2><p  className={"ra-lede"} data-v-ed5ba662="">{"We built a coordination structure with the Ministry of Finance at its centre. Select a box to see its role."}</p></header><div  className={"ra-delivery"} data-v-ed5ba662=""><div  className={"ra-org"} data-v-ed5ba662=""><div  className={"ra-org-row top"} data-v-ed5ba662=""><button  type={"button"} aria-pressed={orgSel.value === 'mec'} onClick={($event: any) => { (async $event => {
  orgSel.value = 'mec';
})($event) }} className={cx("ra-node", {
  on: orgSel.value === 'mec'
})} data-v-ed5ba662="">{"Macro-Economic Committee"}<small  data-v-ed5ba662="">{"Led by the Prime Minister"}</small></button></div><div  aria-hidden={"true"} className={"ra-org-bus"} data-v-ed5ba662="" /><div  className={"ra-org-row mid"} data-v-ed5ba662="">{vfor(pick(['macro', 'struct', 'sect']), (n) => <button  key={n.id} type={"button"} aria-pressed={orgSel.value === n.id} onClick={($event: any) => { (async $event => {
  orgSel.value = n.id;
})($event) }} className={cx("ra-node", {
  on: orgSel.value === n.id
})} data-v-ed5ba662="">{ds(n.name)}</button>)}</div><div  className={"ra-org-row low"} data-v-ed5ba662="">{vfor(pick(['eru', 'eac', 'sec']), (n) => <button  key={n.id} type={"button"} aria-pressed={orgSel.value === n.id} onClick={($event: any) => { (async $event => {
  orgSel.value = n.id;
})($event) }} className={cx("ra-node soft", {
  on: orgSel.value === n.id
})} data-v-ed5ba662="">{ds(n.name)}</button>)}</div></div><div  aria-live={"polite"} className={"ra-org-detail"} data-v-ed5ba662=""><p  className={"ra-label light"} data-v-ed5ba662="">{ds(orgNode.value.who)}</p><h3  data-v-ed5ba662="">{ds(orgNode.value.name)}</h3><p  data-v-ed5ba662="">{ds(orgNode.value.body)}</p></div></div><p  className={"ra-src light"} data-v-ed5ba662="">{"Source: March 2020 agenda, Section 5, p. 38"}</p></div></section><section  id={"ra-source"} aria-labelledby={"ra-src-t"} className={"ra-sec"} data-v-ed5ba662=""><div  className={"ra-wrap"} data-v-ed5ba662=""><header  className={"ra-sh"} data-v-ed5ba662=""><p  className={"ra-eyebrow"} data-v-ed5ba662="">{"6 · The full plan"}</p><h2  id={"ra-src-t"} data-v-ed5ba662="">{"Read the original document"}</h2></header><div  className={"ra-src-grid"} data-v-ed5ba662=""><div  className={"ra-doc"} data-v-ed5ba662=""><h3  data-v-ed5ba662="">{"A Homegrown Economic Reform Agenda: A Pathway to Prosperity"}</h3><p  data-v-ed5ba662="">{"Published March 2020 by the Government of Ethiopia. Some market-sensitive details were left out of the published version."}</p><a  href={PDF} target={"_blank"} rel={"noopener"} className={"ra-btn gold"} data-v-ed5ba662="">{"Open the PDF"}<span  className={"ra-sr"} data-v-ed5ba662="">{" (opens in a new tab)"}</span></a></div><div  className={"ra-howto"} data-v-ed5ba662=""><h3  className={"ra-h3"} data-v-ed5ba662="">{"A few things to keep in mind"}</h3><ul  data-v-ed5ba662=""><li  data-v-ed5ba662=""><strong  data-v-ed5ba662="">{"Plans are not results."}</strong>{" This page is about what we planned and expected in 2020. What has happened since is set out, with figures, on our reform page."}</li><li  data-v-ed5ba662=""><strong  data-v-ed5ba662="">{"Plain-language summaries."}</strong>{" We have put the plan in everyday words. The full text is in the PDF, and page numbers follow its contents list."}</li><li  data-v-ed5ba662=""><strong  data-v-ed5ba662="">{"Where figures differ."}</strong>{" Manufacturing is about 5% of GDP in one section of the plan and about 6% in another. The 27% central bank bill requirement is described in two ways, the deficit path differs between sections, and the ICT section’s page range differs between the contents list and the text."}</li></ul></div></div></div></section></div>)
}
