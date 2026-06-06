import express from 'express';
import { prisma } from '../db.js';

const router = express.Router();

// Get all RFQs
router.get('/', async (req, res) => {
  const { status, vendorId } = req.query;

  try {
    const where = {};
    if (status) {
      where.status = status;
    }

    // Filter by invited vendor
    if (vendorId) {
      const vId = parseInt(vendorId, 10);
      if (!isNaN(vId)) {
        where.invitations = {
          some: { vendorId: vId }
        };
      }
    }

    const rfqs = await prisma.rFQ.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: { select: { firstName: true, lastName: true } },
        items: true,
        invitations: {
          include: {
            vendor: { select: { companyName: true } }
          }
        }
      }
    });

    res.json(rfqs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch RFQs' });
  }
});

// Get single RFQ details
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const rfq = await prisma.rFQ.findUnique({
      where: { id },
      include: {
        createdBy: { select: { firstName: true, lastName: true } },
        items: true,
        invitations: {
          include: {
            vendor: true
          }
        },
        quotations: {
          include: {
            vendor: true,
            items: true
          }
        },
        approvals: {
          include: {
            manager: { select: { firstName: true, lastName: true } }
          }
        }
      }
    });

    if (!rfq) return res.status(404).json({ error: 'RFQ not found' });
    res.json(rfq);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch RFQ' });
  }
});

// Create RFQ (with items and vendor assignments)
router.post('/', async (req, res) => {
  const { title, description, category, submissionDeadline, expectedDelivery, termsConditions, items, targetVendors, createdById } = req.body;

  if (!title || !category || !submissionDeadline || !expectedDelivery || !createdById) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Perform creation inside transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create RFQ
      const rfq = await tx.rFQ.create({
        data: {
          title,
          description: description || '',
          category,
          submissionDeadline: new Date(submissionDeadline),
          expectedDelivery: new Date(expectedDelivery),
          termsConditions: termsConditions || '',
          createdById: parseInt(createdById, 10),
          status: 'PUBLISHED' // Set to published automatically when vendors are assigned
        }
      });

      // 2. Create items if provided
      if (items && Array.isArray(items) && items.length > 0) {
        await tx.rFQItem.createMany({
          data: items.map(item => ({
            rfqId: rfq.id,
            itemName: item.itemName,
            quantity: parseInt(item.quantity, 10),
            unit: item.unit || 'Pcs',
            targetPrice: item.targetPrice ? parseFloat(item.targetPrice) : null
          }))
        });
      }

      // 3. Invite target vendors if provided
      if (targetVendors && Array.isArray(targetVendors) && targetVendors.length > 0) {
        await tx.rFQVendorInvitation.createMany({
          data: targetVendors.map(vendorId => ({
            rfqId: rfq.id,
            vendorId: parseInt(vendorId, 10),
            status: 'INVITED'
          }))
        });

        // Generate notifications for invited vendors
        for (const vendorId of targetVendors) {
          const profile = await tx.vendorProfile.findUnique({
            where: { id: parseInt(vendorId, 10) },
            select: { userId: true }
          });

          if (profile && profile.userId) {
            await tx.notification.create({
              data: {
                userId: profile.userId,
                title: 'New RFQ Invitation',
                message: `You have been invited to quote for RFQ: "${title}". Deadline: ${new Date(submissionDeadline).toLocaleDateString()}`,
                type: 'INFO'
              }
            });
          }
        }
      }

      // 4. Log audit log
      await tx.activityLog.create({
        data: {
          userId: parseInt(createdById, 10),
          actionType: 'RFQ_CREATION',
          entityType: 'rfqs',
          entityId: String(rfq.id),
          details: `Procurement Officer created RFQ: "${title}"`
        }
      });

      return rfq;
    });

    res.status(201).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create RFQ' });
  }
});

// Update RFQ status
router.patch('/:id/status', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;

  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const rfq = await prisma.rFQ.update({
      where: { id },
      data: { status }
    });
    res.json(rfq);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update RFQ status' });
  }
});

export default router;
