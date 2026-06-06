import express from 'express';
import { prisma } from '../db.js';

const router = express.Router();

// Get Activity Logs (Audit Trail)
router.get('/logs', async (req, res) => {
  const { filter } = req.query; // 'All', 'User', 'Vendor', 'System'

  try {
    const where = {};

    if (filter === 'User') {
      where.user = {
        role: { in: ['ADMIN', 'PROCUREMENT_OFFICER', 'MANAGER'] }
      };
    } else if (filter === 'Vendor') {
      where.user = {
        role: 'VENDOR'
      };
    } else if (filter === 'System') {
      where.userId = null;
    }

    const logs = await prisma.activityLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, role: true } }
      }
    });

    res.json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch activity logs' });
  }
});

// Get User Notifications
router.get('/notifications', async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'Missing userId parameter' });
  }

  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: parseInt(userId, 10) },
      orderBy: { createdAt: 'desc' }
    });

    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark single notification as read
router.patch('/notifications/:id/read', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

  try {
    const notification = await prisma.notification.update({
      where: { id },
      data: { isRead: true }
    });
    res.json(notification);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read for a user
router.post('/notifications/read-all', async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  try {
    await prisma.notification.updateMany({
      where: {
        userId: parseInt(userId, 10),
        isRead: false
      },
      data: { isRead: true }
    });
    res.json({ message: 'All notifications marked as read', success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
});

export default router;
