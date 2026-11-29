/**
 * Structure rules for the public site, shared by next.config.ts (redirects), the content loader
 * (menus, sitemap, page families) and the design. Plain data, safe on the server and in the browser.
 * The merges reflect the content as imported on 26 Nov 2026; each group says why.
 */
export const ABOUT_PATH = '/ministry-en/about-ministry/'

/** Vision, Mission and Values: three CMS pages (each still edited on its own), shown on About us. */
export const VMV_PARTS = [
  { id: 'vision', path: '/ministry-en/vision/' },
  { id: 'mission', path: '/ministry-en/mission/' },
  { id: 'values', path: '/ministry-en/values/' },
] as const
export const VMV_PATHS: readonly string[] = VMV_PARTS.map((p) => p.path)

/** Pages folded into another page: the old address redirects there and leaves the menu, the footer and the sitemap. */
export const MERGES: Record<string, string> = {
  // About us already holds Vision, Mission and Values, and the older Amharic copy of the page
  '/ministry-en/vision/': '/ministry-en/about-ministry/#vision',
  '/ministry-en/mission/': '/ministry-en/about-ministry/#mission',
  '/ministry-en/values/': '/ministry-en/about-ministry/#values',
  '/ministry-en/aboutus/': '/ministry-en/about-ministry/',
  // older Amharic or misspelled copies of pages that exist in English
  '/ministry-en/organzizational-structure/': '/ministry-en/our-structure/',
  '/ministry-en/minister-bio/': '/ministers/',
  // the Minister's page is folded into the leadership page (its stored biography described a former Minister)
  '/ministers/minister/': '/ministers/',
  '/ministry-en/message-of-minister/': '/minister-message/',
  // a directorate list filed under this name; the investment incentive documents are under directives
  '/resources/investment-incentive/': '/mof-directive/investment-incentive/',
  // listings whose stories are all already in News (checked 27 Nov 2026), and the month-by-month archive
  '/press-media/press-release/': '/press-media/news/',
  '/press-media/feature-article/': '/press-media/news/',
  '/press-media/archive/': '/press-media/news/',
  '/more-news/': '/press-media/news/',
  // photo stories: their photographs are shown as an album in the gallery
  '/press-media/photo-news/': '/press-media/photo-gallery/',
  // programme sub-pages holding only a short text, a contact block, a news list or a file: now sections of the programme page.
  // Sub-pages with a long text of their own (e.g. About FTA) keep their address.
  '/programmes-projects/crge-facility/about/': '/programmes-projects/crge-facility/#about',
  '/programmes-projects/crge-facility/projects/': '/programmes-projects/crge-facility/#projects',
  '/programmes-projects/crge-facility/contact-us/': '/programmes-projects/crge-facility/#contact',
  '/programmes-projects/crge-facility/crgr-news/': '/programmes-projects/crge-facility/#news',
  '/programmes-projects/crge-facility/ressources/': '/programmes-projects/crge-facility/#documents',
  '/programmes-projects/ppp/about/': '/programmes-projects/ppp/#about',
  '/programmes-projects/ppp/projects/': '/programmes-projects/ppp/#projects',
  '/programmes-projects/ppp/contact-us/': '/programmes-projects/ppp/#contact',
  '/programmes-projects/ppp/ppp-news/': '/programmes-projects/ppp/#news',
  '/programmes-projects/ifmis/about/': '/programmes-projects/ifmis/#about',
  '/programmes-projects/ifmis/projects/': '/programmes-projects/ifmis/#about',
  '/programmes-projects/ifmis/contact-us/': '/programmes-projects/ifmis/#contact',
  '/programmes-projects/ifmis/news-and-update/': '/programmes-projects/ifmis/#news',
  '/programmes-projects/fta/contact-us/': '/programmes-projects/fta/#contact',
  '/programmes-projects/fta/fta-news/': '/programmes-projects/fta/#news',
  '/programmes-projects/fta/resources/': '/programmes-projects/fta/#documents',
}

/** Kept at their address, but out of the menu: thin listings that still hold something (a newsletter). */
export const OUT_OF_MENU: readonly string[] = ['/press-media/magazine/']

/** Programme roots and their full names, as the header menu and the programme texts give them. */
export const PROGRAMMES: Record<string, { name: string; short: string }> = {
  '/programmes-projects/crge-facility/': { name: 'Climate Resilient Green Economy', short: 'CRGE' },
  '/programmes-projects/ppp/': { name: 'Public–Private Partnership', short: 'PPP' },
  '/programmes-projects/ifmis/': { name: 'Integrated Financial Management Information System', short: 'IFMIS' },
  '/programmes-projects/fta/': { name: 'Financial Transparency and Accountability', short: 'FTA' },
  '/programmes-projects/channel-one-program-coordinating-directorate/': { name: 'Channel One Programme', short: 'Channel One' },
}
export const programmeRoot = (path: string) => Object.keys(PROGRAMMES).find((root) => path.startsWith(root))

/** Section labels on a programme page, in reading order. */
export const PROGRAMME_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
  { id: 'news', label: 'News' },
  { id: 'documents', label: 'Documents' },
] as const

/** Addresses that redirect elsewhere (left out of menus and the sitemap). */
export const isMerged = (path: string) => Object.prototype.hasOwnProperty.call(MERGES, path)
