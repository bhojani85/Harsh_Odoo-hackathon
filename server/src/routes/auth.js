import express from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../db.js';

const router = express.Router();

// User Signup
router.post('/signup', async (req, res) => {
  const { email, password, firstName, lastName, phone, role, companyName, category, gstNumber, addressLine, country } = req.body;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,
        phone,
        role: role || 'PROCUREMENT_OFFICER',
        status: 'ACTIVE'
      }
    });

    // If role is VENDOR, create a vendor profile as well
    let vendorProfile = null;
    if (role === 'VENDOR' && companyName) {
      vendorProfile = await prisma.vendorProfile.create({
        data: {
          userId: user.id,
          companyName,
          category: category || 'General',
          gstNumber: gstNumber || `GST-${Math.floor(Math.random() * 900000) + 100000}`,
          contactEmail: email,
          phone: phone || '',
          addressLine: addressLine || '',
          country: country || 'India',
          status: 'PENDING' // Newly registered vendors start as PENDING
        }
      });
    }

    res.status(201).json({
      message: 'User registered successfully',
      token: `usr_${user.id}`,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        vendorProfileId: vendorProfile ? vendorProfile.id : null
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// User Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { vendorProfile: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    const isValid = bcrypt.compareSync(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json({
      token: `usr_${user.id}`,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        vendorProfileId: user.vendorProfile ? user.vendorProfile.id : null
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get Current User
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.split(' ')[1];
  const userId = parseInt(token.replace('usr_', ''), 10);

  if (isNaN(userId)) {
    return res.status(401).json({ error: 'Invalid authentication token' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { vendorProfile: true }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      vendorProfileId: user.vendorProfile ? user.vendorProfile.id : null
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to retrieve session' });
  }
});

export default router;
