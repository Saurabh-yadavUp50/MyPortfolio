import Education from '../models/Education.js';
import { isValidObjectId, sanitizeString, validateOptionalUrl } from '../utils/sanitize.js';

export async function getEducationList(_req, res) {
  const items = await Education.find()
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();
  return res.json({
    success: true,
    data: items,
  });
}

export async function createEducation(req, res) {
  const degree = sanitizeString(req.body?.degree, 160);
  const institution = sanitizeString(req.body?.institution, 200);
  const startYear = sanitizeString(req.body?.startYear, 20);

  if (!degree || !institution || !startYear) {
    return res.status(400).json({
      success: false,
      message: 'Degree, institution, and start year are required.',
    });
  }

  let logo = '';
  try {
    logo = validateOptionalUrl(req.body?.logo);
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const status = req.body?.status === 'Completed' ? 'Completed' : 'Pursuing';

  const created = await Education.create({
    degree,
    institution,
    university: sanitizeString(req.body?.university, 200),
    startYear,
    endYear: sanitizeString(req.body?.endYear, 20),
    status,
    description: sanitizeString(req.body?.description, 1500),
    logo,
    displayOrder: Number.isFinite(Number(req.body?.displayOrder))
      ? Number(req.body.displayOrder)
      : 0,
  });

  return res.status(201).json({
    success: true,
    data: created,
  });
}

export async function updateEducation(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid education ID.' });
  }

  const degree = sanitizeString(req.body?.degree, 160);
  const institution = sanitizeString(req.body?.institution, 200);
  const startYear = sanitizeString(req.body?.startYear, 20);

  if (!degree || !institution || !startYear) {
    return res.status(400).json({
      success: false,
      message: 'Degree, institution, and start year are required.',
    });
  }

  let logo = '';
  try {
    logo = validateOptionalUrl(req.body?.logo);
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const status = req.body?.status === 'Completed' ? 'Completed' : 'Pursuing';

  const updated = await Education.findByIdAndUpdate(
    id,
    {
      degree,
      institution,
      university: sanitizeString(req.body?.university, 200),
      startYear,
      endYear: sanitizeString(req.body?.endYear, 20),
      status,
      description: sanitizeString(req.body?.description, 1500),
      logo,
      displayOrder: Number.isFinite(Number(req.body?.displayOrder))
        ? Number(req.body.displayOrder)
        : 0,
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    return res.status(404).json({ success: false, message: 'Education record not found.' });
  }

  return res.json({
    success: true,
    data: updated,
  });
}

export async function deleteEducation(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid education ID.' });
  }

  const deleted = await Education.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Education record not found.' });
  }

  return res.json({
    success: true,
    message: 'Education record deleted.',
  });
}
