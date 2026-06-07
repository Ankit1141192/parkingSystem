const calculateBill = (entry, exit) => {
  const diffMs = new Date(exit) - new Date(entry);
  const minutes = Math.ceil(diffMs / (1000 * 60));
  return minutes * 10; // ₹10 per minute
};

module.exports = calculateBill;