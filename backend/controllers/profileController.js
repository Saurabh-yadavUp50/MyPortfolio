import Profile from '../models/Profile.js';
import { deleteMediaFile, uploadMediaFile } from '../services/storageService.js';
import { sanitizeSocialLinks, sanitizeString } from '../utils/sanitize.js';

function parseArrayField(val) {
  if (Array.isArray(val)) {
    return val.map((item) => sanitizeString(String(item), 80)).filter(Boolean);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => sanitizeString(String(item), 80)).filter(Boolean);
        }
      } catch {
        // Fallback to comma-separated
      }
    }
    return trimmed
      .split(',')
      .map((s) => sanitizeString(s, 80))
      .filter(Boolean);
  }
  return [];
}

function parseSocialLinks(val) {
  if (!val) return {};
  if (typeof val === 'string') {
    try {
      return sanitizeSocialLinks(JSON.parse(val));
    } catch {
      return {};
    }
  }
  return sanitizeSocialLinks(val);
}

export async function getProfile(_req, res) {
  const profile = await Profile.findOne().lean();
  return res.json({
    success: true,
    data: profile || null,
  });
}

export async function updateProfile(req, res) {
  const name = sanitizeString(req.body?.name, 100);
  if (!name) {
    return res.status(400).json({
      success: false,
      message: 'Profile name is required.',
    });
  }

  let socialLinks;
  try {
    socialLinks = parseSocialLinks(req.body?.socialLinks);
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const existing = await Profile.findOne();
  const previousPublicId = existing?.profileImage?.publicId || '';

  let nextProfileImage = existing?.profileImage || { url: '', publicId: '' };

  if (req.file) {
    const uploaded = await uploadMediaFile(req.file, {
      folder: 'saurabh-portfolio/profile',
      resourceType: 'image',
    });
    nextProfileImage = {
      url: uploaded.url,
      publicId: uploaded.publicId,
    };
  } else if (req.body?.removeImage === 'true' || req.body?.removeImage === true) {
    nextProfileImage = { url: '', publicId: '' };
  }

  const updatePayload = {
    name,
    greeting: sanitizeString(req.body?.greeting, 140) || `Hello, I'm ${name}`,
    headline: sanitizeString(req.body?.headline, 300),
    introduction: sanitizeString(req.body?.introduction, 1500),
    animatedRoles: parseArrayField(req.body?.animatedRoles),
    socialLinks,
    profileImage: nextProfileImage,
  };

  let saved;
  if (existing) {
    Object.assign(existing, updatePayload);
    saved = await existing.save();
  } else {
    saved = await Profile.create(updatePayload);
  }

  // Delete old asset only after new save succeeded
  if (
    previousPublicId &&
    previousPublicId !== nextProfileImage.publicId &&
    (req.file || req.body?.removeImage === 'true' || req.body?.removeImage === true)
  ) {
    await deleteMediaFile(previousPublicId, 'image');
  }

  return res.json({
    success: true,
    data: saved,
  });
}
