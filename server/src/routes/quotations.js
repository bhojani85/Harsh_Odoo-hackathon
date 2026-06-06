import express from 'express';
import { prisma } from '../db.js';

const router = express.Router();

// Get quotations (filter by rfqId or vendorId)
router.get('/', async (req, res) => {
  const { rfqId, vendorId } = req.query;

  try {
    const where = {};
    if (rfqId) {
      where.rfqId = parseInt(rfqId, 10);
    }
    if (vendorId) {
      where.vendorId = parseInt(vendorId, 10);
    }

    const quotations = await prisma.quotation.findMany({
      where,
      orderBy: { grandTotal: 'asc' }, // Order lowest price first
      include: {
        vendor: true,
        items: {
          include: {
            rfqItem: true
          }
        }
      }
    });

    res.json(quotations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch quotations' });
  }
});

// Get single quotation details
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        vendor: true,
        rfq: true,
        items: {
          include: {
            rfqItem: true
          }
        }
      }
    });

    if (!quotation) return res.status(404).json({ error: 'Quotation not found' });
    res.json(quotation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch quotation details' });
  }
});

// Submit a quotation (Vendor action)
router.post('/', async (req, res) => {
  const {
    rfqId,
    vendorId,
    deliveryTimeline,
    notes,
    items,
    subtotal,
    taxPercentage,
    taxAmount,
    discountPercentage,
    discountAmount,
    grandTotal
  } = req.body;

  if (!rfqId || !vendorId || !deliveryTimeline || !items || items.length === 0) {
    return res.status(400).json({ error: 'Missing required quotation details' });
  }

  try {
    const rfqIdInt = parseInt(rfqId, 10);
    const vendorIdInt = parseInt(vendorId, 10);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Quotation
      const quotation = await tx.quotation.create({
        data: {
          rfqId: rfqIdInt,
          vendorId: vendorIdInt,
          deliveryTimeline,
          notes: notes || '',
          status: 'SUBMITTED',
          subtotal: parseFloat(subtotal),
          taxPercentage: taxPercentage ? parseFloat(taxPercentage) : 18.0,
          taxAmount: parseFloat(taxAmount),
          discountPercentage: discountPercentage ? parseFloat(discountPercentage) : 0.0,
          discountAmount: discountAmount ? parseFloat(discountAmount) : 0.0,
          grandTotal: parseFloat(grandTotal)
        }
      });

      // 2. Create Quotation line items
      await tx.quotationItem.createMany({
        data: items.map(item => ({
          quotationId: quotation.id,
          rfqItemId: parseInt(item.rfqItemId, 10),
          quantity: parseInt(item.quantity, 10),
          unitPrice: parseFloat(item.unitPrice),
          totalPrice: parseFloat(item.totalPrice)
        }))
      });

      // 3. Update Vendor Invitation Status
      await tx.rFQVendorInvitation.update({
        where: {
          rfqId_vendorId: {
            rfqId: rfqIdInt,
            vendorId: vendorIdInt
          }
        },
        data: {
          status: 'SUBMITTED',
          respondedAt: new Date()
        }
      });

      // 4. Retrieve vendor company name for the activity log details
      const vendor = await tx.vendorProfile.findUnique({
        where: { id: vendorIdInt },
        select: { companyName: true, userId: true }
      });

      // 5. Create Activity Log
      await tx.activityLog.create({
        data: {
          userId: vendor?.userId || null,
          actionType: 'QUOTATION_SUBMISSION',
          entityType: 'quotations',
          entityId: String(quotation.id),
          details: `Vendor "${vendor?.companyName || 'Unknown'}" submitted quotation of $${grandTotal} for RFQ #${rfqId}`
        }
      });

      // 6. Notify Procurement Officer who created this RFQ
      const rfq = await tx.rFQ.findUnique({
        where: { id: rfqIdInt },
        select: { createdById: true, title: true }
      });

      if (rfq) {
        await tx.notification.create({
          data: {
            userId: rfq.createdById,
            title: 'Quotation Received',
            message: `New quotation submitted by "${vendor?.companyName}" for RFQ: "${rfq.title}". Value: $${grandTotal}`,
            type: 'SUCCESS'
          }
        });
      }

      return quotation;
    });

    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit quotation' });
  }
});

export default router;
