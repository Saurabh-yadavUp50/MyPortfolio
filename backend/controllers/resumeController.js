import path from 'node:path';
import Resume from '../models/Resume.js';
import { deleteMediaFile, uploadMediaFile } from '../services/storageService.js';

export async function getActiveResume(_req, res) {
  const resume = await Resume.findOne().sort({ uploadedAt: -1 }).lean();
  return res.json({
    success: true,
    data: resume || null,
  });
}

export async function uploadResume(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please attach a PDF resume file.',
    });
  }

  const originalName = path.basename(req.file.originalname || 'Saurabh_Resume.pdf');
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
      uploadedAt: new Date(),
    });
  }

  // Delete old assets ONLY after new upload and DB save succeeded
  for (const old of existingResumes) {
    if (old.publicId && old.publicId !== uploaded.publicId) {
      await deleteMediaFile(old.publicId, 'raw');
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
      await deleteMediaFile(r.publicId, 'raw');
    }
  }

  return res.json({
    success: true,
    message: 'Resume deleted.',
  });
}
