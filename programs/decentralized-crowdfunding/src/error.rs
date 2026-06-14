use anchor_lang::prelude::*;

#[error_code]
pub enum CrowdfundingError {
    #[msg("Donation amount must be greater than zero.")]
    ZeroAmount,
    #[msg("Arithmetic overflow when adding donation.")]
    ArithmeticOverflow,
    #[msg("Only the campaign admin can withdraw funds.")]
    Unauthorized,
    #[msg("Campaign has not reached its goal yet.")]
    GoalNotReached,
}