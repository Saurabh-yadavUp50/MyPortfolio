import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../app.js';
import { hasValidImageSignature, hasValidPdfSignature } from '../middleware/uploadMiddleware.js';
import About from '../models/About.js';
import Education from '../models/Education.js';
import Profile from '../models/Profile.js';
import Project from '../models/Project.js';
import Resume from '../models/Resume.js';
import Settings from '../models/Settings.js';
import Skill from '../models/Skill.js';
import {
  inferResourceTypeFromUrl,
  resolveCloudinaryAssetMetadata,
} from '../services/storageService.js';
import { generateSlug, sanitizeSocialLinks, validateOptionalUrl } from '../utils/sanitize.js';
import { signAdminToken, verifyAdminToken } from '../utils/token.js';

describe('Backend Security, Validation & API Guards', () => {
  let server;
  let baseUrl;

  before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret_minimum_16_chars_12345';
    process.env.NODE_ENV = 'test';
    const app = createApp();
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns 200 ok', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/non-existent-endpoint`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
  });

  it('enforces 401 authentication on all protected admin routes', async () => {
    const protectedEndpoints = [
      ['GET', '/api/auth/me'],
      ['PUT', '/api/profile'],
      ['PUT', '/api/about'],
      ['POST', '/api/education'],
      ['DELETE', '/api/education/507f1f77bcf86cd799439011'],
      ['POST', '/api/skills'],
      ['DELETE', '/api/skills/507f1f77bcf86cd799439011'],
      ['POST', '/api/projects'],
      ['DELETE', '/api/projects/507f1f77bcf86cd799439011'],
      ['POST', '/api/resume'],
      ['DELETE', '/api/resume'],
      ['GET', '/api/messages'],
      ['PATCH', '/api/messages/507f1f77bcf86cd799439011/read'],
      ['DELETE', '/api/messages/507f1f77bcf86cd799439011'],
      ['PUT', '/api/settings'],
    ];

    for (const [method, endpoint] of protectedEndpoints) {
      const res = await fetch(`${baseUrl}${endpoint}`, { method });
      assert.equal(
        res.status,
        401,
        `Expected 401 for unauthenticated ${method} ${endpoint}, got ${res.status}`
      );
    }
  });

  it('validates JWT signing and verification without exposing passwordHash', () => {
    const token = signAdminToken({
      _id: '507f1f77bcf86cd799439011',
      email: 'admin@example.com',
      role: 'admin',
    });
    const decoded = verifyAdminToken(token);
    assert.equal(decoded.sub, '507f1f77bcf86cd799439011');
    assert.equal(decoded.email, 'admin@example.com');
    assert.equal(decoded.role, 'admin');
    assert.equal(decoded.passwordHash, undefined);
  });

  it('validates magic-byte file signatures for images and PDFs', () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const validJpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const validPdf = Buffer.from('%PDF-1.7 sample');
    const spoofed = Buffer.from('<script>alert(1)</script>');

    assert.equal(hasValidImageSignature(validPng), true);
    assert.equal(hasValidImageSignature(validJpeg), true);
    assert.equal(hasValidImageSignature(spoofed), false);
    assert.equal(hasValidPdfSignature(validPdf), true);
    assert.equal(hasValidPdfSignature(spoofed), false);
  });

  it('sanitizes URLs and generates clean project slugs', () => {
    assert.equal(generateSlug('Sales & KPI Analytics Dashboard!'), 'sales-kpi-analytics-dashboard');
    assert.equal(validateOptionalUrl('https://github.com/saurabh'), 'https://github.com/saurabh');
    assert.throws(() => validateOptionalUrl('javascript:alert(1)'));

    const socials = sanitizeSocialLinks({
      github: 'https://github.com/saurabh',
      linkedin: '',
    });
    assert.equal(socials.github, 'https://github.com/saurabh');
    assert.equal(socials.linkedin, '');
  });

  it('normalizes Cloudinary raw vs image PDF metadata without corrupting publicId', () => {
    const rawMeta = resolveCloudinaryAssetMetadata(
      {
        resource_type: 'raw',
        public_id: 'saurabh-portfolio/resumes/Saurabh_Resume_abc123.pdf',
        secure_url:
          'https://res.cloudinary.com/demo/raw/upload/v1/saurabh-portfolio/resumes/Saurabh_Resume_abc123.pdf',
      },
      { fallbackResourceType: 'raw', expectedExt: '.pdf' }
    );
    assert.equal(rawMeta.resourceType, 'raw');
    assert.equal(rawMeta.publicId, 'saurabh-portfolio/resumes/Saurabh_Resume_abc123.pdf');
    assert.ok(rawMeta.url.endsWith('.pdf'));

    const imageMeta = resolveCloudinaryAssetMetadata(
      {
        resource_type: 'image',
        format: 'pdf',
        public_id: 'saurabh-portfolio/resumes/xyz789',
        secure_url:
          'https://res.cloudinary.com/demo/image/upload/v1/saurabh-portfolio/resumes/xyz789.pdf',
      },
      { fallbackResourceType: 'image', expectedExt: '.pdf' }
    );
    assert.equal(imageMeta.resourceType, 'image');
    assert.equal(imageMeta.publicId, 'saurabh-portfolio/resumes/xyz789');
    assert.equal(
      imageMeta.url,
      'https://res.cloudinary.com/demo/image/upload/v1/saurabh-portfolio/resumes/xyz789.pdf'
    );

    assert.equal(
      inferResourceTypeFromUrl('https://res.cloudinary.com/demo/image/upload/v1/a.pdf'),
      'image'
    );
    assert.equal(
      inferResourceTypeFromUrl('https://res.cloudinary.com/demo/raw/upload/v1/a'),
      'raw'
    );
  });

  it('serves PDF download and inline preview headers and rejects non-PDF responses', async () => {
    const samplePdf = Buffer.from('%PDF-1.5\n%sample valid pdf bytes\n%%EOF');
    let upstreamMode = 'pdf';

    const mockUpstream = http.createServer((_req, res) => {
      if (upstreamMode === 'pdf') {
        // Simulate existing Cloudinary raw asset returning application/octet-stream without .pdf
        res.writeHead(200, {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': 'attachment; filename="wwyfqb4ydwlb86yfu5le"',
        });
        res.end(samplePdf);
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<html>Not a PDF</html>');
      }
    });

    await new Promise((resolve) => mockUpstream.listen(0, '127.0.0.1', resolve));
    const upstreamUrl = `http://127.0.0.1:${mockUpstream.address().port}/raw/upload/wwyfqb4ydwlb86yfu5le`;

    const origFindOne = Resume.findOne;
    Resume.findOne = () => ({
      sort: () => ({
        lean: async () => ({
          _id: '507f1f77bcf86cd799439011',
          filename: 'Saurabh_resume_DATA.pdf',
          cloudinaryUrl: upstreamUrl,
          publicId: 'saurabh-portfolio/resumes/wwyfqb4ydwlb86yfu5le',
          resourceType: 'raw',
        }),
      }),
    });

    try {
      const downloadRes = await fetch(`${baseUrl}/api/resume/download`);
      assert.equal(downloadRes.status, 200);
      assert.equal(downloadRes.headers.get('content-type'), 'application/pdf');
      assert.equal(
        downloadRes.headers.get('content-disposition'),
        'attachment; filename="Saurabh_Resume.pdf"'
      );
      const downloadedBuf = Buffer.from(await downloadRes.arrayBuffer());
      assert.deepEqual(downloadedBuf, samplePdf);

      const previewRes = await fetch(`${baseUrl}/api/resume/preview`);
      assert.equal(previewRes.status, 200);
      assert.equal(previewRes.headers.get('content-type'), 'application/pdf');
      assert.equal(
        previewRes.headers.get('content-disposition'),
        'inline; filename="Saurabh_Resume.pdf"'
      );
      assert.equal(previewRes.headers.get('x-frame-options'), null);
      assert.ok(previewRes.headers.get('content-security-policy')?.includes('frame-ancestors'));

      upstreamMode = 'html';
      const badRes = await fetch(`${baseUrl}/api/resume/download`);
      assert.equal(badRes.status, 502);
      assert.notEqual(badRes.headers.get('content-type'), 'application/pdf');
    } finally {
      Resume.findOne = origFindOne;
      await new Promise((resolve) => mockUpstream.close(resolve));
    }
  });

  it('GET /api/portfolio returns aggregated portfolio sections in one request', async () => {
    const orig = {
      profile: Profile.findOne,
      about: About.findOne,
      education: Education.find,
      skills: Skill.find,
      projects: Project.find,
      resume: Resume.findOne,
      settings: Settings.findOne,
    };

    Profile.findOne = () => ({ lean: async () => ({ name: 'Saurabh' }) });
    About.findOne = () => ({ lean: async () => ({ heading: 'About' }) });
    Education.find = () => ({ sort: () => ({ lean: async () => [{ degree: 'BCA' }] }) });
    Skill.find = () => ({ sort: () => ({ lean: async () => [{ name: 'SQL' }] }) });
    Project.find = () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) });
    Resume.findOne = () => ({ sort: () => ({ lean: async () => null }) });
    Settings.findOne = () => ({ lean: async () => ({ footerText: 'Footer' }) });

    try {
      const res = await fetch(`${baseUrl}/api/portfolio`);
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.success, true);
      assert.equal(body.data.profile.name, 'Saurabh');
      assert.equal(body.data.about.heading, 'About');
      assert.equal(body.data.education.length, 1);
      assert.equal(body.data.skills.length, 1);
      assert.deepEqual(body.data.projects, []);
      assert.equal(body.data.settings.footerText, 'Footer');
    } finally {
      Profile.findOne = orig.profile;
      About.findOne = orig.about;
      Education.find = orig.education;
      Skill.find = orig.skills;
      Project.find = orig.projects;
      Resume.findOne = orig.resume;
      Settings.findOne = orig.settings;
    }
  });
});
