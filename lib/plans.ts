export const plans = {
  free: {name:"Free", cents:0, seats:1, daily:5, copy:"Use free templates and try AI without signing in."},
  plus: {name:"Plus", cents:499, seats:1, daily:15, copy:"One verified account. Try more drafts before you choose what to send."},
  couple: {name:"Couple", cents:799, seats:2, daily:30, copy:"Two verified accounts share one daily allowance. Each partner signs in separately."},
} as const;
export type Tier = keyof typeof plans;
export type Paid = Exclude<Tier,"free">;
export function price(tier:Tier){return "$"+(plans[tier].cents/100).toFixed(2)}
