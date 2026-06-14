import { Buffer } from 'buffer'
globalThis.Buffer = Buffer

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react'
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui'
import { PhantomWalletAdapter } from '@solana/wallet-adapter-wallets'

import { Navbar } from './components/Navbar'
import { ExplorePage } from './pages/ExplorePage'
import { CreatePage } from './pages/CreatePage'
import { MyPage } from './pages/MyPage'
import './index.css'

const wallets = [new PhantomWalletAdapter()]
const ENDPOINT = 'http://127.0.0.1:8899'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConnectionProvider endpoint={ENDPOINT}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <BrowserRouter>
            <div className="min-h-screen bg-bg text-white">
              <Navbar />
              <Routes>
                <Route path="/"       element={<ExplorePage />} />
                <Route path="/create" element={<CreatePage />}  />
                <Route path="/my"     element={<MyPage />}      />
              </Routes>
            </div>
          </BrowserRouter>
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  </React.StrictMode>
)