import multer from 'multer';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const ALLOWED_PDF_MIME = new Set(['application/pdf']);

export function hasValidImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  // JPEG: FF D8 FF
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  // WEBP: RIFF....WEBP
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  return isJpeg || isPng || isWebp;
}

export function hasValidPdfSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
}

const memoryStorage = multer.memoryStorage();

export const uploadImage = multer({
  storage: memoryStorage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      return cb(new Error('Invalid image format. Only JPG, PNG, and WEBP files are allowed.'));
    }
    cb(null, true);
  },
});

export const uploadPdf = multer({
  storage: memoryStorage,
  limits: {
    fileSize: Number(process.env.RESUME_MAX_BYTES || 5 * 1024 * 1024),
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_PDF_MIME.has(file.mimetype)) {
      return cb(new Error('Invalid resume format. Only PDF files are allowed.'));
    }
    cb(null, true);
  },
});

export function verifyImageFileSignature(req, res, next) {
  if (!req.file) return next();
  if (!hasValidImageSignature(req.file.buffer)) {
    return res.status(400).json({
      success: false,
      message: 'File signature mismatch: uploaded file is not a valid JPG, PNG, or WEBP image.',
    });
  }
  next();
}

export function verifyPdfFileSignature(req, res, next) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please select a PDF file to upload.',
    });
  }
  if (!hasValidPdfSignature(req.file.buffer)) {
    return res.status(400).json({
      success: false,
      message: 'File signature mismatch: uploaded file is not a valid PDF document.',
    });
  }
  next();
}
