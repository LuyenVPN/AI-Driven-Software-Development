// The only place that holds prices. Used by both server.js and App.jsx.
const PRICE_PER_KG = {wash: 15000, wash_dry: 20000, wash_iron: 30000};
const DISCOUNT_MIN_WEIGHT = 5;
const DISCOUNT_RATE = 0.1;
const EXPRESS_RATE = 0.3;

export function calculateTotal(service, weight, express = false) {
  let total = PRICE_PER_KG[service] * weight;
  if (weight >= DISCOUNT_MIN_WEIGHT) total -= total * DISCOUNT_RATE;
  // The express surcharge applies to the price after the discount.
  if (express) total += total * EXPRESS_RATE;
  return Math.round(total);
}
