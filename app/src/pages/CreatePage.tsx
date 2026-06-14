import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWallet } from '@solana/wallet-adapter-react'
import { Keypair, LAMPORTS_PER_SOL } from '@solana/web3.js'
import * as anchor from '@coral-xyz/anchor'
import { useProgram } from '../hooks/useProgram'
import { Toast } from '../components/Toast'

export function CreatePage() {
  const navigate = useNavigate()
  const { publicKey } = useWallet()
  const program = useProgram()

  const [goal, setGoal] = useState('')
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null)

  const showToast = (msg: string, type: 'ok' | 'err') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const create = async () => {
    if (!program || !publicKey) return showToast('Connect wallet first', 'err')
    const val = parseFloat(goal)
    if (!val || val <= 0) return showToast('Enter a valid goal', 'err')

    setBusy(true)
    try {
      const campaignKp = Keypair.generate()
      await program.methods
        .createCampaign(new anchor.BN(val * LAMPORTS_PER_SOL))
        .accounts({
          campaign: campaignKp.publicKey,
          admin: publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([campaignKp])
        .rpc()
      showToast('Campaign created! Redirecting…', 'ok')
      setTimeout(() => navigate('/my'), 1500)
    } catch (e: any) {
      showToast(e.message?.slice(0, 80) ?? 'Failed', 'err')
      setBusy(false)
    }
  }

  const solPresets = [1, 2, 5, 10]

  return (
    <div className="max-w-lg mx-auto px-4 py-14">
      {toast && <Toast {...toast} />}

      <div className="mb-10">
        <h1 className="font-display font-extrabold text-5xl leading-none tracking-tight mb-2">
          New <span className="text-accent">Campaign</span>
        </h1>
        <p className="font-mono text-xs text-muted uppercase tracking-widest">
          Set a goal · Share the link · Get funded
        </p>
      </div>

      {!publicKey ? (
        <div className="border border-border rounded p-8 text-center font-mono text-muted text-sm tracking-widest">
          Connect your wallet to create a campaign
        </div>
      ) : (
        <div className="border border-border rounded bg-surface p-6 space-y-6">

          {/* Goal input */}
          <div className="space-y-2">
            <label className="font-mono text-[10px] uppercase tracking-widest text-muted block">
              Fundraising Goal
            </label>
            <div className="relative">
              <input
                type="number"
                placeholder="0.0"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && create()}
                className="w-full bg-bg border border-border rounded px-4 py-3.5 pr-14
                  font-mono text-xl text-white placeholder-muted/40 outline-none
                  focus:border-accent/60 transition-colors"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-sm text-muted">
                SOL
              </span>
            </div>

            {/* Presets */}
            <div className="flex gap-2 pt-1">
              {solPresets.map((p) => (
                <button
                  key={p}
                  onClick={() => setGoal(String(p))}
                  className={`flex-1 font-mono text-xs py-1.5 rounded border transition-all
                    ${goal === String(p)
                      ? 'border-accent text-accent bg-accent/5'
                      : 'border-border text-muted hover:border-white/20 hover:text-white'
                    }`}
                >
                  {p} SOL
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          {goal && parseFloat(goal) > 0 && (
            <div className="border border-border rounded p-4 bg-bg space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted">Preview</div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-bold text-white">0.000</span>
                <span className="font-mono text-sm text-muted">/ {parseFloat(goal).toFixed(3)} SOL</span>
              </div>
              <div className="h-[2px] bg-border rounded-full" />
              <div className="font-mono text-[10px] text-muted">0.0% funded</div>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={create}
            disabled={busy || !goal}
            className="w-full py-3.5 rounded bg-accent text-black font-mono text-sm
              uppercase tracking-widest font-bold hover:bg-lime-300 transition-all
              disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {busy
              ? <><span className="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" /> Creating…</>
              : 'Launch Campaign'
            }
          </button>

          <p className="font-mono text-[10px] text-muted text-center">
            This will create an on-chain account and require a small SOL deposit for rent.
          </p>
        </div>
      )}
    </div>
  )
}