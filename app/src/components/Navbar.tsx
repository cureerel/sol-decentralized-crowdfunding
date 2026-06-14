import { Link, useLocation } from 'react-router-dom'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'

export function Navbar() {
  const { pathname } = useLocation()

  const links = [
    { to: '/',        label: 'Explore' },
    { to: '/create',  label: 'Create'  },
    { to: '/my',      label: 'Mine'    },
  ]

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-mono text-accent font-bold tracking-widest text-sm">
            ⬡ FUND
          </Link>
          <div className="hidden sm:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`font-mono text-xs tracking-widest uppercase px-3 py-1.5 rounded transition-all ${
                  pathname === l.to
                    ? 'text-accent border border-accent/40 bg-accent/5'
                    : 'text-muted hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <WalletMultiButton />
      </div>

      {/* Mobile nav */}
      <div className="sm:hidden flex border-t border-border">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={`flex-1 text-center font-mono text-xs uppercase tracking-wider py-2.5 transition-all ${
              pathname === l.to ? 'text-accent bg-accent/5' : 'text-muted'
            }`}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}