import { prisma } from './db.js';

async function verify() {
  console.log('--- Database Verification Summary ---');
  
  const userCount = await prisma.user.count();
  console.log(`Users count: ${userCount}`);

  const vendorCount = await prisma.vendorProfile.count();
  console.log(`Vendors count: ${vendorCount}`);

  const rfqCount = await prisma.rFQ.count();
  console.log(`RFQs count: ${rfqCount}`);

  const quotationCount = await prisma.quotation.count();
  console.log(`Quotations count: ${quotationCount}`);

  const poCount = await prisma.purchaseOrder.count();
  console.log(`Purchase Orders count: ${poCount}`);

  const invoiceCount = await prisma.invoice.count();
  console.log(`Invoices count: ${invoiceCount}`);

  const activityLogCount = await prisma.activityLog.count();
  console.log(`Activity Logs count: ${activityLogCount}`);

  console.log('\n--- Relationship Verification: PO & Invoice Join ---');
  const pos = await prisma.purchaseOrder.findMany({
    include: {
      vendor: true,
      invoices: true,
      rfq: {
        include: {
          items: true
        }
      }
    }
  });

  for (const po of pos) {
    console.log(`PO Number: ${po.poNumber}`);
    console.log(`  Vendor: ${po.vendor.companyName}`);
    console.log(`  Total Value: $${po.grandTotal}`);
    console.log(`  Items Ordered:`);
    po.rfq.items.forEach(item => {
      console.log(`    - ${item.itemName} (${item.quantity} ${item.unit})`);
    });
    console.log(`  Invoices Linked:`);
    po.invoices.forEach(inv => {
      console.log(`    - Invoice #: ${inv.invoiceNumber}, Status: ${inv.status}, Total: $${inv.grandTotal}`);
    });
  }

  console.log('\n--- Activity Audit Logs ---');
  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: 'asc' }
  });
  logs.forEach(log => {
    console.log(`[${log.actionType}] ${log.details}`);
  });

  console.log('\n-------------------------------------');
}

verify()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
