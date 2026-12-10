export const ESTIMATED_TAX_RATE = 0.08;

export function getOrderTotals(subtotal: number) {
  const estimatedTax = subtotal * ESTIMATED_TAX_RATE;
  return { subtotal, estimatedTax, orderTotal: subtotal + estimatedTax };
}
