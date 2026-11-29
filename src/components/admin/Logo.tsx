import React from 'react'

/** Shown on the sign-in screen. Follows light and dark. */
export const Logo: React.FC = () => (
  <div className="mof-login-brand">
    <img src="/images/mof-logo.png" alt="" width={72} height={74} />
    <div>
      <div className="mof-login-name">Ministry of Finance</div>
      <div className="mof-login-sub">Website administration</div>
    </div>
  </div>
)
