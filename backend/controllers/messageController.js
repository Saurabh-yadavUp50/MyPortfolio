import validator from 'validator';
import Message from '../models/Message.js';
import { sendContactNotification } from '../services/emailService.js';
import { isValidObjectId, sanitizeString } from '../utils/sanitize.js';

export async function createMessage(req, res) {
  const name = sanitizeString(req.body?.name, 120);
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const subject = sanitizeString(req.body?.subject, 200);
  const message = sanitizeString(req.body?.message, 4000);

  if (name.length < 2) {
    return res.status(400).json({
      success: false,
      message: 'Name must be at least 2 characters.',
    });
  }

  if (!validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.',
    });
  }

  if (subject.length < 3) {
    return res.status(400).json({
      success: false,
      message: 'Subject must be at least 3 characters.',
    });
  }

  if (message.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Message must be at least 10 characters.',
    });
  }

  const saved = await Message.create({
    name,
    email,
    subject,
    message,
    isRead: false,
  });

  let emailStatus = { sent: false };
  try {
    emailStatus = await sendContactNotification({ name, email, subject, message });
  } catch (err) {
    console.warn('[Email Notification Warning]', err?.message);
  }

  return res.status(201).json({
    success: true,
    message: 'Thank you! Your message has been received.',
    data: {
      id: saved._id,
      emailNotificationSent: emailStatus.sent,
    },
  });
}

export async function getMessages(req, res) {
  const page = Math.max(1, Number.parseInt(req.query?.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query?.limit, 10) || 25));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query?.isRead === 'true') filter.isRead = true;
  if (req.query?.isRead === 'false') filter.isRead = false;

  const [messages, total, unreadCount] = await Promise.all([
    Message.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Message.countDocuments(filter),
    Message.countDocuments({ isRead: false }),
  ]);

  return res.json({
    success: true,
    data: messages,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
}

export async function markMessageRead(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid message ID.' });
  }

  const isRead = typeof req.body?.isRead === 'boolean' ? req.body.isRead : true;
  const updated = await Message.findByIdAndUpdate(
    id,
    { isRead },
    { new: true }
  ).lean();

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Message not found.' });
  }

  return res.json({
    success: true,
    data: updated,
  });
}

export async function deleteMessage(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid message ID.' });
  }

  const deleted = await Message.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Message not found.' });
  }

  return res.json({
    success: true,
    message: 'Message deleted.',
  });
}
