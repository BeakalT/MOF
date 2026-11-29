/* eslint-disable @next/next/no-img-element -- a small static SVG inside the admin; next/image adds nothing here */
'use client'
import React from 'react'
import { usePathname } from 'next/navigation'
import { useAuth, useConfig, useNav, usePreferences } from '@payloadcms/ui'

/** Top of the sidebar: who this is, a way back to the dashboard, and the button that hides the menu (it sits in the menu, not floating above it). */
export const NavHome: React.FC = () => {
  const path = usePathname()
  const ADMIN_ROUTE = useConfig().config.routes.admin
  const { user } = useAuth() as { user?: { name?: string; email?: string; role?: string } | null }
  const label = (user?.name || user?.email || '').trim()
  const initials = label.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || 'E'
  const home = path === ADMIN_ROUTE || path === ADMIN_ROUTE + '/'
  const { setNavOpen } = useNav()
  const { setPreference } = usePreferences()
  // the same as Payload's own toggle: close the menu and remember it for next time
  const hideMenu = () => { setNavOpen(false); void setPreference('nav', { open: false }, true) }
  return (
    <div className="mof-navhome">
      <div className="mof-navhome__top">
        <a href={ADMIN_ROUTE} className="mof-navhome__brand" aria-label="Ministry of Finance website administration, dashboard">
          <img className="mof-navhome__mark" src="/images/mof-logo.png" alt="" width={30} height={31} />
          <span><strong>MoF</strong><small>Website admin</small></span>
        </a>
        <button type="button" className="mof-navhome__collapse" onClick={hideMenu} aria-label="Hide the menu" title="Hide the menu">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
      </div>
      {user && (
        <a href={`${ADMIN_ROUTE}/account`} className="mof-navhome__me" aria-label={`Your account: ${label}`}>
          <span className="mof-navhome__avatar" aria-hidden="true">{initials}</span>
          <span><strong>{user.name || user.email}</strong>{user.name && user.email ? <small>{user.email}</small> : null}{user.role ? <em>{String(user.role).replace(/-/g, ' ')}</em> : null}</span>
        </a>
      )}
      <a href={ADMIN_ROUTE} className={'nav__link mof-navhome__link' + (home ? ' active' : '')} aria-current={home ? 'page' : undefined}>Dashboard</a>
    </div>
  )
}
