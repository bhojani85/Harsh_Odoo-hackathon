import express from 'express';
import { prisma } from '../db.js';

const router = express.Router();

// Get all vendor profiles (with filtering)
router.get('/', async (req, res) => {
  const { status, search, category } = req.query;

  try {
    const where = {};

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (category) {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { companyName: { contains: search } },
        { category: { contains: search } },
        { contactEmail: { contains: search } }
      ];
    }

    const vendors = await prisma.vendorProfile.findMany({
      where,
      orderBy: { companyName: 'asc' },
      include: { user: { select: { status: true, role: true } } }
    });

    res.json(vendors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch vendors' });
  }
});

// Get single vendor profile
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const vendor = await prisma.vendorProfile.findUnique({
      where: { id },
      include: { user: true }
    });

    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found' });
    res.json(vendor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch vendor profile' });
  }
});

// Create a new vendor profile (Officer registering vendor manually)
router.post('/', async (req, res) => {
  const { companyName, category, gstNumber, contactEmail, phone, addressLine, country, status } = req.body;

  if (!companyName || !gstNumber || !contactEmail) {
    return res.status(400).json({ error: 'Company Name, GST Number, and Contact Email are required' });
  }

  try {
    const existingGst = await prisma.vendorProfile.findUnique({ where: { gstNumber } });
    if (existingGst) {
      return res.status(400).json({ error: 'Vendor with this GST Number already exists' });
    }

    const vendor = await prisma.vendorProfile.create({
      data: {
        companyName,
        category: category || 'General',
        gstNumber,
        contactEmail,
        phone: phone || '',
        addressLine: addressLine || '',
        country: country || 'India',
        status: status || 'PENDING'
      }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        actionType: 'VENDOR_REGISTRATION',
        entityType: 'vendor_profiles',
        entityId: String(vendor.id),
        details: `Vendor profile created for "${companyName}"`
      }
    });

    res.status(201).json(vendor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create vendor profile' });
  }
});

// Update vendor status (Approve/Reject)
router.patch('/:id/status', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { status } = req.body;

  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });
  if (!['PENDING', 'APPROVED', 'REJECTED'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  try {
    const vendor = await prisma.vendorProfile.update({
      where: { id },
      data: { status }
    });

    // Log Activity
    await prisma.activityLog.create({
      data: {
        actionType: 'VENDOR_STATUS_UPDATE',
        entityType: 'vendor_profiles',
        entityId: String(vendor.id),
        details: `Vendor "${vendor.companyName}" status updated to ${status}`
      }
    });

    // If vendor has an associated user, we can send a notification
    if (vendor.userId) {
      await prisma.notification.create({
        data: {
          userId: vendor.userId,
          title: `Vendor Status Update`,
          message: `Your vendor account registration status has been updated to: ${status}.`,
          type: status === 'APPROVED' ? 'SUCCESS' : (status === 'REJECTED' ? 'DANGER' : 'INFO')
        }
      });
    }

    res.json(vendor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update vendor status' });
  }
});

// Edit vendor details
router.patch('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const vendor = await prisma.vendorProfile.update({
      where: { id },
      data: req.body
    });
    res.json(vendor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update vendor details' });
  }
});

// Delete vendor profile
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const vendor = await prisma.vendorProfile.delete({ where: { id } });
    res.json({ message: 'Vendor profile deleted successfully', id: vendor.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete vendor profile' });
  }
});

export default router;
