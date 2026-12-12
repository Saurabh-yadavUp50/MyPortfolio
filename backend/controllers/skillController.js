import Skill from '../models/Skill.js';
import { isValidObjectId, sanitizeString } from '../utils/sanitize.js';

export async function getSkills(_req, res) {
  const skills = await Skill.find()
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return res.json({
    success: true,
    data: skills,
  });
}

export async function createSkill(req, res) {
  const name = sanitizeString(req.body?.name, 80);
  const category = sanitizeString(req.body?.category, 80);

  if (!name || !category) {
    return res.status(400).json({
      success: false,
      message: 'Skill name and category are required.',
    });
  }

  const skill = await Skill.create({
    name,
    category,
    icon: sanitizeString(req.body?.icon, 60) || 'Sparkles',
    proficiency: sanitizeString(req.body?.proficiency, 40),
    displayOrder: Number.isFinite(Number(req.body?.displayOrder))
      ? Number(req.body.displayOrder)
      : 0,
  });

  return res.status(201).json({
    success: true,
    data: skill,
  });
}

export async function updateSkill(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid skill ID.' });
  }

  const name = sanitizeString(req.body?.name, 80);
  const category = sanitizeString(req.body?.category, 80);

  if (!name || !category) {
    return res.status(400).json({
      success: false,
      message: 'Skill name and category are required.',
    });
  }

  const updated = await Skill.findByIdAndUpdate(
    id,
    {
      name,
      category,
      icon: sanitizeString(req.body?.icon, 60) || 'Sparkles',
      proficiency: sanitizeString(req.body?.proficiency, 40),
      displayOrder: Number.isFinite(Number(req.body?.displayOrder))
        ? Number(req.body.displayOrder)
        : 0,
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Skill not found.' });
  }

  return res.json({
    success: true,
    data: updated,
  });
}

export async function deleteSkill(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid skill ID.' });
  }

  const deleted = await Skill.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Skill not found.' });
  }

  return res.json({
    success: true,
    message: 'Skill deleted.',
  });
}
