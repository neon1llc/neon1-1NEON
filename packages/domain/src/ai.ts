// packages/domain/src/ai.ts - What an AI answer cost and the account's AI credit, as Trin's panel shows them (micro-dollars: a millionth of a dollar).


/** What one AI answer cost and what its account has left, in micro-dollars (a millionth of a dollar). Absent where AI credit is off */
export interface AiCost {
  micro: number;
  leftMicro: number;
}

/** The account's AI credit, as the panels show it */
export interface AiCredit {
  availableMicro: number;
  // This month's free allowance, and the credit that is paid for
  freeMicro: number;
  paidMicro: number;
  // Where to add credit, and when the free allowance comes back
  topUpUrl: string;
  resetsOn: string;
  // What a question to Neo usually costs, to show before asking; the charge is always the real tokens
  typicalMicro?: number;
}
