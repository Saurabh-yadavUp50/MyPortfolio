import validator from 'validator';
import Settings from '../models/Settings.js';
import { sanitizeSocialLinks, sanitizeString } from '../utils/sanitize.js';

export async function getSettings(_req, res) {
  const settings = await Settings.findOne().lean();
  return res.json({
    success: true,
    data: settings || null,
  });
}

export async function updateSettings(req, res) {
  const contactEmail = sanitizeString(req.body?.contactEmail, 160).toLowerCase();
  if (contactEmail && !validator.isEmail(contactEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid contact email.',
    });
  }

  const whatsappRaw = sanitizeString(req.body?.whatsappNumber, 30);
  const whatsappDigits = whatsappRaw.replace(/\D/g, '');
  if (whatsappRaw && (whatsappDigits.length < 8 || whatsappDigits.length > 15)) {
    return res.status(400).json({
      success: false,
      message: 'WhatsApp number must include country code and 8–15 digits (e.g., 919876543210).',
    });
  }

  let socialLinks = {};
  try {
    socialLinks = sanitizeSocialLinks(req.body?.socialLinks || {});
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const payload = {
    contactEmail,
    whatsappNumber: whatsappDigits,
    socialLinks,
    footerText:
      sanitizeString(req.body?.footerText, 200) ||
      '© 2026 Saurabh Portfolio. Built with MERN Stack.',
  };

  const existing = await Settings.findOne();
  let saved;
  if (existing) {
    Object.assign(existing, payload);
    saved = await existing.save();
  } else {
    saved = await Settings.create(payload);
  }

  return res.json({
    success: true,
    data: saved,
  });
}
