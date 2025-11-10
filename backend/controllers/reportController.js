const Invoice = require('../models/Invoice');
const Client = require('../models/Client');

const getDashboardMetrics = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const [invoiceStats, totalClients, monthlyTotals] = await Promise.all([
      Invoice.aggregate([
        { $match: { user: req.user._id } },
        {
          $group: {
            _id: '$status',
            totalAmount: { $sum: '$total' },
            count: { $sum: 1 },
          },
        },
      ]),
      Client.countDocuments({ user: userId }),
      Invoice.aggregate([
        { $match: { user: req.user._id } },
        {
          $group: {
            _id: {
              year: { $year: '$issueDate' },
              month: { $month: '$issueDate' },
            },
            total: { $sum: '$total' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 6 },
      ]),
    ]);

    const totals = invoiceStats.reduce(
      (acc, curr) => {
        acc.byStatus[curr._id] = {
          amount: curr.totalAmount,
          count: curr.count,
        };
        acc.totalAmount += curr.totalAmount;
        acc.totalInvoices += curr.count;
        return acc;
      },
      { byStatus: {}, totalAmount: 0, totalInvoices: 0 }
    );

    res.json({
      totals,
      totalClients,
      recentMonths: monthlyTotals.map((entry) => ({
        year: entry._id.year,
        month: entry._id.month,
        total: entry.total,
        count: entry.count,
      })),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardMetrics,
};

