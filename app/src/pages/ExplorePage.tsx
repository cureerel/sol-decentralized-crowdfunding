import { useState } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { useCampaigns } from '../hooks/useCampaigns'
import { CampaignCard } from '../components/CampaignCard'
import { Toast } from '../components/Toast'

export function ExplorePage() {
  const { campaigns, loading, refetch } = useCampaigns()
  const { publicKey } = useWallet()
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null)

  const showToast = (msg: string, type: 'ok' | 'err') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {toast && <Toast {...toast} />}

      {/* Hero */}
      <div className="mb-12 relative">
        <div className="absolute inset-0 -z-10"
          style={{
            backgroundImage: 'linear-gradient(#1e1e1e 1px, transparent 1px), linear-gradient(90deg, #1e1e1e 1px, transparent 1px)',
            backgroundSize: '32px 32px',
            maskImage: 'radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent)',
          }}
        />
        <h1 className="font-display font-extrabold text-6xl sm:text-8xl leading-none tracking-tight">
          Fund<br />
          <span className="text-accent">anything.</span>
        </h1>
        <p className="font-mono text-xs text-muted uppercase tracking-widest mt-4">
          No banks · No middlemen · Just Solana
        </p>
      </div>

      {/* Stats bar */}
      <div className="flex gap-6 mb-8 border border-border rounded p-4 bg-surface">
        <div>
          <div className="font-mono text-2xl font-bold text-white">{campaigns.length}</div>
          <div className="font-mono text-[10px] text-muted uppercase tracking-widest">Campaigns</div>
        </div>
        <div className="w-px bg-border" />
        <div>
          <div className="font-mono text-2xl font-bold text-accent">
            {(campaigns.reduce((s, c) => s + c.amountRaised, 0) / 1e9).toFixed(2)}
          </div>
          <div className="font-mono text-[10px] text-muted uppercase tracking-widest">SOL Raised</div>
        </div>
        <div className="w-px bg-border" />
        <div>
          <div className="font-mono text-2xl font-bold text-white">
            {campaigns.filter(c => c.amountRaised >= c.goal).length}
          </div>
          <div className="font-mono text-[10px] text-muted uppercase tracking-widest">Funded</div>
        </div>
      </div>

      {/* Campaigns */}
      {!publicKey ? (
        <div className="text-center py-24 font-mono text-muted text-sm tracking-widest">
          Connect wallet to interact with campaigns
        </div>
      ) : loading ? (
        <div className="text-center py-24 font-mono text-muted text-xs tracking-widest animate-pulse">
          Loading campaigns…
        </div>
      ) : campaigns.length === 0 ? (
        <div className="text-center py-24 font-mono text-muted text-sm tracking-widest">
          No campaigns yet —{' '}
          <a href="/create" className="text-accent underline underline-offset-4">create the first one</a>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.map((c) => (
            <CampaignCard
              key={c.publicKey.toString()}
              campaign={c}
              onRefetch={refetch}
              onToast={showToast}
            />
          ))}
        </div>
      )}
    </div>
  )
}