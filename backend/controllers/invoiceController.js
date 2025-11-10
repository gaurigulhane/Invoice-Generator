const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const generateInvoiceNumber = require('../utils/generateInvoiceNumber');
const createInvoicePdf = require('../utils/createInvoicePdf');

const calculateInvoiceTotals = (items = [], taxRate = 0, discountAmount = 0) => {
  const normalizedItems = items.map((item) => {
    const quantity = Number(item.quantity) || 0;
    const unitPrice = Number(item.unitPrice) || 0;
    const amount = quantity * unitPrice;
    return {
      description: item.description,
      quantity,
      unitPrice,
      amount,
    };
  });

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.amount, 0);
  const normalizedTaxRate = Number(taxRate) || 0;
  const normalizedDiscount = Number(discountAmount) || 0;
  const taxAmount = Number(((subtotal * normalizedTaxRate) / 100).toFixed(2));
  const total = Number((subtotal + taxAmount - normalizedDiscount).toFixed(2));

  return {
    items: normalizedItems,
    subtotal,
    taxRate: normalizedTaxRate,
    taxAmount,
    total,
    discountAmount: normalizedDiscount,
  };
};

const createInvoice = async (req, res, next) => {
  try {
    const {
      clientId,
      invoiceNumber,
      issueDate,
      dueDate,
      status,
      items,
      taxRate = 0,
      discountAmount = 0,
      currency = 'INR',
      notes,
      terms,
    } = req.body;

    if (!clientId || !issueDate || !dueDate || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Client, dates, and at least one invoice item are required' });
    }

    const client = await Client.findOne({ _id: clientId, user: req.user.id });
    if (!client) {
      return res.status(404).json({ message: 'Client not found' });
    }

    const numberToUse = invoiceNumber || (await generateInvoiceNumber(Invoice));
    const {
      items: normalizedItems,
      subtotal,
      taxRate: normalizedTaxRate,
      taxAmount,
      total,
      discountAmount: normalizedDiscount,
    } = calculateInvoiceTotals(items, taxRate, discountAmount);

    const invoice = await Invoice.create({
      user: req.user.id,
      client: clientId,
      invoiceNumber: numberToUse,
      issueDate,
      dueDate,
      status,
      items: normalizedItems,
      subtotal,
      taxRate: normalizedTaxRate,
      taxAmount,
      discountAmount: normalizedDiscount,
      total,
      currency,
      notes,
      terms,
      sentAt: status === 'sent' ? new Date() : undefined,
      paidAt: status === 'paid' ? new Date() : undefined,
    });

    const populatedInvoice = await invoice.populate('client');

    res.status(201).json(populatedInvoice);
  } catch (error) {
    next(error);
  }
};

const getInvoices = async (req, res, next) => {
  try {
    const { status, clientId, search, from, to } = req.query;
    const query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    if (clientId) {
      query.client = clientId;
    }

    if (from || to) {
      query.issueDate = {};
      if (from) query.issueDate.$gte = new Date(from);
      if (to) query.issueDate.$lte = new Date(to);
    }

    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [{ invoiceNumber: regex }, { notes: regex }, { terms: regex }];
    }

    const invoices = await Invoice.find(query)
      .populate('client')
      .sort({ createdAt: -1 });

    res.json(invoices);
  } catch (error) {
    next(error);
  }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user.id }).populate('client');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    next(error);
  }
};

const updateInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user.id });
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    if (req.body.clientId && req.body.clientId !== invoice.client.toString()) {
      const client = await Client.findOne({ _id: req.body.clientId, user: req.user.id });
      if (!client) {
        return res.status(404).json({ message: 'Client not found' });
      }
      invoice.client = req.body.clientId;
    }

    if (req.body.items) {
      const {
        items,
        subtotal,
        taxRate: normalizedTaxRate,
        taxAmount,
        total,
        discountAmount: normalizedDiscount,
      } = calculateInvoiceTotals(
        req.body.items,
        req.body.taxRate ?? invoice.taxRate,
        req.body.discountAmount ?? invoice.discountAmount
      );
      invoice.items = items;
      invoice.subtotal = subtotal;
      invoice.taxRate = normalizedTaxRate;
      invoice.taxAmount = taxAmount;
      invoice.total = total;
      invoice.discountAmount = normalizedDiscount;
    }

    const fields = [
      'invoiceNumber',
      'issueDate',
      'dueDate',
      'status',
      'taxRate',
      'discountAmount',
      'currency',
      'notes',
      'terms',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        invoice[field] = req.body[field];
      }
    });

    if (invoice.status === 'paid' && !invoice.paidAt) {
      invoice.paidAt = new Date();
    }

    if (invoice.status === 'sent' && !invoice.sentAt) {
      invoice.sentAt = new Date();
    }

    const updated = await invoice.save();
    await updated.populate('client');

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user.id });
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    await invoice.deleteOne();
    res.json({ message: 'Invoice deleted' });
  } catch (error) {
    next(error);
  }
};

const downloadInvoicePdf = async (req, res, next) => {
  try {
    const invoice = await Invoice.findOne({ _id: req.params.id, user: req.user.id }).populate('client');
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const pdfDoc = createInvoicePdf(invoice, invoice.client, req.user);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);

    pdfDoc.pipe(res);
    pdfDoc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
  downloadInvoicePdf,
};

