import { useMemo, useState, useEffect, useCallback } from "react";
import {
  ConnectionProvider,
  WalletProvider,
  useWallet,
  useConnection,
} from "@solana/wallet-adapter-react";
import {
  WalletModalProvider,
  WalletMultiButton,
} from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-wallets";
import {  PublicKey, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import * as anchor from "@coral-xyz/anchor";
import idl from "./idl.json";
import "@solana/wallet-adapter-react-ui/styles.css";
import "./App.css";

const PROGRAM_ID = new PublicKey("2zCnZvA2Q84hQXXVmwGncChrEoHcKeb44yXfoQ6RHX5W");
const NETWORK = "http://127.0.0.1:8899";

type Campaign = {
  publicKey: PublicKey;
  admin: PublicKey;
  amountRaised: number;
  goal: number;
};

function CrowdfundingApp() {
  const { connection } = useConnection();
  const wallet = useWallet();

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [goalInput, setGoalInput] = useState("");
  const [donateAmounts, setDonateAmounts] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<{ msg: string; type: "ok" | "err" } | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "mine">("all");

  const program = useMemo(() => {
    if (!wallet.publicKey) return null;
    const provider = new anchor.AnchorProvider(connection, wallet as any, {
      commitment: "confirmed",
    });
    return new anchor.Program(idl as any, PROGRAM_ID, provider);
  }, [connection, wallet]);

  const showToast = (msg: string, type: "ok" | "err") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchCampaigns = useCallback(async () => {
    if (!program) return;
    try {
      const all = await program.account.campaign.all();
      setCampaigns(
        all.map((c) => ({
          publicKey: c.publicKey,
          admin: c.account.admin,
          amountRaised: (c.account.amountRaised as anchor.BN).toNumber(),
          goal: (c.account.goal as anchor.BN).toNumber(),
        }))
      );
    } catch (e) {
      console.error(e);
    }
  }, [program]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const createCampaign = async () => {
    if (!program || !wallet.publicKey) return;
    const goal = parseFloat(goalInput);
    if (!goal || goal <= 0) return showToast("Enter a valid goal amount", "err");
    setLoading(true);
    try {
      const campaignKp = Keypair.generate();
      await program.methods
        .createCampaign(new anchor.BN(goal * LAMPORTS_PER_SOL))
        .accounts({
          campaign: campaignKp.publicKey,
          admin: wallet.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .signers([campaignKp])
        .rpc();
      setGoalInput("");
      showToast("Campaign created!", "ok");
      await fetchCampaigns();
    } catch (e: any) {
      showToast(e.message ?? "Failed", "err");
    }
    setLoading(false);
  };

  const donate = async (campaignKey: PublicKey) => {
    if (!program || !wallet.publicKey) return;
    const amt = parseFloat(donateAmounts[campaignKey.toString()] ?? "");
    if (!amt || amt <= 0) return showToast("Enter a valid amount", "err");
    setLoading(true);
    try {
      await program.methods
        .donate(new anchor.BN(amt * LAMPORTS_PER_SOL))
        .accounts({
          campaign: campaignKey,
          user: wallet.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();
      setDonateAmounts((p) => ({ ...p, [campaignKey.toString()]: "" }));
      showToast(`Donated ${amt} SOL!`, "ok");
      await fetchCampaigns();
    } catch (e: any) {
      showToast(e.message ?? "Failed", "err");
    }
    setLoading(false);
  };

  const withdraw = async (campaignKey: PublicKey) => {
    if (!program || !wallet.publicKey) return;
    setLoading(true);
    try {
      await program.methods
        .withdraw()
        .accounts({ campaign: campaignKey, admin: wallet.publicKey })
        .rpc();
      showToast("Withdrawn successfully!", "ok");
      await fetchCampaigns();
    } catch (e: any) {
      showToast(e.message ?? "Failed", "err");
    }
    setLoading(false);
  };

  const displayed = activeTab === "mine"
    ? campaigns.filter((c) => wallet.publicKey && c.admin.equals(wallet.publicKey))
    : campaigns;

  return (
    <div className="app">
      {toast && <div className={`toast toast--${toast.type}`}>{toast.msg}</div>}

      <header className="header">
        <div className="header__left">
          <span className="logo">⬡ FUND</span>
          <span className="tagline">on-chain crowdfunding</span>
        </div>
        <WalletMultiButton />
      </header>

      <main className="main">
        {/* Hero */}
        <section className="hero">
          <div className="hero__grid-bg" />
          <h1 className="hero__title">
            <span>Fund</span>
            <span className="hero__title--accent">anything.</span>
          </h1>
          <p className="hero__sub">No banks. No middlemen. Just Solana.</p>
        </section>

        {wallet.publicKey ? (
          <>
            {/* Create Campaign */}
            <section className="panel create-panel">
              <h2 className="panel__title">New Campaign</h2>
              <div className="create-row">
                <div className="input-wrap">
                  <input
                    className="input"
                    type="number"
                    placeholder="Goal in SOL (e.g. 5)"
                    value={goalInput}
                    onChange={(e) => setGoalInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && createCampaign()}
                  />
                  <span className="input-unit">SOL</span>
                </div>
                <button className="btn btn--primary" onClick={createCampaign} disabled={loading}>
                  {loading ? <span className="spinner" /> : "Launch"}
                </button>
              </div>
            </section>

            {/* Campaign List */}
            <section className="panel campaigns-panel">
              <div className="panel__header">
                <h2 className="panel__title">Campaigns</h2>
                <div className="tabs">
                  <button className={`tab ${activeTab === "all" ? "tab--active" : ""}`} onClick={() => setActiveTab("all")}>All</button>
                  <button className={`tab ${activeTab === "mine" ? "tab--active" : ""}`} onClick={() => setActiveTab("mine")}>Mine</button>
                </div>
              </div>

              {displayed.length === 0 ? (
                <div className="empty">No campaigns yet. Create the first one.</div>
              ) : (
                <div className="campaign-grid">
                  {displayed.map((c) => {
                    const pct = Math.min((c.amountRaised / c.goal) * 100, 100);
                    const isAdmin = wallet.publicKey && c.admin.equals(wallet.publicKey);
                    const goalReached = c.amountRaised >= c.goal;
                    const key = c.publicKey.toString();

                    return (
                      <div key={key} className={`card ${goalReached ? "card--complete" : ""}`}>
                        <div className="card__top">
                          <span className="card__addr">{key.slice(0, 6)}…{key.slice(-4)}</span>
                          {isAdmin && <span className="badge">admin</span>}
                          {goalReached && <span className="badge badge--green">funded ✓</span>}
                        </div>

                        <div className="card__amounts">
                          <span className="card__raised">{(c.amountRaised / LAMPORTS_PER_SOL).toFixed(3)}</span>
                          <span className="card__sep">/</span>
                          <span className="card__goal">{(c.goal / LAMPORTS_PER_SOL).toFixed(3)} SOL</span>
                        </div>

                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="pct-label">{pct.toFixed(1)}%</span>

                        {!goalReached && (
                          <div className="card__donate">
                            <div className="input-wrap input-wrap--sm">
                              <input
                                className="input input--sm"
                                type="number"
                                placeholder="SOL"
                                value={donateAmounts[key] ?? ""}
                                onChange={(e) =>
                                  setDonateAmounts((p) => ({ ...p, [key]: e.target.value }))
                                }
                                onKeyDown={(e) => e.key === "Enter" && donate(c.publicKey)}
                              />
                              <span className="input-unit">SOL</span>
                            </div>
                            <button
                              className="btn btn--donate"
                              onClick={() => donate(c.publicKey)}
                              disabled={loading}
                            >
                              Donate
                            </button>
                          </div>
                        )}

                        {isAdmin && goalReached && (
                          <button
                            className="btn btn--withdraw"
                            onClick={() => withdraw(c.publicKey)}
                            disabled={loading}
                          >
                            Withdraw Funds
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        ) : (
          <div className="connect-prompt">
            <div className="connect-prompt__icon">⬡</div>
            <p>Connect your wallet to get started</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const wallets = useMemo(() => [new PhantomWalletAdapter()], []);
  return (
    <ConnectionProvider endpoint={NETWORK}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <CrowdfundingApp />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}