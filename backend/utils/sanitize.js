import mongoose from 'mongoose';
import validator from 'validator';

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export function sanitizeString(value, maxLength = 2000) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export function validateOptionalUrl(url) {
  if (!url || typeof url !== 'string' || !url.trim()) return '';
  const trimmed = url.trim();
  if (!validator.isURL(trimmed, { protocols: ['http', 'https'], require_protocol: true })) {
    throw new Error(`Invalid URL: "${trimmed}". Must start with http:// or https://`);
  }
  return trimmed;
}

export function sanitizeSocialLinks(links = {}) {
  if (!links || typeof links !== 'object') return {};
  const allowedKeys = ['github', 'linkedin', 'twitter', 'instagram', 'kaggle'];
  const sanitized = {};
  for (const key of allowedKeys) {
    sanitized[key] = validateOptionalUrl(links[key] || '');
  }
  return sanitized;
}

export function generateSlug(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
