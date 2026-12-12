import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../app.js';
import { hasValidImageSignature, hasValidPdfSignature } from '../middleware/uploadMiddleware.js';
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
});
