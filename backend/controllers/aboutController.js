import About from '../models/About.js';
import { sanitizeString } from '../utils/sanitize.js';

export async function getAbout(_req, res) {
  const about = await About.findOne().lean();
  return res.json({
    success: true,
    data: about || null,
  });
}

export async function updateAbout(req, res) {
  const heading = sanitizeString(req.body?.heading, 200);
  if (!heading) {
    return res.status(400).json({
      success: false,
      message: 'About heading is required.',
    });
  }

  const rawInterests = req.body?.interests;
  let interests = [];
  if (Array.isArray(rawInterests)) {
    interests = rawInterests.map((i) => sanitizeString(String(i), 80)).filter(Boolean);
  } else if (typeof rawInterests === 'string') {
    interests = rawInterests
      .split(',')
      .map((i) => sanitizeString(i, 80))
      .filter(Boolean);
  }

  const payload = {
    heading,
    description: sanitizeString(req.body?.description, 2500),
    objective: sanitizeString(req.body?.objective, 1500),
    learningJourney: sanitizeString(req.body?.learningJourney, 1500),
    interests,
  };

  const existing = await About.findOne();
  let saved;
  if (existing) {
    Object.assign(existing, payload);
    saved = await existing.save();
  } else {
    saved = await About.create(payload);
  }

  return res.json({
    success: true,
    data: saved,
  });
}
