function calculateBookingPrice(unitPrice, adults, children, taxRate) {
  const subtotal = Number((Number(unitPrice) * (adults + children)).toFixed(2));
  const total = Number((subtotal * (1 + taxRate / 100)).toFixed(2));
  return { subtotal, taxAmount: total - subtotal, total };
}

module.exports = { calculateBookingPrice };
