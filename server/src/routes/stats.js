import express from 'express';
import { prisma } from '../db.js';

const router = express.Router();

// Get dashboard summary statistics
router.get('/stats', async (req, res) => {
  const { vendorId } = req.query;

  try {
    const wherePO = {};
    const whereRFQ = {};
    const whereInvoice = {};
    const whereApproval = { status: 'PENDING' };

    if (vendorId) {
      const vId = parseInt(vendorId, 10);
      if (!isNaN(vId)) {
        wherePO.vendorId = vId;
        whereRFQ.invitations = { some: { vendorId: vId } };
        whereInvoice.po = { vendorId: vId };
        // Approvals are internal (procurement manager tasks), so vendors don't see them
        whereApproval.id = -1; // return zero pending approvals for vendors
      }
    }

    // 1. Core KPIs
    const totalRfqs = await prisma.rFQ.count({ where: whereRFQ });
    const pendingApprovals = await prisma.approvalWorkflow.count({ where: whereApproval });
    
    // Monthly Spend (Purchase Orders)
    const pos = await prisma.purchaseOrder.findMany({ where: wherePO });
    const monthlySpend = pos.reduce((sum, po) => sum + po.grandTotal, 0);

    const pendingInvoices = await prisma.invoice.count({
      where: {
        ...whereInvoice,
        status: 'PENDING_PAYMENT'
      }
    });

    // 2. Recent Purchase Orders
    const recentPOs = await prisma.purchaseOrder.findMany({
      where: wherePO,
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        vendor: { select: { companyName: true } },
        rfq: { select: { title: true } }
      }
    });

    // 3. Spending by Category
    const allApprovedPOs = await prisma.purchaseOrder.findMany({
      include: { rfq: { select: { category: true } } }
    });

    const categoryMap = {};
    allApprovedPOs.forEach(po => {
      const cat = po.rfq?.category || 'General';
      categoryMap[cat] = (categoryMap[cat] || 0) + po.grandTotal;
    });

    const spendByCategory = Object.keys(categoryMap).map(key => ({
      category: key,
      amount: categoryMap[key]
    }));

    // 4. Vendor Performance Ratings
    const vendors = await prisma.vendorProfile.findMany({
      take: 5,
      orderBy: { rating: 'desc' },
      select: {
        companyName: true,
        category: true,
        rating: true,
        status: true
      }
    });

    // 5. Monthly spend trends
    // Group approved POs by month
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = {};
    
    allApprovedPOs.forEach(po => {
      const date = new Date(po.createdAt);
      const label = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      monthlyMap[label] = (monthlyMap[label] || 0) + po.grandTotal;
    });

    const monthlyTrends = Object.keys(monthlyMap).map(key => ({
      month: key,
      amount: monthlyMap[key]
    }));

    res.json({
      kpis: {
        totalRfqs,
        pendingApprovals,
        monthlySpend,
        pendingInvoices
      },
      recentPOs,
      spendByCategory,
      vendorPerformance: vendors,
      monthlyTrends
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to aggregate dashboard statistics' });
  }
});

export default router;
