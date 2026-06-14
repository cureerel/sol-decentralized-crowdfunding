import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { DecentralizedCrowdfunding } from "../target/types/decentralized_crowdfunding";
import { Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { assert } from "chai";

describe("decentralized-crowdfunding", () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace
    .DecentralizedCrowdfunding as Program<DecentralizedCrowdfunding>;

  const campaign = Keypair.generate();
  const goal = new anchor.BN(2 * LAMPORTS_PER_SOL);

  it("creates a campaign", async () => {
    await program.methods
      .createCampaign(goal)
      .accounts({
        campaign: campaign.publicKey,
        admin: provider.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .signers([campaign])
      .rpc();

    const account = await program.account.campaign.fetch(campaign.publicKey);
    assert.ok(account.admin.equals(provider.wallet.publicKey));
    assert.equal(account.amountRaised.toNumber(), 0);
    assert.equal(account.goal.toNumber(), goal.toNumber());
  });

  it("donates to a campaign", async () => {
    const amount = new anchor.BN(0.5 * LAMPORTS_PER_SOL);

    await program.methods
      .donate(amount)
      .accounts({
        campaign: campaign.publicKey,
        user: provider.wallet.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const account = await program.account.campaign.fetch(campaign.publicKey);
    assert.equal(account.amountRaised.toNumber(), amount.toNumber());
  });

  it("rejects a zero donation", async () => {
    try {
      await program.methods
        .donate(new anchor.BN(0))
        .accounts({
          campaign: campaign.publicKey,
          user: provider.wallet.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        })
        .rpc();
      assert.fail("should have thrown");
    } catch (err: any) {
      assert.include(err.message, "ZeroAmount");
    }
  });

  it("rejects withdraw before goal is reached", async () => {
    try {
      await program.methods
        .withdraw()
        .accounts({
          campaign: campaign.publicKey,
          admin: provider.wallet.publicKey,
        })
        .rpc();
      assert.fail("should have thrown");
    } catch (err: any) {
      assert.include(err.message, "GoalNotReached");
    }
  });
});