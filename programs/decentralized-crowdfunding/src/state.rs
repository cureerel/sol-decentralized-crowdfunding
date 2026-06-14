use anchor_lang::prelude::*;

#[account]
pub struct Campaign {
    pub admin: Pubkey,
    pub amount_raised: u64,
    pub goal: u64,
}

impl Campaign {
    pub const LEN: usize = 8 + 32 + 8 + 8;
}