export function calculateReputation(averageRating, onTimeRate, completedOrders) {
  if (!completedOrders) return null;
  const ratingPoints = (averageRating / 5) * 60;
  const deliveryPoints = onTimeRate * 40;
  return Math.round((ratingPoints + deliveryPoints) * 10) / 10;
}
