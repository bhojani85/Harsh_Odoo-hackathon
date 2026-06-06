import express from 'express';
import { prisma } from '../db.js';

const router = express.Router();

// Get list of approvals
router.get('/', async (req, res) => {
  try {
    const approvals = await prisma.approvalWorkflow.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        rfq: {
          select: { title: true, category: true }
        },
        selectedQuotation: {
          include: {
            vendor: { select: { companyName: true } }
          }
        },
        manager: {
          select: { firstName: true, lastName: true }
        }
      }
    });

    res.json(approvals);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch approval list' });
  }
});

// Process an approval decision (Approve/Reject)
router.post('/', async (req, res) => {
  const { rfqId, selectedQuotationId, managerId, remarks, status } = req.body;

  if (!rfqId || !selectedQuotationId || !managerId || !status) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }

  if (!['APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Must be APPROVED or REJECTED' });
  }

  try {
    const rfqIdInt = parseInt(rfqId, 10);
    const quotationIdInt = parseInt(selectedQuotationId, 10);
    const managerIdInt = parseInt(managerId, 10);

    const result = await prisma.$transaction(async (tx) => {
      // 1. Create or Update Approval Workflow Record
      const approval = await tx.approvalWorkflow.create({
        data: {
          rfqId: rfqIdInt,
          selectedQuotationId: quotationIdInt,
          managerId: managerIdInt,
          remarks: remarks || '',
          status,
          decidedAt: new Date()
        }
      });

      // 2. Update RFQ Status
      const rfqStatus = status === 'APPROVED' ? 'APPROVED' : 'CANCELLED';
      const rfq = await tx.rFQ.update({
        where: { id: rfqIdInt },
        data: { status: rfqStatus }
      });

      // 3. Update Quotation Status
      if (status === 'APPROVED') {
        // Accept selected quotation
        const acceptedQuotation = await tx.quotation.update({
          where: { id: quotationIdInt },
          data: { status: 'ACCEPTED' }
        });

        // Reject other quotations for this RFQ
        await tx.quotation.updateMany({
          where: {
            rfqId: rfqIdInt,
            id: { not: quotationIdInt }
          },
          data: { status: 'REJECTED' }
        });

        // 4. Generate Purchase Order
        const nextPoNum = `PO-2026-${Math.floor(Math.random() * 900) + 100}`;
        const po = await tx.purchaseOrder.create({
          data: {
            poNumber: nextPoNum,
            rfqId: rfqIdInt,
            quotationId: quotationIdInt,
            vendorId: acceptedQuotation.vendorId,
            approvedById: managerIdInt,
            status: 'SENT',
            subtotal: acceptedQuotation.subtotal,
            taxAmount: acceptedQuotation.taxAmount,
            grandTotal: acceptedQuotation.grandTotal
          }
        });

        // 5. Generate Invoice
        const nextInvNum = `INV-2026-${Math.floor(Math.random() * 900) + 100}`;
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30); // 30-day payment term

        const invoice = await tx.invoice.create({
          data: {
            invoiceNumber: nextInvNum,
            poId: po.id,
            status: 'PENDING_PAYMENT',
            dueDate,
            subtotal: acceptedQuotation.subtotal,
            taxAmount: acceptedQuotation.taxAmount,
            grandTotal: acceptedQuotation.grandTotal
          }
        });

        // 6. Log PO and Invoice Generations
        await tx.activityLog.create({
          data: {
            userId: managerIdInt,
            actionType: 'PO_GENERATION',
            entityType: 'purchase_orders',
            entityId: String(po.id),
            details: `Purchase Order ${nextPoNum} generated automatically following approval of RFQ #${rfqIdInt}`
          }
        });

        await tx.activityLog.create({
          data: {
            userId: managerIdInt,
            actionType: 'INVOICE_GENERATION',
            entityType: 'invoices',
            entityId: String(invoice.id),
            details: `Invoice ${nextInvNum} generated for Purchase Order ${nextPoNum}`
          }
        });

        // Notify winning Vendor
        const vendor = await tx.vendorProfile.findUnique({
          where: { id: acceptedQuotation.vendorId },
          select: { userId: true, companyName: true }
        });

        if (vendor && vendor.userId) {
          await tx.notification.create({
            data: {
              userId: vendor.userId,
              title: 'Quotation Accepted!',
              message: `Congratulations! Your quotation for RFQ: "${rfq.title}" has been accepted. Purchase Order ${nextPoNum} has been issued.`,
              type: 'SUCCESS'
            }
          });
        }
      } else {
        // If rejected, set the selected quotation to REJECTED
        await tx.quotation.update({
          where: { id: quotationIdInt },
          data: { status: 'REJECTED' }
        });
      }

      // Log Approval Decision
      const manager = await tx.user.findUnique({
        where: { id: managerIdInt },
        select: { firstName: true, lastName: true }
      });

      await tx.activityLog.create({
        data: {
          userId: managerIdInt,
          actionType: 'APPROVAL_DECISION',
          entityType: 'rfqs',
          entityId: String(rfqIdInt),
          details: `Manager ${manager?.firstName} approved RFQ: "${rfq.title}" with decision status: ${status}`
        }
      });

      // Notify Procurement Officer
      await tx.notification.create({
        data: {
          userId: rfq.createdById,
          title: `RFQ Review Decision`,
          message: `Manager ${manager?.firstName} has ${status === 'APPROVED' ? 'approved' : 'rejected'} RFQ: "${rfq.title}".`,
          type: status === 'APPROVED' ? 'SUCCESS' : 'DANGER'
        }
      });

      return approval;
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process approval workflow' });
  }
});

export default router;
