import { prisma } from './db.js';

async function main() {
  console.log('Resetting database...');
  
  // Clean up existing records in correct dependency order
  await prisma.notification.deleteMany({});
  await prisma.activityLog.deleteMany({});
  await prisma.invoice.deleteMany({});
  await prisma.purchaseOrder.deleteMany({});
  await prisma.approvalWorkflow.deleteMany({});
  await prisma.quotationItem.deleteMany({});
  await prisma.quotation.deleteMany({});
  await prisma.rFQVendorInvitation.deleteMany({});
  await prisma.rFQItem.deleteMany({});
  await prisma.rFQ.deleteMany({});
  await prisma.vendorProfile.deleteMany({});
  await prisma.user.deleteMany({});
  
  console.log('Database reset complete. Seeding mock data...');

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      email: 'admin@vendorbridge.com',
      passwordHash: '$2b$10$wK1Ww635Fh5FwzMebn1wOe0Z5t9T2j5X694f48gV68G4tX79V0/32', // dummy hash
      firstName: 'Admin',
      lastName: 'User',
      phone: '+15550100',
      role: 'ADMIN',
      status: 'ACTIVE'
    }
  });

  const officer = await prisma.user.create({
    data: {
      email: 'officer@vendorbridge.com',
      passwordHash: '$2b$10$wK1Ww635Fh5FwzMebn1wOe0Z5t9T2j5X694f48gV68G4tX79V0/32',
      firstName: 'Sarah',
      lastName: 'Procurement',
      phone: '+15550101',
      role: 'PROCUREMENT_OFFICER',
      status: 'ACTIVE'
    }
  });

  const manager = await prisma.user.create({
    data: {
      email: 'manager@vendorbridge.com',
      passwordHash: '$2b$10$wK1Ww635Fh5FwzMebn1wOe0Z5t9T2j5X694f48gV68G4tX79V0/32',
      firstName: 'Arthur',
      lastName: 'Manager',
      phone: '+15550102',
      role: 'MANAGER',
      status: 'ACTIVE'
    }
  });

  // Vendor users
  const astraUser = await prisma.user.create({
    data: {
      email: 'vendor@astrasupplies.com',
      passwordHash: '$2b$10$wK1Ww635Fh5FwzMebn1wOe0Z5t9T2j5X694f48gV68G4tX79V0/32',
      firstName: 'Astra',
      lastName: 'Sales',
      phone: '+919876543210',
      role: 'VENDOR',
      status: 'ACTIVE'
    }
  });

  const eliteUser = await prisma.user.create({
    data: {
      email: 'vendor@eliteofficetech.com',
      passwordHash: '$2b$10$wK1Ww635Fh5FwzMebn1wOe0Z5t9T2j5X694f48gV68G4tX79V0/32',
      firstName: 'Elite',
      lastName: 'Support',
      phone: '+918888888888',
      role: 'VENDOR',
      status: 'ACTIVE'
    }
  });

  const vertexUser = await prisma.user.create({
    data: {
      email: 'vendor@vertexpaper.com',
      passwordHash: '$2b$10$wK1Ww635Fh5FwzMebn1wOe0Z5t9T2j5X694f48gV68G4tX79V0/32',
      firstName: 'Vertex',
      lastName: 'Account',
      phone: '+917777777777',
      role: 'VENDOR',
      status: 'ACTIVE'
    }
  });

  console.log('Users seeded.');

  // 2. Create Vendor Profiles
  const astraProfile = await prisma.vendorProfile.create({
    data: {
      userId: astraUser.id,
      companyName: 'Astra Supplies Ltd',
      category: 'Furniture',
      gstNumber: '27AAAAA1111A1Z1',
      contactEmail: 'vendor@astrasupplies.com',
      phone: '+919876543210',
      addressLine: '102, Industrial Area, Phase-I',
      country: 'India',
      status: 'APPROVED',
      rating: 4.8
    }
  });

  const eliteProfile = await prisma.vendorProfile.create({
    data: {
      userId: eliteUser.id,
      companyName: 'Elite Office Tech',
      category: 'IT hardware',
      gstNumber: '27BBBBB2222B2Z2',
      contactEmail: 'vendor@eliteofficetech.com',
      phone: '+918888888888',
      addressLine: 'Sector 62, Electronic City',
      country: 'India',
      status: 'APPROVED',
      rating: 4.5
    }
  });

  const vertexProfile = await prisma.vendorProfile.create({
    data: {
      userId: vertexUser.id,
      companyName: 'Vertex Paper & Ink',
      category: 'Stationery',
      gstNumber: '27CCCCC3333C3Z3',
      contactEmail: 'vendor@vertexpaper.com',
      phone: '+917777777777',
      addressLine: 'Sadashiv Peth, Near Post Office',
      country: 'India',
      status: 'APPROVED',
      rating: 4.2
    }
  });

  // Offline-only pending vendor
  const novoProfile = await prisma.vendorProfile.create({
    data: {
      companyName: 'Novo Solutions',
      category: 'Services',
      gstNumber: '27DDDDD4444D4Z4',
      contactEmail: 'info@novosolutions.com',
      phone: '+916666666666',
      addressLine: 'Bandra Kurla Complex, G-Block',
      country: 'India',
      status: 'PENDING',
      rating: 5.0
    }
  });

  console.log('Vendor profiles seeded.');

  // 3. Create RFQs & Items
  // RFQ 1: Office Furniture Procurement #3
  const rfq1 = await prisma.rFQ.create({
    data: {
      title: 'RFQ: Office Furniture Procurement #3',
      description: 'Procurement of office tables, ergonomic chairs, and filing cabinets for the new wing.',
      category: 'Furniture',
      submissionDeadline: new Date('2026-06-15T18:00:00Z'),
      expectedDelivery: new Date('2026-06-30T18:00:00Z'),
      termsConditions: 'Standard 30-day payment cycle. On-site installation required. Warranty period must be at least 3 years.',
      status: 'APPROVED',
      createdById: officer.id,
      items: {
        create: [
          { itemName: 'Executive Desk', quantity: 5, unit: 'Pcs', targetPrice: 1500 },
          { itemName: 'Ergonomic Mesh Chair', quantity: 20, unit: 'Pcs', targetPrice: 300 },
          { itemName: 'Metal Filing Cabinet', quantity: 10, unit: 'Pcs', targetPrice: 200 }
        ]
      }
    },
    include: { items: true }
  });

  // RFQ 2: IT Hardware Upgrades 2026
  const rfq2 = await prisma.rFQ.create({
    data: {
      title: 'RFQ: IT Hardware Upgrades 2026',
      description: 'Annual replacement of developer workstations and networking switches.',
      category: 'IT hardware',
      submissionDeadline: new Date('2026-06-25T18:00:00Z'),
      expectedDelivery: new Date('2026-07-10T18:00:00Z'),
      termsConditions: '24-hour service response SLA. Warranty period 5 years for switches, 3 years for laptops.',
      status: 'UNDER_REVIEW',
      createdById: officer.id,
      items: {
        create: [
          { itemName: 'Developer Laptop (16GB RAM, 1TB SSD)', quantity: 12, unit: 'Pcs', targetPrice: 1200 },
          { itemName: '24-Port Gigabit Switch', quantity: 3, unit: 'Pcs', targetPrice: 250 }
        ]
      }
    },
    include: { items: true }
  });

  // RFQ 3: Bulk Stationery Supply Q3
  const rfq3 = await prisma.rFQ.create({
    data: {
      title: 'RFQ: Bulk Stationery Supply Q3',
      description: 'Quarterly printing paper, notebooks, and writing materials supply.',
      category: 'Stationery',
      submissionDeadline: new Date('2026-06-20T18:00:00Z'),
      expectedDelivery: new Date('2026-07-01T18:00:00Z'),
      termsConditions: 'Eco-friendly recycled materials preferred.',
      status: 'DRAFT',
      createdById: officer.id,
      items: {
        create: [
          { itemName: 'A4 Printing Paper Reams', quantity: 100, unit: 'Box', targetPrice: 15 }
        ]
      }
    },
    include: { items: true }
  });

  console.log('RFQs and RFQItems seeded.');

  // 4. Create RFQ Vendor Invitations
  await prisma.rFQVendorInvitation.createMany({
    data: [
      { rfqId: rfq1.id, vendorId: astraProfile.id, status: 'SUBMITTED', invitedAt: new Date('2026-06-05T09:00:00Z'), respondedAt: new Date('2026-06-05T11:20:00Z') },
      { rfqId: rfq1.id, vendorId: novoProfile.id, status: 'DECLINED', invitedAt: new Date('2026-06-05T09:00:00Z'), respondedAt: new Date('2026-06-05T10:15:00Z') },
      { rfqId: rfq2.id, vendorId: eliteProfile.id, status: 'INVITED', invitedAt: new Date('2026-06-06T09:30:00Z') }
    ]
  });

  console.log('RFQ Vendor Invitations seeded.');

  // 5. Create Quotations & Items
  // Quotation 1: Astra Supplies for RFQ 1 (Accepted/Winner)
  const qItem1 = rfq1.items.find(i => i.itemName === 'Executive Desk');
  const qItem2 = rfq1.items.find(i => i.itemName === 'Ergonomic Mesh Chair');
  const qItem3 = rfq1.items.find(i => i.itemName === 'Metal Filing Cabinet');

  const quotation1 = await prisma.quotation.create({
    data: {
      rfqId: rfq1.id,
      vendorId: astraProfile.id,
      deliveryTimeline: 'Within 10 days',
      notes: 'Premium quality wood and mesh. Warranty 3 years included.',
      status: 'ACCEPTED',
      subtotal: 14000.0,
      taxPercentage: 10.0,
      taxAmount: 1400.0,
      discountPercentage: 0.0,
      discountAmount: 0.0,
      grandTotal: 15400.0, // Match the $15400 in Screen 8
      items: {
        create: [
          { rfqItemId: qItem1.id, quantity: 5, unitPrice: 1400.0, totalPrice: 7000.0 },
          { rfqItemId: qItem2.id, quantity: 20, unitPrice: 260.0, totalPrice: 5200.0 },
          { rfqItemId: qItem3.id, quantity: 10, unitPrice: 180.0, totalPrice: 1800.0 }
        ]
      }
    }
  });

  // Quotation 2: Elite Office Tech for RFQ 2 (Submitted/Under Review)
  const q2Item1 = rfq2.items.find(i => i.itemName === 'Developer Laptop (16GB RAM, 1TB SSD)');
  const q2Item2 = rfq2.items.find(i => i.itemName === '24-Port Gigabit Switch');

  const quotation2 = await prisma.quotation.create({
    data: {
      rfqId: rfq2.id,
      vendorId: eliteProfile.id,
      deliveryTimeline: 'Within 14 days',
      notes: 'Includes on-site installation and configuration support.',
      status: 'SUBMITTED',
      subtotal: 14520.0,
      taxPercentage: 18.0,
      taxAmount: 2613.6,
      discountPercentage: 0.0,
      discountAmount: 0.0,
      grandTotal: 17133.6,
      items: {
        create: [
          { rfqItemId: q2Item1.id, quantity: 12, unitPrice: 1150.0, totalPrice: 13800.0 },
          { rfqItemId: q2Item2.id, quantity: 3, unitPrice: 240.0, totalPrice: 720.0 }
        ]
      }
    }
  });

  console.log('Quotations seeded.');

  // 6. Create Approvals
  const approval1 = await prisma.approvalWorkflow.create({
    data: {
      rfqId: rfq1.id,
      selectedQuotationId: quotation1.id,
      managerId: manager.id,
      remarks: 'Astra Supplies has the lowest price and meets all criteria. Approved.',
      status: 'APPROVED',
      decidedAt: new Date('2026-06-06T09:00:00Z')
    }
  });

  console.log('Approvals seeded.');

  // 7. Create Purchase Orders
  const po1 = await prisma.purchaseOrder.create({
    data: {
      poNumber: 'PO-2026-003',
      rfqId: rfq1.id,
      quotationId: quotation1.id,
      vendorId: astraProfile.id,
      approvedById: manager.id,
      status: 'SENT',
      subtotal: 14000.0,
      taxAmount: 1400.0,
      grandTotal: 15400.0
    }
  });

  console.log('Purchase orders seeded.');

  // 8. Create Invoices
  const invoice1 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2026-003',
      poId: po1.id,
      status: 'PENDING_PAYMENT',
      dueDate: new Date('2026-07-06T00:00:00Z'),
      subtotal: 14000.0,
      taxAmount: 1400.0,
      grandTotal: 15400.0
    }
  });

  console.log('Invoices seeded.');

  // 9. Create Activity Logs
  await prisma.activityLog.createMany({
    data: [
      { userId: officer.id, actionType: 'RFQ_CREATION', entityType: 'rfqs', entityId: String(rfq1.id), details: `Procurement Officer ${officer.firstName} created RFQ: "${rfq1.title}"` },
      { userId: astraUser.id, actionType: 'QUOTATION_SUBMISSION', entityType: 'quotations', entityId: String(quotation1.id), details: `Vendor Astra Supplies submitted quotation of $15,400 for RFQ #1` },
      { userId: manager.id, actionType: 'APPROVAL_DECISION', entityType: 'rfqs', entityId: String(rfq1.id), details: `Manager ${manager.firstName} approved quotation from Astra Supplies for RFQ #1` },
      { userId: officer.id, actionType: 'PO_GENERATION', entityType: 'purchase_orders', entityId: String(po1.id), details: `Purchase Order PO-2026-003 was generated for Astra Supplies` },
      { userId: officer.id, actionType: 'INVOICE_GENERATION', entityType: 'invoices', entityId: String(invoice1.id), details: `Invoice INV-2026-003 was generated from PO-2026-003` }
    ]
  });

  console.log('Activity logs seeded.');

  // 10. Create Notifications
  await prisma.notification.createMany({
    data: [
      { userId: manager.id, title: 'Pending Approval', message: 'RFQ: IT Hardware Upgrades 2026 is waiting for your approval review.', type: 'WARNING' },
      { userId: officer.id, title: 'Quotation Received', message: 'Elite Office Tech submitted a quotation for IT Hardware Upgrades 2026.', type: 'SUCCESS' },
      { userId: astraUser.id, title: 'PO Received', message: 'A purchase order (PO-2026-003) has been issued for your approved quotation.', type: 'INFO' }
    ]
  });

  console.log('Notifications seeded.');
  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
