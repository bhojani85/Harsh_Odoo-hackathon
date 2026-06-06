import readline from 'readline';
import { prisma } from '../server/src/db.js';

// ANSI terminal color helpers
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  underline: '\x1b[4m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  bgGreen: '\x1b[42m',
  bgBlue: '\x1b[44m'
};

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const askQuestion = (query) => new Promise((resolve) => rl.question(query, resolve));

// Main entry
async function start() {
  console.clear();
  console.log(`${colors.bright}${colors.cyan}====================================================${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}         VENDORBRIDGE ERP SIMULATION CLI            ${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}====================================================${colors.reset}\n`);
  
  await showMainMenu();
}

async function showMainMenu() {
  while (true) {
    console.log(`\n${colors.bright}SELECT YOUR ROLE/ACTION:${colors.reset}`);
    console.log(`1. ${colors.blue}Procurement Officer${colors.reset} (Create RFQs, Compare Quotations)`);
    console.log(`2. ${colors.magenta}Vendor${colors.reset} (View Invitations, Submit Quotations)`);
    console.log(`3. ${colors.yellow}Manager / Approver${colors.reset} (Review Workflow, Approve POs)`);
    console.log(`4. ${colors.cyan}Audit & Analytics${colors.reset} (Dashboard Stats, Invoices, Logs)`);
    console.log(`5. ${colors.red}Exit${colors.reset}`);

    const choice = await askQuestion('\nEnter choice (1-5): ');
    
    switch (choice.trim()) {
      case '1':
        await handleProcurementOfficerMenu();
        break;
      case '2':
        await handleVendorMenu();
        break;
      case '3':
        await handleManagerMenu();
        break;
      case '4':
        await handleAuditMenu();
        break;
      case '5':
        console.log(`\nThank you for using VendorBridge! Exiting...`);
        rl.close();
        await prisma.$disconnect();
        process.exit(0);
      default:
        console.log(`${colors.red}Invalid choice. Please choose between 1 and 5.${colors.reset}`);
    }
  }
}

// -------------------------------------------------------------
// 1. PROCUREMENT OFFICER MENU
// -------------------------------------------------------------
async function handleProcurementOfficerMenu() {
  while (true) {
    console.log(`\n${colors.bright}${colors.blue}--- PROCUREMENT OFFICER MENU ---${colors.reset}`);
    console.log('1. View All RFQs');
    console.log('2. Create a New RFQ');
    console.log('3. Compare Quotations for an RFQ');
    console.log('4. Back to Main Menu');

    const choice = await askQuestion('\nEnter choice (1-4): ');

    if (choice === '1') {
      await viewAllRFQs();
    } else if (choice === '2') {
      await createRFQ();
    } else if (choice === '3') {
      await compareQuotations();
    } else if (choice === '4') {
      break;
    } else {
      console.log(`${colors.red}Invalid option.${colors.reset}`);
    }
  }
}

async function viewAllRFQs() {
  const rfqs = await prisma.rFQ.findMany({
    include: { items: true, invitations: { include: { vendor: true } } }
  });

  console.log(`\n${colors.bright}ACTIVE REQUESTS FOR QUOTATIONS (RFQs):${colors.reset}`);
  rfqs.forEach(rfq => {
    console.log(`\n${colors.bright}RFQ #${rfq.id}: ${rfq.title}${colors.reset}`);
    console.log(`  Category: ${rfq.category} | Status: ${getStatusColor(rfq.status)}${rfq.status}${colors.reset}`);
    console.log(`  Items:`);
    rfq.items.forEach(item => {
      console.log(`    - ${item.itemName}: ${item.quantity} ${item.unit} (Target Unit Price: $${item.targetPrice || 'N/A'})`);
    });
    console.log(`  Invited Vendors: ${rfq.invitations.map(i => i.vendor.companyName).join(', ') || 'None'}`);
  });
}

async function createRFQ() {
  console.log(`\n${colors.bright}CREATE NEW RFQ:${colors.reset}`);
  const title = await askQuestion('RFQ Title (e.g. Office Stationery Supplies): ');
  const description = await askQuestion('RFQ Description: ');
  const category = await askQuestion('RFQ Category (Furniture / IT hardware / Stationery): ');
  const deadlineDays = await askQuestion('Deadline (number of days from today): ');
  const deliveryDays = await askQuestion('Expected Delivery (number of days from today): ');
  const terms = await askQuestion('Terms and Conditions: ');

  // Items gathering
  const items = [];
  console.log(`\nAdd Items (type "done" when finished):`);
  while (true) {
    const itemName = await askQuestion('  Item Name: ');
    if (itemName.toLowerCase() === 'done') break;
    const quantityStr = await askQuestion('  Quantity: ');
    const unit = await askQuestion('  Unit (e.g. Pcs, Box, Kg): ');
    const targetPriceStr = await askQuestion('  Target Unit Price: ');

    items.push({
      itemName,
      quantity: parseInt(quantityStr, 10) || 1,
      unit: unit || 'Pcs',
      targetPrice: parseFloat(targetPriceStr) || 0
    });
  }

  // Target Vendors selection
  const allVendors = await prisma.vendorProfile.findMany({ where: { status: 'APPROVED' } });
  console.log(`\nAvailable Approved Vendors to Invite:`);
  allVendors.forEach(v => console.log(`  ID [${v.id}]: ${v.companyName} (${v.category})`));

  const vendorIdsStr = await askQuestion('\nEnter Vendor IDs to invite (comma separated, e.g. 1,2): ');
  const targetVendors = vendorIdsStr.split(',').map(id => parseInt(id.trim(), 10)).filter(id => !isNaN(id));

  // Find a Procurement Officer ID to assign as createdBy (default to first officer)
  const officerUser = await prisma.user.findFirst({ where: { role: 'PROCUREMENT_OFFICER' } });
  if (!officerUser) {
    console.log(`${colors.red}No Procurement Officer user found in database. Run database seed first.${colors.reset}`);
    return;
  }

  try {
    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + (parseInt(deadlineDays, 10) || 7));
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + (parseInt(deliveryDays, 10) || 15));

    await prisma.$transaction(async (tx) => {
      const rfq = await tx.rFQ.create({
        data: {
          title,
          description,
          category,
          submissionDeadline: deadlineDate,
          expectedDelivery: deliveryDate,
          termsConditions: terms,
          createdById: officerUser.id,
          status: 'PUBLISHED'
        }
      });

      await tx.rFQItem.createMany({
        data: items.map(item => ({
          rfqId: rfq.id,
          itemName: item.itemName,
          quantity: item.quantity,
          unit: item.unit,
          targetPrice: item.targetPrice
        }))
      });

      await tx.rFQVendorInvitation.createMany({
        data: targetVendors.map(vendorId => ({
          rfqId: rfq.id,
          vendorId,
          status: 'INVITED'
        }))
      });

      // Activity log
      await tx.activityLog.create({
        data: {
          userId: officerUser.id,
          actionType: 'RFQ_CREATION',
          entityType: 'rfqs',
          entityId: String(rfq.id),
          details: `Procurement Officer ${officerUser.firstName} created RFQ: "${title}"`
        }
      });

      console.log(`\n${colors.green}✔ Success! RFQ #${rfq.id} has been created and invitations sent.${colors.reset}`);
    });
  } catch (error) {
    console.error('Error creating RFQ:', error);
  }
}

async function compareQuotations() {
  const rfqIdStr = await askQuestion('\nEnter RFQ ID to compare: ');
  const rfqId = parseInt(rfqIdStr.trim(), 10);
  if (isNaN(rfqId)) return console.log(`${colors.red}Invalid ID.${colors.reset}`);

  const rfq = await prisma.rFQ.findUnique({
    where: { id: rfqId },
    include: { items: true }
  });

  if (!rfq) return console.log(`${colors.red}RFQ not found.${colors.reset}`);

  const quotations = await prisma.quotation.findMany({
    where: { rfqId },
    include: { vendor: true, items: { include: { rfqItem: true } } }
  });

  if (quotations.length === 0) {
    return console.log(`${colors.yellow}No quotations received for this RFQ yet.${colors.reset}`);
  }

  console.log(`\n${colors.bright}${colors.cyan}========================================================================================${colors.reset}`);
  console.log(`  QUOTATION COMPARISON REPORT: ${rfq.title}`);
  console.log(`${colors.bright}${colors.cyan}========================================================================================${colors.reset}`);

  // Find lowest price
  const lowestPrice = Math.min(...quotations.map(q => q.grandTotal));

  quotations.forEach(q => {
    const isLowest = q.grandTotal === lowestPrice;
    const highlight = isLowest ? `${colors.green}${colors.bright}[LOWEST PRICE]${colors.reset} ` : '';
    console.log(`\n${colors.bright}Vendor: ${q.vendor.companyName}${colors.reset} (Rating: ⭐ ${q.vendor.rating}/5)`);
    console.log(`  Status: ${q.status} | Delivery: ${colors.yellow}${q.deliveryTimeline}${colors.reset}`);
    console.log(`  Notes: ${q.notes || 'None'}`);
    console.log(`  Itemized Pricing:`);
    q.items.forEach(qi => {
      console.log(`    - ${qi.rfqItem.itemName}: ${qi.quantity} x $${qi.unitPrice} = $${qi.totalPrice}`);
    });
    console.log(`  --------------------------------------------`);
    console.log(`  Subtotal: $${q.subtotal} | Tax: $${q.taxAmount} | Grand Total: ${isLowest ? colors.green + colors.bright : ''}$${q.grandTotal}${colors.reset} ${highlight}`);
  });
  console.log(`${colors.bright}${colors.cyan}========================================================================================${colors.reset}`);
}

// -------------------------------------------------------------
// 2. VENDOR MENU
// -------------------------------------------------------------
async function handleVendorMenu() {
  // Let the user act as one of the approved vendors
  const vendors = await prisma.vendorProfile.findMany({ where: { status: 'APPROVED' } });
  console.log(`\n${colors.bright}SELECT VENDOR IDENTITY:${colors.reset}`);
  vendors.forEach((v, index) => {
    console.log(`${index + 1}. ${v.companyName} (${v.category})`);
  });

  const vChoice = await askQuestion('\nSelect vendor (number): ');
  const selectedIdx = parseInt(vChoice.trim(), 10) - 1;
  if (selectedIdx < 0 || selectedIdx >= vendors.length) {
    return console.log(`${colors.red}Invalid vendor selection.${colors.reset}`);
  }

  const activeVendor = vendors[selectedIdx];
  console.log(`\nLogged in as vendor: ${colors.bright}${activeVendor.companyName}${colors.reset}`);

  while (true) {
    console.log(`\n${colors.bright}${colors.magenta}--- VENDOR WORKSPACE ---${colors.reset}`);
    console.log('1. View Assigned RFQs / Invitations');
    console.log('2. Submit a Quotation');
    console.log('3. Exit Vendor Workspace');

    const choice = await askQuestion('\nEnter choice (1-3): ');

    if (choice === '1') {
      await viewVendorInvitations(activeVendor.id);
    } else if (choice === '2') {
      await submitQuotation(activeVendor.id);
    } else if (choice === '3') {
      break;
    } else {
      console.log(`${colors.red}Invalid option.${colors.reset}`);
    }
  }
}

async function viewVendorInvitations(vendorId) {
  const invitations = await prisma.rFQVendorInvitation.findMany({
    where: { vendorId },
    include: { rfq: { include: { items: true } } }
  });

  console.log(`\n${colors.bright}YOUR RFQ INVITATIONS & STATUSES:${colors.reset}`);
  invitations.forEach(inv => {
    console.log(`\nRFQ #${inv.rfq.id}: ${colors.bright}${inv.rfq.title}${colors.reset}`);
    console.log(`  Invitation Status: ${colors.yellow}${inv.status}${colors.reset}`);
    console.log(`  Items requested:`);
    inv.rfq.items.forEach(item => {
      console.log(`    - ${item.itemName} (${item.quantity} ${item.unit})`);
    });
  });
}

async function submitQuotation(vendorId) {
  const rfqIdStr = await askQuestion('\nEnter RFQ ID to submit quotation for: ');
  const rfqId = parseInt(rfqIdStr.trim(), 10);
  
  // Verify invitation
  const invitation = await prisma.rFQVendorInvitation.findUnique({
    where: { rfqId_vendorId: { rfqId, vendorId } },
    include: { rfq: { include: { items: true } } }
  });

  if (!invitation) {
    return console.log(`${colors.red}You were not invited to bid on this RFQ, or the RFQ does not exist.${colors.reset}`);
  }

  console.log(`\nSubmitting Quotation for RFQ: ${colors.bright}${invitation.rfq.title}${colors.reset}`);
  const deliveryTimeline = await askQuestion('Delivery Timeline (e.g. Within 12 days): ');
  const notes = await askQuestion('Notes / Remarks: ');

  const items = [];
  let subtotal = 0;

  for (const item of invitation.rfq.items) {
    console.log(`\nItem: ${colors.bright}${item.itemName}${colors.reset} (Qty: ${item.quantity} ${item.unit})`);
    const priceStr = await askQuestion('  Your Unit Price: ');
    const unitPrice = parseFloat(priceStr) || 0;
    const totalPrice = unitPrice * item.quantity;
    subtotal += totalPrice;

    items.push({
      rfqItemId: item.id,
      quantity: item.quantity,
      unitPrice,
      totalPrice
    });
  }

  const taxPercentage = 18.0; // standard GST
  const taxAmount = subtotal * (taxPercentage / 100);
  const grandTotal = subtotal + taxAmount;

  console.log(`\nQuotation Summary:`);
  console.log(`  Subtotal: $${subtotal}`);
  console.log(`  Tax (18% GST): $${taxAmount}`);
  console.log(`  Grand Total: $${grandTotal}`);

  const confirm = await askQuestion('\nSubmit Quotation? (y/n): ');
  if (confirm.toLowerCase() !== 'y') {
    return console.log('Quotation draft discarded.');
  }

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Create Quotation
      const quotation = await tx.quotation.create({
        data: {
          rfqId,
          vendorId,
          deliveryTimeline,
          notes,
          status: 'SUBMITTED',
          subtotal,
          taxPercentage,
          taxAmount,
          discountPercentage: 0,
          discountAmount: 0,
          grandTotal
        }
      });

      // 2. Create items
      await tx.quotationItem.createMany({
        data: items.map(i => ({
          quotationId: quotation.id,
          rfqItemId: i.rfqItemId,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          totalPrice: i.totalPrice
        }))
      });

      // 3. Update Invitation status
      await tx.rFQVendorInvitation.update({
        where: { rfqId_vendorId: { rfqId, vendorId } },
        data: { status: 'SUBMITTED', respondedAt: new Date() }
      });

      // 4. Log Activity
      const vendor = await tx.vendorProfile.findUnique({ where: { id: vendorId } });
      await tx.activityLog.create({
        data: {
          userId: vendor.userId,
          actionType: 'QUOTATION_SUBMISSION',
          entityType: 'quotations',
          entityId: String(quotation.id),
          details: `Vendor "${vendor.companyName}" submitted quotation for RFQ #${rfqId} (Total: $${grandTotal})`
        }
      });

      console.log(`\n${colors.green}✔ Quotation successfully submitted!${colors.reset}`);
    });
  } catch (error) {
    console.error('Error submitting quotation:', error);
  }
}

// -------------------------------------------------------------
// 3. MANAGER / APPROVER MENU
// -------------------------------------------------------------
async function handleManagerMenu() {
  const managerUser = await prisma.user.findFirst({ where: { role: 'MANAGER' } });
  if (!managerUser) {
    return console.log(`${colors.red}No Manager account found. Seed the database first.${colors.reset}`);
  }

  while (true) {
    console.log(`\n${colors.bright}${colors.yellow}--- MANAGER WORKFLOW ---${colors.reset}`);
    console.log('1. View Pending Approval Requests');
    console.log('2. Review & Approve Quotation (Generates PO & Invoice)');
    console.log('3. Back to Main Menu');

    const choice = await askQuestion('\nEnter choice (1-3): ');

    if (choice === '1') {
      await viewPendingApprovals();
    } else if (choice === '2') {
      await reviewAndApprove(managerUser.id);
    } else if (choice === '3') {
      break;
    } else {
      console.log(`${colors.red}Invalid option.${colors.reset}`);
    }
  }
}

async function viewPendingApprovals() {
  // RFQs that are under review or have submitted quotations
  const rfqs = await prisma.rFQ.findMany({
    where: { status: { in: ['PUBLISHED', 'UNDER_REVIEW'] } },
    include: {
      items: true,
      quotations: { include: { vendor: true } }
    }
  });

  const pending = rfqs.filter(rfq => rfq.quotations.length > 0);

  if (pending.length === 0) {
    return console.log(`\n${colors.yellow}No pending RFQs with submitted quotations require approval.${colors.reset}`);
  }

  console.log(`\n${colors.bright}RFQs WAITING MANAGER APPROVAL:${colors.reset}`);
  pending.forEach(rfq => {
    console.log(`\nRFQ #${rfq.id}: ${rfq.title}`);
    console.log(`  Items: ${rfq.items.map(i => `${i.itemName} (x${i.quantity})`).join(', ')}`);
    console.log(`  Quotations Received:`);
    rfq.quotations.forEach(q => {
      console.log(`    - Quotation #${q.id} from ${q.vendor.companyName}: $${q.grandTotal} (${q.deliveryTimeline})`);
    });
  });
}

async function reviewAndApprove(managerId) {
  const rfqIdStr = await askQuestion('\nEnter RFQ ID to review: ');
  const rfqId = parseInt(rfqIdStr.trim(), 10);
  if (isNaN(rfqId)) return console.log(`${colors.red}Invalid ID.${colors.reset}`);

  const rfq = await prisma.rFQ.findUnique({
    where: { id: rfqId },
    include: { quotations: { include: { vendor: true } } }
  });

  if (!rfq || rfq.quotations.length === 0) {
    return console.log(`${colors.red}RFQ not found or has no quotations.${colors.reset}`);
  }

  console.log(`\nReviewing RFQ: ${colors.bright}${rfq.title}${colors.reset}`);
  rfq.quotations.forEach(q => {
    console.log(`  [Quotation #${q.id}] Vendor: ${q.vendor.companyName} | Total: $${q.grandTotal}`);
  });

  const qIdStr = await askQuestion('\nEnter the Quotation ID to ACCEPT / APPROVE: ');
  const qId = parseInt(qIdStr.trim(), 10);
  const selectedQ = rfq.quotations.find(q => q.id === qId);

  if (!selectedQ) {
    return console.log(`${colors.red}Invalid Quotation ID.${colors.reset}`);
  }

  const remarks = await askQuestion('Manager remarks: ');

  try {
    await prisma.$transaction(async (tx) => {
      // 1. Create Approval Record
      await tx.approvalWorkflow.create({
        data: {
          rfqId,
          selectedQuotationId: qId,
          managerId,
          remarks,
          status: 'APPROVED',
          decidedAt: new Date()
        }
      });

      // 2. Update RFQ Status
      await tx.rFQ.update({
        where: { id: rfqId },
        data: { status: 'APPROVED' }
      });

      // 3. Update Quotation Statuses
      await tx.quotation.update({
        where: { id: qId },
        data: { status: 'ACCEPTED' }
      });

      await tx.quotation.updateMany({
        where: { rfqId, id: { not: qId } },
        data: { status: 'REJECTED' }
      });

      // 4. Generate Purchase Order
      const poNum = `PO-2026-${Math.floor(Math.random() * 900) + 100}`;
      const po = await tx.purchaseOrder.create({
        data: {
          poNumber: poNum,
          rfqId,
          quotationId: qId,
          vendorId: selectedQ.vendorId,
          approvedById: managerId,
          status: 'SENT',
          subtotal: selectedQ.subtotal,
          taxAmount: selectedQ.taxAmount,
          grandTotal: selectedQ.grandTotal
        }
      });

      // 5. Generate Invoice
      const invNum = `INV-2026-${Math.floor(Math.random() * 900) + 100}`;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30);

      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber: invNum,
          poId: po.id,
          status: 'PENDING_PAYMENT',
          dueDate,
          subtotal: selectedQ.subtotal,
          taxAmount: selectedQ.taxAmount,
          grandTotal: selectedQ.grandTotal
        }
      });

      // 6. Log Activities
      const mgr = await tx.user.findUnique({ where: { id: managerId } });
      await tx.activityLog.create({
        data: {
          userId: managerId,
          actionType: 'APPROVAL_DECISION',
          entityType: 'rfqs',
          entityId: String(rfqId),
          details: `Manager ${mgr.firstName} approved quotation from "${selectedQ.vendor.companyName}" for RFQ: "${rfq.title}"`
        }
      });

      await tx.activityLog.create({
        data: {
          userId: managerId,
          actionType: 'PO_GENERATION',
          entityType: 'purchase_orders',
          entityId: String(po.id),
          details: `Purchase Order ${poNum} generated automatically following RFQ approval`
        }
      });

      await tx.activityLog.create({
        data: {
          userId: managerId,
          actionType: 'INVOICE_GENERATION',
          entityType: 'invoices',
          entityId: String(invoice.id),
          details: `Invoice ${invNum} generated for Purchase Order ${poNum}`
        }
      });

      console.log(`\n${colors.green}✔ RFQ and Quotation approved!${colors.reset}`);
      console.log(`✔ Generated: ${colors.bright}${poNum}${colors.reset} and ${colors.bright}${invNum}${colors.reset}`);
    });
  } catch (error) {
    console.error('Error processing approval:', error);
  }
}

// -------------------------------------------------------------
// 4. AUDIT & ANALYTICS MENU
// -------------------------------------------------------------
async function handleAuditMenu() {
  while (true) {
    console.log(`\n${colors.bright}${colors.cyan}--- AUDIT & REPORTS PANEL ---${colors.reset}`);
    console.log('1. View Dashboard KPIs & Statistics');
    console.log('2. View Purchase Orders');
    console.log('3. View Invoices');
    console.log('4. View Activity Audit Logs');
    console.log('5. Back to Main Menu');

    const choice = await askQuestion('\nEnter choice (1-5): ');

    if (choice === '1') {
      await showDashboardKPIs();
    } else if (choice === '2') {
      await viewPOs();
    } else if (choice === '3') {
      await viewInvoices();
    } else if (choice === '4') {
      await viewActivityLogs();
    } else if (choice === '5') {
      break;
    } else {
      console.log(`${colors.red}Invalid option.${colors.reset}`);
    }
  }
}

async function showDashboardKPIs() {
  const rfqsCount = await prisma.rFQ.count();
  const approvalsCount = await prisma.approvalWorkflow.count({ where: { status: 'PENDING' } });
  const invoicesCount = await prisma.invoice.count({ where: { status: 'PENDING_PAYMENT' } });

  const pos = await prisma.purchaseOrder.findMany();
  const totalSpend = pos.reduce((sum, po) => sum + po.grandTotal, 0);

  console.log(`\n${colors.bright}${colors.cyan}====================================================${colors.reset}`);
  console.log(`  DASHBOARD METRICS & KPIs`);
  console.log(`${colors.bright}${colors.cyan}====================================================${colors.reset}`);
  console.log(`  Total active RFQs       : ${colors.bright}${colors.blue}${rfqsCount}${colors.reset}`);
  console.log(`  Pending Approvals       : ${colors.bright}${colors.yellow}${approvalsCount}${colors.reset}`);
  console.log(`  Pending Invoices        : ${colors.bright}${colors.red}${invoicesCount}${colors.reset}`);
  console.log(`  Total Procurement Spend : ${colors.bright}${colors.green}$${totalSpend.toFixed(2)}${colors.reset}`);
  console.log(`${colors.bright}${colors.cyan}====================================================${colors.reset}`);

  // Spend by category
  const categories = await prisma.purchaseOrder.findMany({
    include: { rfq: { select: { category: true } } }
  });
  const catSums = {};
  categories.forEach(po => {
    const cName = po.rfq?.category || 'General';
    catSums[cName] = (catSums[cName] || 0) + po.grandTotal;
  });

  console.log(`\n${colors.bright}SPENDING BY CATEGORY:${colors.reset}`);
  Object.keys(catSums).forEach(cat => {
    console.log(`  - ${cat.padEnd(15)} : $${catSums[cat].toFixed(2)}`);
  });
}

async function viewPOs() {
  const pos = await prisma.purchaseOrder.findMany({
    include: { vendor: true, rfq: true }
  });

  console.log(`\n${colors.bright}PURCHASE ORDERS LIST:${colors.reset}`);
  pos.forEach(po => {
    console.log(`\nPO: ${colors.bright}${po.poNumber}${colors.reset} | RFQ: ${po.rfq.title}`);
    console.log(`  To: ${po.vendor.companyName} | Total Value: ${colors.green}$${po.grandTotal}${colors.reset} | Status: ${po.status}`);
  });
}

async function viewInvoices() {
  const invoices = await prisma.invoice.findMany({
    include: { po: { include: { vendor: true } } }
  });

  console.log(`\n${colors.bright}INVOICES SUMMARY:${colors.reset}`);
  invoices.forEach(inv => {
    console.log(`\nInvoice: ${colors.bright}${inv.invoiceNumber}${colors.reset} (linked to ${inv.po.poNumber})`);
    console.log(`  Vendor: ${inv.po.vendor.companyName} | Grand Total: ${colors.green}$${inv.grandTotal}${colors.reset}`);
    console.log(`  Status: ${colors.yellow}${inv.status}${colors.reset} | Due Date: ${inv.dueDate.toLocaleDateString()}`);
  });
}

async function viewActivityLogs() {
  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 15
  });

  console.log(`\n${colors.bright}RECENT ACTIVITY LOGS (AUDIT TRAIL):${colors.reset}`);
  logs.forEach(log => {
    console.log(`  [${log.createdAt.toLocaleTimeString()}] [${colors.blue}${log.actionType}${colors.reset}] ${log.details}`);
  });
}

function getStatusColor(status) {
  switch (status) {
    case 'APPROVED': return colors.green;
    case 'PENDING': return colors.yellow;
    case 'REJECTED':
    case 'CANCELLED': return colors.red;
    default: return colors.reset;
  }
}

// Boot up
start().catch(console.error);
