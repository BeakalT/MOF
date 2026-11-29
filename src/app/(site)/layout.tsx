import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@/site/styles/fonts'
import '@/site/styles/index.css'
import App from '@/site/design/App'
import { SiteMotion } from '@/site/design/Motion'
import '@/site/styles/motion.css'
import { SiteDataProvider } from '@/site/design/site-data'
import { ScrollManager } from '@/site/design/vue-compat'
import { Beacon } from '@/site/Beacon'
import { headers } from 'next/headers'
import { getFrameIndex, getHomeMedia } from '@/lib/site-content'
import { SITE_URL } from '@/lib/site-url'

// Rendered per visit so each page carries that visit's CSP nonce (src/proxy.ts). Content is cached in lib/site-content.ts.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Ministry of Finance, Ethiopia', template: '%s — Ministry of Finance, Ethiopia' },
  description: 'Official website of the Ministry of Finance of the Federal Democratic Republic of Ethiopia.',
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }, { url: '/favicon.ico', sizes: '32x32' }], apple: '/apple-touch-icon.png' },
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b1a35' }

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const path = (await headers()).get('x-mof-path') || '/'
  const [index, media] = await Promise.all([getFrameIndex(path), getHomeMedia()])
  return (
    <html lang="en">
      <body>
        <div id="root">
          <SiteDataProvider index={index} media={media}>
            <ScrollManager />
            <SiteMotion />
            <Beacon />
            <App>{children}</App>
          </SiteDataProvider>
        </div>
      </body>
    </html>
  )
}
