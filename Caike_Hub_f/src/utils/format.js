export function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function statusStep(status) {
  const map = { placed: 1, baking: 2, delivered: 3 };
  return map[status] || 1;
}
