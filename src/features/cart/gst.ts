/** GST on the food amount (items + packing), rounded to paise the same way as the server. */
export function gstOn(foodAmount: number, percent: number) {
  return Math.round(foodAmount * percent + 1e-6) / 100;
}
