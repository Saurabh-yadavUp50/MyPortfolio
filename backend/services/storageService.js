import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cloudinary, configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../uploads');

function uploadBufferToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });
}

function getExtension(mimetype, originalname) {
  if (mimetype === 'application/pdf') return '.pdf';
  if (mimetype === 'image/png') return '.png';
  if (mimetype === 'image/webp') return '.webp';
  if (mimetype === 'image/jpeg') return '.jpg';
  const ext = path.extname(originalname || '').toLowerCase();
  return ['.jpg', '.jpeg', '.png', '.webp', '.pdf'].includes(ext) ? ext : '';
}

export async function uploadMediaFile(file, { folder = 'saurabh-portfolio', resourceType = 'image' } = {}) {
  if (isCloudinaryConfigured()) {
    configureCloudinary();
    const result = await uploadBufferToCloudinary(file.buffer, {
      folder,
      resource_type: resourceType,
      use_filename: false,
      unique_filename: true,
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType,
      storage: 'cloudinary',
    };
  }

  // Safe local fallback for development before Cloudinary keys are configured
  const subDir = resourceType === 'raw' ? 'resumes' : 'images';
  const targetDir = path.join(LOCAL_UPLOADS_DIR, subDir);
  await fs.mkdir(targetDir, { recursive: true });

  const ext = getExtension(file.mimetype, file.originalname);
  const safeName = `${crypto.randomUUID()}${ext}`;
  const fullPath = path.join(targetDir, safeName);
  await fs.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${subDir}/${safeName}`,
    publicId: `local:${subDir}/${safeName}`,
    resourceType,
    storage: 'local',
  };
}

export async function deleteMediaFile(publicId, resourceType = 'image') {
  if (!publicId) return;

  if (publicId.startsWith('local:')) {
    const rel = publicId.replace(/^local:/, '');
    const resolved = path.resolve(LOCAL_UPLOADS_DIR, rel);
    if (!resolved.startsWith(LOCAL_UPLOADS_DIR)) return;
    await fs.unlink(resolved).catch(() => {});
    return;
  }

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    await cloudinary.uploader
      .destroy(publicId, { resource_type: resourceType })
      .catch((err) => {
        console.warn('[Cloudinary Delete Warning]', err?.message);
      });
  }
}
