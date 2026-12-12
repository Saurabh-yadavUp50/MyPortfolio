import path from 'node:path';
import Resume from '../models/Resume.js';
import {
  deleteMediaFile,
  inferResourceTypeFromUrl,
  readResumePdfBuffer,
  uploadMediaFile,
} from '../services/storageService.js';

const DOWNLOAD_FILENAME = 'Saurabh_Resume.pdf';

function getAllowedFrameAncestors() {
  return (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

async function sendResumePdf(res, { inline }) {
  const resume = await Resume.findOne().sort({ uploadedAt: -1 }).lean();
  if (!resume) {
    return res.status(404).json({
      success: false,
      message: 'No resume uploaded.',
    });
  }

  const pdf = await readResumePdfBuffer(resume);
  if (!pdf.ok) {
    return res.status(pdf.status).json({
      success: false,
      message: pdf.message,
    });
  }

  if (inline) {
    res.removeHeader('X-Frame-Options');
    const ancestors = ["'self'", ...getAllowedFrameAncestors()];
    res.setHeader(
      'Content-Security-Policy',
      `default-src 'self'; frame-ancestors ${ancestors.join(' ')}`
    );
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Length', String(pdf.buffer.length));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader(
    'Content-Disposition',
    `${inline ? 'inline' : 'attachment'}; filename="${DOWNLOAD_FILENAME}"`
  );

  return res.status(200).send(pdf.buffer);
}

export async function getActiveResume(_req, res) {
  const resume = await Resume.findOne().sort({ uploadedAt: -1 }).lean();
  res.setHeader('Cache-Control', 'no-store');
  return res.json({
    success: true,
    data: resume || null,
  });
}

export async function downloadResume(_req, res) {
  return sendResumePdf(res, { inline: false });
}

export async function previewResume(_req, res) {
  return sendResumePdf(res, { inline: true });
}

export async function uploadResume(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please attach a PDF resume file.',
    });
  }

  const originalName = path.basename(
    String(req.file.originalname || DOWNLOAD_FILENAME).replace(/\\/g, '/')
  );
  const uploaded = await uploadMediaFile(req.file, {
    folder: 'saurabh-portfolio/resumes',
    resourceType: 'raw',
  });

  const existingResumes = await Resume.find().lean();

  let saved;
  if (existingResumes.length > 0) {
    const primary = existingResumes[0];
    saved = await Resume.findByIdAndUpdate(
      primary._id,
      {
        filename: originalName,
        cloudinaryUrl: uploaded.url,
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
        uploadedAt: new Date(),
      },
      { new: true }
    );

    // Enforce single active resume record cleanly
    const extraIds = existingResumes.slice(1).map((r) => r._id);
    if (extraIds.length > 0) {
      await Resume.deleteMany({ _id: { $in: extraIds } });
    }
  } else {
    saved = await Resume.create({
      filename: originalName,
      cloudinaryUrl: uploaded.url,
      publicId: uploaded.publicId,
      resourceType: uploaded.resourceType,
      uploadedAt: new Date(),
    });
  }

  // Delete old assets ONLY after new upload and DB save succeeded
  for (const old of existingResumes) {
    if (old.publicId && old.publicId !== uploaded.publicId) {
      const oldResourceType =
        old.resourceType || inferResourceTypeFromUrl(old.cloudinaryUrl);
      await deleteMediaFile(old.publicId, oldResourceType);
    }
  }

  return res.status(201).json({
    success: true,
    data: saved,
  });
}

export async function deleteResume(_req, res) {
  const resumes = await Resume.find().lean();
  if (resumes.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'No resume uploaded.',
    });
  }

  await Resume.deleteMany({});
  for (const r of resumes) {
    if (r.publicId) {
      const resourceType = r.resourceType || inferResourceTypeFromUrl(r.cloudinaryUrl);
      await deleteMediaFile(r.publicId, resourceType);
    }
  }

  return res.json({
    success: true,
    message: 'Resume deleted.',
  });
}
