const PDFDocument = require('pdfkit');

const createInvoicePdf = (invoice, client, userProfile) => {
  const doc = new PDFDocument({ margin: 50 });

  doc.fontSize(20).text(userProfile.companyName || userProfile.name, { align: 'right' });
  doc.fontSize(10).text(userProfile.email, { align: 'right' });
  if (userProfile.phone) doc.text(userProfile.phone, { align: 'right' });
  if (userProfile.address) doc.text(userProfile.address, { align: 'right' });

  doc.moveDown();

  doc
    .fontSize(26)
    .fillColor('#1f2937')
    .text('INVOICE', 50, 100, { align: 'left' })
    .moveDown();

  doc.fontSize(12).fillColor('#000000');
  doc.text(`Invoice Number: ${invoice.invoiceNumber}`);
  doc.text(`Issue Date: ${new Date(invoice.issueDate).toLocaleDateString()}`);
  doc.text(`Due Date: ${new Date(invoice.dueDate).toLocaleDateString()}`);
  doc.moveDown();

  doc.fontSize(14).text('Bill To:', { underline: true });
  doc.fontSize(12);
  doc.text(client.name);
  if (client.companyName) doc.text(client.companyName);
  if (client.email) doc.text(client.email);
  if (client.phone) doc.text(client.phone);
  if (client.address) doc.text(client.address);
  doc.moveDown();

  const tableTop = doc.y + 10;
  const itemColumn = 50;
  const quantityColumn = 260;
  const priceColumn = 330;
  const totalColumn = 430;

  doc.fontSize(12).text('Description', itemColumn, tableTop);
  doc.text('Qty', quantityColumn, tableTop);
  doc.text('Unit Price', priceColumn, tableTop);
  doc.text('Amount', totalColumn, tableTop);

  doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

  let position = tableTop + 25;
  invoice.items.forEach((item) => {
    doc.text(item.description, itemColumn, position);
    doc.text(item.quantity.toString(), quantityColumn, position);
    doc.text(item.unitPrice.toFixed(2), priceColumn, position);
    doc.text(item.amount.toFixed(2), totalColumn, position);
    position += 20;
  });

  doc.moveDown();
  position += 20;

  doc.text(`Subtotal: ${invoice.subtotal.toFixed(2)}`, { align: 'right' });
  if (invoice.taxAmount) {
    doc.text(`Tax (${invoice.taxRate}%): ${invoice.taxAmount.toFixed(2)}`, { align: 'right' });
  }
  if (invoice.discountAmount) {
    doc.text(`Discount: ${invoice.discountAmount.toFixed(2)}`, { align: 'right' });
  }
  doc.fontSize(14).text(`Total: ${invoice.total.toFixed(2)} ${invoice.currency}`, { align: 'right' });

  if (invoice.notes) {
    doc.moveDown();
    doc.fontSize(12).text('Notes:', { underline: true });
    doc.fontSize(10).text(invoice.notes);
  }

  if (invoice.terms) {
    doc.moveDown();
    doc.fontSize(12).text('Terms:', { underline: true });
    doc.fontSize(10).text(invoice.terms);
  }

  return doc;
};

module.exports = createInvoicePdf;

