import { useState, useEffect, useCallback } from 'react'
import { PublicKey } from '@solana/web3.js'
import * as anchor from '@coral-xyz/anchor'
import { useProgram } from './useProgram'

export type Campaign = {
  publicKey: PublicKey
  admin: PublicKey
  amountRaised: number
  goal: number
}

export function useCampaigns() {
  const program = useProgram()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(false)

  const fetch = useCallback(async () => {
    if (!program) return
    setLoading(true)
    try {
      const all = await program.account.campaign.all()
      setCampaigns(
        all.map((c) => ({
          publicKey: c.publicKey,
          admin: c.account.admin as PublicKey,
          amountRaised: (c.account.amountRaised as anchor.BN).toNumber(),
          goal: (c.account.goal as anchor.BN).toNumber(),
        }))
      )
    } catch (e) {
      console.error('fetch campaigns:', e)
    }
    setLoading(false)
  }, [program])

  useEffect(() => { fetch() }, [fetch])

  return { campaigns, loading, refetch: fetch }
}