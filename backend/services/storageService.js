import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cloudinary, configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import { hasValidPdfSignature } from '../middleware/uploadMiddleware.js';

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
  const ext = path.extname(String(originalname || '').replace(/\\/g, '/')).toLowerCase();
  return ['.jpg', '.jpeg', '.png', '.webp', '.pdf'].includes(ext) ? ext : '';
}

function buildSafeStem(originalname, fallback = 'file') {
  const normalized = String(originalname || fallback).replace(/\\/g, '/');
  const base = path.basename(normalized, path.extname(normalized));
  const cleaned = base
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

export function inferResourceTypeFromUrl(url, fallback = 'raw') {
  if (typeof url !== 'string') return fallback;
  if (url.includes('/image/upload/')) return 'image';
  if (url.includes('/raw/upload/')) return 'raw';
  return fallback;
}

export function resolveCloudinaryAssetMetadata(
  result,
  { fallbackResourceType = 'image', expectedExt = '' } = {}
) {
  const actualResourceType = result?.resource_type || fallbackResourceType;
  let publicId = result?.public_id || '';
  let url = result?.secure_url || result?.url || '';

  if (actualResourceType === 'image') {
    // For Cloudinary 'image' assets (including PDFs stored under resource_type: 'image'),
    // public_id must not have the extension appended; preserve Cloudinary's PDF delivery URL.
    if (expectedExt && publicId.toLowerCase().endsWith(expectedExt.toLowerCase())) {
      publicId = publicId.slice(0, -expectedExt.length);
    }
    if (!url && publicId) {
      url = cloudinary.url(publicId, {
        resource_type: 'image',
        format: result?.format || expectedExt.replace(/^\./, '') || undefined,
        secure: true,
      });
    }
  }

  return {
    url,
    publicId,
    resourceType: actualResourceType,
  };
}

export async function uploadMediaFile(file, { folder = 'saurabh-portfolio', resourceType = 'image' } = {}) {
  const ext = getExtension(file.mimetype, file.originalname);

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    const uploadOptions = {
      folder,
      resource_type: resourceType,
      use_filename: false,
      unique_filename: true,
    };

    // Cloudinary raw assets require the extension inside public_id so secure_url ends with .pdf.
    if (resourceType === 'raw' && ext) {
      const stem = buildSafeStem(file.originalname, 'resume');
      const suffix = crypto.randomBytes(6).toString('hex');
      uploadOptions.public_id = `${stem}_${suffix}${ext}`;
      uploadOptions.unique_filename = false;
    }

    let result = await uploadBufferToCloudinary(file.buffer, uploadOptions);
    const actualResourceType = result?.resource_type || resourceType;

    // If Cloudinary stored a raw asset without the expected extension in public_id,
    // rename the newly uploaded asset on Cloudinary rather than mutating the URL string.
    if (
      actualResourceType === 'raw' &&
      ext &&
      result?.public_id &&
      !result.public_id.toLowerCase().endsWith(ext.toLowerCase())
    ) {
      result = await cloudinary.uploader.rename(
        result.public_id,
        `${result.public_id}${ext}`,
        { resource_type: 'raw', overwrite: false }
      );
    }

    const normalized = resolveCloudinaryAssetMetadata(result, {
      fallbackResourceType: resourceType,
      expectedExt: ext,
    });

    return {
      ...normalized,
      storage: 'cloudinary',
    };
  }

  // Safe local fallback for development before Cloudinary keys are configured
  const subDir = resourceType === 'raw' ? 'resumes' : 'images';
  const targetDir = path.join(LOCAL_UPLOADS_DIR, subDir);
  await fs.mkdir(targetDir, { recursive: true });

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

export async function readResumePdfBuffer(resume) {
  if (!resume?.cloudinaryUrl) {
    return { ok: false, status: 404, message: 'No active resume uploaded.' };
  }

  let buffer;

  if (resume.publicId?.startsWith('local:') || resume.cloudinaryUrl.startsWith('/uploads/')) {
    const rel = resume.publicId?.startsWith('local:')
      ? resume.publicId.replace(/^local:/, '')
      : resume.cloudinaryUrl.replace(/^\/uploads\//, '');
    const resolved = path.resolve(LOCAL_UPLOADS_DIR, rel);
    if (!resolved.startsWith(LOCAL_UPLOADS_DIR + path.sep) && resolved !== LOCAL_UPLOADS_DIR) {
      return { ok: false, status: 400, message: 'Invalid local resume path.' };
    }
    try {
      buffer = await fs.readFile(resolved);
    } catch {
      return { ok: false, status: 404, message: 'Resume file not found on server.' };
    }
  } else {
    let parsedUrl;
    try {
      parsedUrl = new URL(resume.cloudinaryUrl);
    } catch {
      return { ok: false, status: 400, message: 'Invalid stored resume URL.' };
    }

    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      return { ok: false, status: 400, message: 'Unsupported resume URL protocol.' };
    }

    let upstream;
    try {
      upstream = await fetch(parsedUrl.toString(), {
        signal: AbortSignal.timeout(20000),
      });
    } catch {
      return { ok: false, status: 502, message: 'Unable to reach resume storage.' };
    }

    if (!upstream.ok) {
      return {
        ok: false,
        status: upstream.status === 404 ? 404 : 502,
        message: 'Failed to retrieve resume PDF from storage.',
      };
    }

    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    if (contentType.includes('text/html') || contentType.includes('application/json')) {
      return {
        ok: false,
        status: 502,
        message: 'Storage returned a non-PDF response.',
      };
    }

    buffer = Buffer.from(await upstream.arrayBuffer());
  }

  if (!hasValidPdfSignature(buffer)) {
    return {
      ok: false,
      status: 502,
      message: 'Stored resume asset is not a valid PDF document.',
    };
  }

  return { ok: true, buffer };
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
