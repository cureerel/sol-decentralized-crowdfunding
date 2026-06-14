import { useState } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { Link } from 'react-router-dom'
import { useCampaigns } from '../hooks/useCampaigns'
import { CampaignCard } from '../components/CampaignCard'
import { Toast } from '../components/Toast'

export function MyPage() {
  const { publicKey } = useWallet()
  const { campaigns, loading, refetch } = useCampaigns()
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null)

  const showToast = (msg: string, type: 'ok' | 'err') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const mine = campaigns.filter(
    (c) => publicKey && c.admin.equals(publicKey)
  )

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      {toast && <Toast {...toast} />}

      <div className="mb-10">
        <h1 className="font-display font-extrabold text-5xl leading-none tracking-tight mb-2">
          My <span className="text-accent">Campaigns</span>
        </h1>
        <p className="font-mono text-xs text-muted uppercase tracking-widest">
          Campaigns you created · Withdraw when goal is reached
        </p>
      </div>

      {!publicKey ? (
        <div className="text-center py-24 font-mono text-muted text-sm tracking-widest">
          Connect wallet to see your campaigns
        </div>
      ) : loading ? (
        <div className="text-center py-24 font-mono text-muted text-xs tracking-widest animate-pulse">
          Loading…
        </div>
      ) : mine.length === 0 ? (
        <div className="text-center py-24 space-y-4">
          <div className="font-mono text-muted text-sm tracking-widest">
            You haven't created any campaigns yet
          </div>
          <Link
            to="/create"
            className="inline-block font-mono text-xs uppercase tracking-widest
              border border-accent text-accent px-6 py-2.5 rounded
              hover:bg-accent hover:text-black transition-all"
          >
            Create your first campaign →
          </Link>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="flex gap-6 mb-8 border border-border rounded p-4 bg-surface">
            <div>
              <div className="font-mono text-2xl font-bold">{mine.length}</div>
              <div className="font-mono text-[10px] text-muted uppercase tracking-widest">Total</div>
            </div>
            <div className="w-px bg-border" />
            <div>
              <div className="font-mono text-2xl font-bold text-accent">
                {(mine.reduce((s, c) => s + c.amountRaised, 0) / 1e9).toFixed(2)}
              </div>
              <div className="font-mono text-[10px] text-muted uppercase tracking-widest">SOL Raised</div>
            </div>
            <div className="w-px bg-border" />
            <div>
              <div className="font-mono text-2xl font-bold">
                {mine.filter(c => c.amountRaised >= c.goal).length}
              </div>
              <div className="font-mono text-[10px] text-muted uppercase tracking-widest">Funded</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {mine.map((c) => (
              <CampaignCard
                key={c.publicKey.toString()}
                campaign={c}
                onRefetch={refetch}
                onToast={showToast}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}