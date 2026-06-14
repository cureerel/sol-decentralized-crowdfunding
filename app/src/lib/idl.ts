export const IDL = {
  version: "0.1.0",
  name: "decentralized_crowdfunding",
  instructions: [
    {
      name: "createCampaign",
      accounts: [
        { name: "campaign",      isMut: true,  isSigner: true  },
        { name: "admin",         isMut: true,  isSigner: true  },
        { name: "systemProgram", isMut: false, isSigner: false },
      ],
      args: [{ name: "goal", type: "u64" }],
    },
    {
      name: "donate",
      accounts: [
        { name: "campaign",      isMut: true,  isSigner: false },
        { name: "user",          isMut: true,  isSigner: true  },
        { name: "systemProgram", isMut: false, isSigner: false },
      ],
      args: [{ name: "amount", type: "u64" }],
    },
    {
      name: "withdraw",
      accounts: [
        { name: "campaign", isMut: true, isSigner: false },
        { name: "admin",    isMut: true, isSigner: true  },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: "Campaign",
      type: {
        kind: "struct",
        fields: [
          { name: "admin",         type: "publicKey" },
          { name: "amountRaised",  type: "u64"       },
          { name: "goal",          type: "u64"        },
        ],
      },
    },
  ],
  errors: [
    { code: 6000, name: "ZeroAmount",        msg: "Donation amount must be greater than zero." },
    { code: 6001, name: "ArithmeticOverflow", msg: "Arithmetic overflow when adding donation."  },
    { code: 6002, name: "Unauthorized",       msg: "Only the campaign admin can withdraw funds." },
    { code: 6003, name: "GoalNotReached",     msg: "Campaign has not reached its goal yet."     },
  ],
} as const