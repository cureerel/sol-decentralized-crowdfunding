import { useState } from 'react'
import { LAMPORTS_PER_SOL } from '@solana/web3.js'
import { useWallet } from '@solana/wallet-adapter-react'
import * as anchor from '@coral-xyz/anchor'
import { useProgram } from '../hooks/useProgram'
import type { Campaign } from '../hooks/useCampaigns'

type Props = {
  campaign: Campaign
  onRefetch: () => void
  onToast: (msg: string, type: 'ok' | 'err') => void
}

export function CampaignCard({ campaign, onRefetch, onToast }: Props) {
  const wallet = useWallet()
  const program = useProgram()
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)

  const pct   = Math.min((campaign.amountRaised / campaign.goal) * 100, 100)
  const key   = campaign.publicKey.toString()
  const isAdmin    = wallet.publicKey?.equals(campaign.admin) ?? false
  const goalMet    = campaign.amountRaised >= campaign.goal
  const raisedSol  = (campaign.amountRaised / LAMPORTS_PER_SOL).toFixed(3)
  const goalSol    = (campaign.goal / LAMPORTS_PER_SOL).toFixed(3)

  const donate = async () => {
    if (!program || !wallet.publicKey) return onToast('Connect wallet first', 'err')
    const val = parseFloat(amount)
    if (!val || val <= 0) return onToast('Enter a valid amount', 'err')
    setBusy(true)
    try {
      await program.methods
        .donate(new anchor.BN(val * LAMPORTS_PER_SOL))
        .accounts({
          campaign: campaign.publicKey,
          user: wallet.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc()
      setAmount('')
      onToast(`Donated ${val} SOL ✓`, 'ok')
      onRefetch()
    } catch (e: any) {
      onToast(e.message?.slice(0, 80) ?? 'Failed', 'err')
    }
    setBusy(false)
  }

  const withdraw = async () => {
    if (!program || !wallet.publicKey) return
    setBusy(true)
    try {
      await program.methods
        .withdraw()
        .accounts({ campaign: campaign.publicKey, admin: wallet.publicKey })
        .rpc()
      onToast('Withdrawn successfully ✓', 'ok')
      onRefetch()
    } catch (e: any) {
      onToast(e.message?.slice(0, 80) ?? 'Failed', 'err')
    }
    setBusy(false)
  }

  return (
    <div className={`flex flex-col gap-4 p-5 rounded border transition-all duration-200
      ${goalMet ? 'border-accent/30 bg-accent/[0.03]' : 'border-border bg-surface hover:border-white/10'}`}>

      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted">{key.slice(0,6)}…{key.slice(-4)}</span>
        <div className="flex gap-1.5">
          {isAdmin && (
            <span className="font-mono text-[10px] uppercase tracking-widest border border-border text-muted px-1.5 py-0.5 rounded">
              admin
            </span>
          )}
          {goalMet && (
            <span className="font-mono text-[10px] uppercase tracking-widest border border-accent/50 text-accent px-1.5 py-0.5 rounded">
              funded ✓
            </span>
          )}
        </div>
      </div>

      {/* Amounts */}
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-3xl font-bold text-white leading-none">{raisedSol}</span>
        <span className="font-mono text-sm text-muted">/ {goalSol} SOL</span>
      </div>

      {/* Progress */}
      <div className="space-y-1">
        <div className="h-[2px] bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="font-mono text-[10px] text-muted">{pct.toFixed(1)}% funded</span>
      </div>

      {/* Donate */}
      {!goalMet && (
        <div className="flex gap-2 mt-1">
          <div className="relative flex-1">
            <input
              type="number"
              placeholder="0.0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && donate()}
              className="w-full bg-bg border border-border rounded px-3 py-2 pr-10
                font-mono text-sm text-white placeholder-muted outline-none
                focus:border-accent/60 transition-colors"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-muted">SOL</span>
          </div>
          <button
            onClick={donate}
            disabled={busy}
            className="px-4 py-2 rounded border border-accent text-accent font-mono text-xs
              uppercase tracking-widest hover:bg-accent hover:text-black transition-all
              disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? <Spinner /> : 'Fund'}
          </button>
        </div>
      )}

      {/* Withdraw */}
      {isAdmin && goalMet && (
        <button
          onClick={withdraw}
          disabled={busy}
          className="w-full py-2.5 rounded bg-fire text-white font-mono text-xs
            uppercase tracking-widest font-bold hover:bg-orange-500 transition-all
            disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {busy ? <Spinner /> : 'Withdraw Funds'}
        </button>
      )}
    </div>
  )
}

function Spinner() {
  return (
    <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent
      rounded-full animate-spin" />
  )
}