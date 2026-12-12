import Project from '../models/Project.js';
import { deleteMediaFile, uploadMediaFile } from '../services/storageService.js';
import {
  generateSlug,
  isValidObjectId,
  sanitizeString,
  validateOptionalUrl,
} from '../utils/sanitize.js';

function parseTechnologies(val) {
  if (Array.isArray(val)) {
    return val.map((t) => sanitizeString(String(t), 50)).filter(Boolean);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => sanitizeString(String(t), 50)).filter(Boolean);
        }
      } catch {
        // Fallback to comma-separated
      }
    }
    return trimmed
      .split(',')
      .map((t) => sanitizeString(t, 50))
      .filter(Boolean);
  }
  return [];
}

async function ensureUniqueSlug(baseSlug, excludeId = null) {
  let candidate = baseSlug || `project-${Date.now()}`;
  let counter = 2;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Project.findOne(query).select('_id').lean();
    if (!existing) return candidate;
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }
}

export async function getProjects(req, res) {
  const filter = {};
  if (req.query?.category && req.query.category !== 'All') {
    filter.category = sanitizeString(req.query.category, 80);
  }
  if (req.query?.featured === 'true') {
    filter.featured = true;
  }

  const page = Math.max(1, Number.parseInt(req.query?.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(req.query?.limit, 10) || 50));
  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort({ featured: -1, displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return res.json({
    success: true,
    data: projects,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
}

export async function getProjectBySlug(req, res) {
  const slug = sanitizeString(req.params.slug, 180).toLowerCase();
  const project = await Project.findOne({ slug }).lean();

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found.',
    });
  }

  return res.json({
    success: true,
    data: project,
  });
}

export async function createProject(req, res) {
  const title = sanitizeString(req.body?.title, 160);
  const shortDescription = sanitizeString(req.body?.shortDescription, 400);

  if (!title || !shortDescription) {
    return res.status(400).json({
      success: false,
      message: 'Project title and short description are required.',
    });
  }

  let githubUrl = '';
  let liveUrl = '';
  try {
    githubUrl = validateOptionalUrl(req.body?.githubUrl);
    liveUrl = validateOptionalUrl(req.body?.liveUrl);
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const slug = await ensureUniqueSlug(generateSlug(req.body?.slug || title));

  let image = { url: '', publicId: '' };
  if (req.file) {
    const uploaded = await uploadMediaFile(req.file, {
      folder: 'saurabh-portfolio/projects',
      resourceType: 'image',
    });
    image = { url: uploaded.url, publicId: uploaded.publicId };
  }

  const created = await Project.create({
    title,
    slug,
    shortDescription,
    description: sanitizeString(req.body?.description, 4000),
    image,
    technologies: parseTechnologies(req.body?.technologies),
    githubUrl,
    liveUrl,
    category: sanitizeString(req.body?.category, 80) || 'Data Analytics',
    featured: req.body?.featured === 'true' || req.body?.featured === true,
    displayOrder: Number.isFinite(Number(req.body?.displayOrder))
      ? Number(req.body.displayOrder)
      : 0,
  });

  return res.status(201).json({
    success: true,
    data: created,
  });
}

export async function updateProject(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid project ID.' });
  }

  const existing = await Project.findById(id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Project not found.' });
  }

  const title = sanitizeString(req.body?.title, 160);
  const shortDescription = sanitizeString(req.body?.shortDescription, 400);

  if (!title || !shortDescription) {
    return res.status(400).json({
      success: false,
      message: 'Project title and short description are required.',
    });
  }

  let githubUrl = '';
  let liveUrl = '';
  try {
    githubUrl = validateOptionalUrl(req.body?.githubUrl);
    liveUrl = validateOptionalUrl(req.body?.liveUrl);
  } catch (err) {
    return res.status(400).json({ success: false, message: err.message });
  }

  const slug = await ensureUniqueSlug(generateSlug(req.body?.slug || title), id);
  const previousPublicId = existing.image?.publicId || '';
  let nextImage = existing.image || { url: '', publicId: '' };

  if (req.file) {
    const uploaded = await uploadMediaFile(req.file, {
      folder: 'saurabh-portfolio/projects',
      resourceType: 'image',
    });
    nextImage = { url: uploaded.url, publicId: uploaded.publicId };
  } else if (req.body?.removeImage === 'true' || req.body?.removeImage === true) {
    nextImage = { url: '', publicId: '' };
  }

  existing.title = title;
  existing.slug = slug;
  existing.shortDescription = shortDescription;
  existing.description = sanitizeString(req.body?.description, 4000);
  existing.image = nextImage;
  existing.technologies = parseTechnologies(req.body?.technologies);
  existing.githubUrl = githubUrl;
  existing.liveUrl = liveUrl;
  existing.category = sanitizeString(req.body?.category, 80) || 'Data Analytics';
  existing.featured = req.body?.featured === 'true' || req.body?.featured === true;
  existing.displayOrder = Number.isFinite(Number(req.body?.displayOrder))
    ? Number(req.body.displayOrder)
    : 0;

  const updated = await existing.save();

  if (
    previousPublicId &&
    previousPublicId !== nextImage.publicId &&
    (req.file || req.body?.removeImage === 'true' || req.body?.removeImage === true)
  ) {
    await deleteMediaFile(previousPublicId, 'image');
  }

  return res.json({
    success: true,
    data: updated,
  });
}

export async function deleteProject(req, res) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: 'Invalid project ID.' });
  }

  const deleted = await Project.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Project not found.' });
  }

  if (deleted.image?.publicId) {
    await deleteMediaFile(deleted.image.publicId, 'image');
  }

  return res.json({
    success: true,
    message: 'Project deleted.',
  });
}
