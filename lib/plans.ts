export const plans = {
  free: {name:"Free", cents:0, seats:1, daily:5, copy:"Try the tools on your own. No sign-in needed."},
  plus: {name:"Plus", cents:499, seats:1, daily:15, copy:"More room to try different ways to say it."},
  couple: {name:"Couple", cents:799, seats:2, daily:30, copy:"One membership for two. Each person keeps a separate account."},
} as const;
export type Tier = keyof typeof plans;
export type Paid = Exclude<Tier,"free">;
export function price(tier:Tier){return "$"+(plans[tier].cents/100).toFixed(2)}
