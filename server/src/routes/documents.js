import express from 'express';
import { prisma } from '../db.js';

const router = express.Router();

// Get all Purchase Orders (with filtering)
router.get('/purchase-orders', async (req, res) => {
  const { vendorId } = req.query;

  try {
    const where = {};
    if (vendorId) {
      where.vendorId = parseInt(vendorId, 10);
    }

    const pos = await prisma.purchaseOrder.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        vendor: true,
        rfq: { select: { title: true } },
        approvedBy: { select: { firstName: true, lastName: true } }
      }
    });

    res.json(pos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch purchase orders' });
  }
});

// Get single Purchase Order detail
router.get('/purchase-orders/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const po = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        vendor: true,
        approvedBy: { select: { firstName: true, lastName: true, email: true } },
        rfq: {
          include: {
            items: true
          }
        },
        invoices: true
      }
    });

    if (!po) return res.status(404).json({ error: 'Purchase Order not found' });
    res.json(po);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch Purchase Order details' });
  }
});

// Get all Invoices
router.get('/invoices', async (req, res) => {
  const { vendorId } = req.query;

  try {
    const where = {};
    if (vendorId) {
      where.po = {
        vendorId: parseInt(vendorId, 10)
      };
    }

    const invoices = await prisma.invoice.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        po: {
          include: {
            vendor: true,
            rfq: { select: { title: true } }
          }
        }
      }
    });

    res.json(invoices);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Get single Invoice details
router.get('/invoices/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        po: {
          include: {
            vendor: true,
            approvedBy: true,
            rfq: {
              include: {
                items: true
              }
            }
          }
        }
      }
    });

    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch invoice details' });
  }
});

// Mock Send Invoice via Email
router.post('/invoices/:id/send-email', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { recipientEmail } = req.body;

  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
  if (!recipientEmail) return res.status(400).json({ error: 'Recipient email is required' });

  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        po: {
          include: {
            vendor: true
          }
        }
      }
    });

    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });

    // In a real environment, we would trigger SMTP mail transporter here.
    // For this ERP prototype, we write an activity log and notification.
    await prisma.activityLog.create({
      data: {
        actionType: 'DOCUMENT_EMAIL_DISPATCH',
        entityType: 'invoices',
        entityId: String(invoice.id),
        details: `Invoice ${invoice.invoiceNumber} emailed successfully to: ${recipientEmail}`
      }
    });

    // Notify the vendor user
    if (invoice.po.vendor.userId) {
      await prisma.notification.create({
        data: {
          userId: invoice.po.vendor.userId,
          title: `Invoice Dispatched`,
          message: `Invoice ${invoice.invoiceNumber} ($${invoice.grandTotal}) has been sent to ${recipientEmail} for payment processing.`,
          type: 'INFO'
        }
      });
    }

    res.json({ message: `Invoice successfully dispatched via email to ${recipientEmail}`, status: 'success' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to dispatch invoice email' });
  }
});

// Update Invoice status (Paid, etc.)
router.patch('/invoices/:id/status', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;

  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
  if (!['PENDING_PAYMENT', 'PAID', 'OVERDUE', 'CANCELLED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const invoice = await prisma.invoice.update({
      where: { id },
      data: { status }
    });

    await prisma.activityLog.create({
      data: {
        actionType: 'INVOICE_STATUS_UPDATE',
        entityType: 'invoices',
        entityId: String(invoice.id),
        details: `Invoice ${invoice.invoiceNumber} payment status updated to: ${status}`
      }
    });

    res.json(invoice);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update invoice status' });
  }
});

export default router;
