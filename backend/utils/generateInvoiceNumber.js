const formatSequence = (sequence) => sequence.toString().padStart(4, '0');

const generateInvoiceNumber = async (InvoiceModel) => {
  const today = new Date();
  const datePart = today.toISOString().slice(0, 10).replace(/-/g, '');

  const startOfDay = new Date(today.setHours(0, 0, 0, 0));
  const endOfDay = new Date(today.setHours(23, 59, 59, 999));

  const invoicesToday = await InvoiceModel.countDocuments({
    createdAt: { $gte: startOfDay, $lte: endOfDay },
  });

  const sequence = invoicesToday + 1;

  return `INV-${datePart}-${formatSequence(sequence)}`;
};

module.exports = generateInvoiceNumber;

