import { useMemo } from 'react'
import { useConnection, useWallet } from '@solana/wallet-adapter-react'
import { PublicKey } from '@solana/web3.js'
import * as anchor from '@coral-xyz/anchor'
import { IDL } from '../lib/idl'

export const PROGRAM_ID = new PublicKey('2zCnZvA2Q84hQXXVmwGncChrEoHcKeb44yXfoQ6RHX5W')

export function useProgram() {
  const { connection } = useConnection()
  const wallet = useWallet()

  return useMemo(() => {
    if (!wallet.publicKey) return null
    const provider = new anchor.AnchorProvider(connection, wallet as any, {
      commitment: 'confirmed',
    })
    return new anchor.Program(IDL as any, PROGRAM_ID, provider)
  }, [connection, wallet])
}