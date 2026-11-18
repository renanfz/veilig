// config/slots.ts
export const OPENING_HOUR = 8
export const CLOSING_HOUR = 17 // último slot começa às 17h

export const SLOTS = Array.from(
  { length: CLOSING_HOUR - OPENING_HOUR + 1 },
  (_, i) => OPENING_HOUR + i
) // [8, 9, ..., 17]

console.log(SLOTS)