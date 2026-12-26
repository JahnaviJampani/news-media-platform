import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import app from '../src/app.js';
import { resetArticles } from '../src/data/articleRepository.js';
import { resetUsers } from '../src/data/userRepository.js';
import Article from '../src/models/Article.js';
import User from '../src/models/User.js';
import { clearNewsDataCache } from '../src/services/newsDataService.js';
import {
  resetEmailTransporter,
  setEmailTransporterForTest,
} from '../src/services/emailService.js';

let server;
let baseUrl;

// Send an HTTP request to the test server and return the response details.
async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const data = await response.json();
  return { status: response.status, headers: response.headers, data };
}

// Log in a user and return an Authorization header containing the JWT.
async function loginHeaders(email, password) {
  const login = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return { Authorization: `Bearer ${login.data.token}` };
}

// Group all backend REST API integration tests.
describe('NEWS.MEDIA Backend REST API (in-memory)', () => {
  // Start the Express server on an available port before running the tests.
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  // Close the test server after all test cases have finished.
  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  // Reset in-memory user and article data before each test
  // to prevent data from one test affecting another.
  beforeEach(() => {
    resetUsers();
    resetArticles();
  });

  // Verify that the health endpoint reports the backend's availability
  // and identifies the active in-memory storage.
  it('GET /api/health returns ok status', async () => {
    const res = await request('/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.status, 'ok');
    assert.equal(res.data.storage, 'in-memory');
  });

  // Test reader registration, duplicate registration prevention,
  // login, JWT authentication, current-user retrieval, and logout.
  it('handles register, login, me, and logout with JWT', async () => {
    const reg = await request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Reader',
        email: 'jane@example.com',
        password: 'Password123',
      }),
    });

    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.role, 'user');
    assert.equal(reg.data.token, undefined);

    // Registering with an already-used email should return a conflict.
    const dup = await request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jane Again',
        email: 'jane@example.com',
        password: 'Password123',
      }),
    });
    assert.equal(dup.status, 409);

    // Authenticate the newly registered reader.
    const login = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'jane@example.com',
        password: 'Password123',
      }),
    });

    assert.equal(login.status, 200);
    assert.ok(login.data.token);

    // Verify that login also sets the authentication cookie.
    const setCookie = login.headers.get('set-cookie');
    assert.ok(setCookie && setCookie.includes('token='));

    // Use the JWT to retrieve the authenticated user's profile.
    const me = await request('/auth/me', {
      headers: { Authorization: `Bearer ${login.data.token}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.data.user.email, 'jane@example.com');

    // Verify that logout clears the authentication cookie.
    const logout = await request('/auth/logout', { method: 'POST' });
    assert.equal(logout.status, 200);
    const clearedCookie = logout.headers.get('set-cookie');
    assert.ok(clearedCookie && clearedCookie.includes('token=;'));
  });

  // Verify reader authentication, category retrieval, article feeds,
  // search functionality, article details, and draft visibility.
  it('requires authentication and serves categories, latest/trending/featured feeds, search, and article details', async () => {
    // Article endpoints should reject requests from unauthenticated users.
    const unauth = await request('/articles');
    assert.equal(unauth.status, 401);

    const headers = await loginHeaders('reader@newsmedia.com', 'Reader@1234');

    // Check that the available article categories are returned.
    const cats = await request('/articles/categories', { headers });
    assert.equal(cats.status, 200);
    assert.ok(cats.data.categories.includes('Technology'));
    assert.ok(cats.data.categories.includes('Politics'));

    // Verify latest articles, pagination, and summary-only list responses.
    const latest = await request('/articles?sort=latest&limit=5', { headers });
    assert.equal(latest.status, 200);
    assert.equal(latest.data.articles.length, 5);
    assert.equal(latest.data.articles[0].content, undefined);
    assert.ok(latest.data.pagination.total >= 7);

    // Verify that trending articles are ordered by view count.
    const trending = await request('/articles?sort=trending', { headers });
    assert.equal(trending.status, 200);
    assert.ok(trending.data.articles[0].views >= trending.data.articles[1].views);

    // Ensure that the featured feed contains only featured articles.
    const featured = await request('/articles?featured=true', { headers });
    assert.equal(featured.status, 200);
    assert.ok(featured.data.articles.every((a) => a.isFeatured));

    // Test searching for an article using both category and keyword filters.
    const search = await request('/articles?category=Technology&q=artificial', {
      headers,
    });
    assert.equal(search.status, 200);
    assert.equal(search.data.articles.length, 1);
    assert.equal(search.data.articles[0].id, 'article-2');

    // Verify that the full article content is available on its detail page.
    const detail = await request('/articles/article-2', { headers });
    assert.equal(detail.status, 200);
    assert.ok(detail.data.article.content.length > 0);
    assert.equal(detail.data.article.views, 981);

    // Draft articles should not be accessible through the public article route.
    const draftPublic = await request('/articles/article-8', { headers });
    assert.equal(draftPublic.status, 404);
  });

  // Verify role-based authorization and the admin article management workflow:
  // listing, creation, editing, publishing, and deletion.
  it('enforces admin role and supports full admin article CRUD and publish workflow', async () => {
    // A reader must not be allowed to access admin-only article management.
    const readerLogin = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'reader@newsmedia.com',
        password: 'Reader@1234',
      }),
    });

    const forbidden = await request('/articles/admin/all', {
      headers: { Authorization: `Bearer ${readerLogin.data.token}` },
    });
    assert.equal(forbidden.status, 403);

    // Authenticate as an administrator to test protected management routes.
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@newsmedia.com',
        password: 'Admin@1234',
      }),
    });

    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    // Check the admin article listing and dashboard statistics.
    const allAdmin = await request('/articles/admin/all', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(allAdmin.status, 200);
    assert.equal(allAdmin.data.stats.total, 8);
    assert.equal(allAdmin.data.stats.drafts, 1);

    // Create a new article with Draft status.
    const created = await request('/articles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Breaking Science Discovery',
        summary: 'Scientists announce a major breakthrough.',
        content: 'Detailed report covering the research methodology and results.',
        category: 'Science',
        tags: ['science', 'breakthrough'],
        status: 'Draft',
      }),
    });

    assert.equal(created.status, 201);
    const createdId = created.data.article.id;
    assert.equal(created.data.article.status, 'Draft');

    // Update the newly created article's title and featured status.
    const updated = await request(`/articles/${createdId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        title: 'Updated Science Discovery',
        isFeatured: true,
      }),
    });

    assert.equal(updated.status, 200);
    assert.equal(updated.data.article.title, 'Updated Science Discovery');
    assert.equal(updated.data.article.isFeatured, true);

    // Publish the article and verify that its publication date is assigned.
    const published = await request(`/articles/${createdId}/publish`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'Published' }),
    });

    assert.equal(published.status, 200);
    assert.equal(published.data.article.status, 'Published');
    assert.ok(published.data.article.publishedAt);

    // Delete the article and confirm that it can no longer be retrieved.
    const deleted = await request(`/articles/${createdId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(deleted.status, 200);

    const afterDelete = await request(`/articles/${createdId}`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(afterDelete.status, 404);
  });

  // Verify that articles can be retrieved using their slugs
  // and that invalid article categories are rejected.
  it('supports slug-based article lookup and validates invalid input', async () => {
    const readerHeaders = await loginHeaders(
      'reader@newsmedia.com',
      'Reader@1234'
    );

    // Retrieve an existing article using its URL-friendly slug.
    const bySlug = await request(
      '/articles/how-artificial-intelligence-is-changing-the-way-we-work',
      { headers: readerHeaders }
    );
    assert.equal(bySlug.status, 200);
    assert.equal(bySlug.data.article.id, 'article-2');

    // Authenticate as admin to test article creation validation.
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@newsmedia.com',
        password: 'Admin@1234',
      }),
    });

    // Attempt to create an article with a category that is not supported.
    const invalidCategory = await request('/articles', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminLogin.data.token}`,
      },
      body: JSON.stringify({
        title: 'Invalid Category Test',
        summary: 'Short summary',
        content: 'Full article content',
        category: 'UnknownCategory',
      }),
    });
    assert.equal(invalidCategory.status, 400);
  });

  // Validate the Mongoose User and Article schemas independently
  // of the HTTP API endpoints.
  it('validates Mongoose User and Article schemas cleanly', async () => {
    // A valid user should pass schema validation.
    const validUser = new User({
      name: 'Schema User',
      email: 'schema@example.com',
      password: 'Password123',
    });
    await validUser.validate();

    // Confirm that password data is excluded from serialized user output.
    assert.equal(validUser.toJSON().password, undefined);
    assert.ok(validUser.toJSON().id);

    // An article with an unsupported category should fail validation.
    const invalidArticle = new Article({
      title: 'Missing Fields',
      slug: 'missing-fields',
      summary: 'Summary',
      content: 'Content',
      category: 'NotACategory',
    });
    await assert.rejects(invalidArticle.validate());
  });

  // Test input validation, security response headers, and malformed JSON handling.
  it('enforces input validation, security headers, and malformed JSON handling', async () => {
    // Verify that the configured security headers are present in responses.
    const health = await request('/health');
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(health.headers.get('x-frame-options'), 'DENY');
    assert.equal(health.headers.get('x-powered-by'), null);

    // Invalid email addresses should be rejected during registration.
    const badEmail = await request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Valid Name',
        email: 'not-an-email',
        password: 'Password123',
      }),
    });
    assert.equal(badEmail.status, 400);

    // Malformed JSON should produce the expected client error response.
    const badJson = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(badJson.status, 400);
    assert.equal(badJson.data.message, 'Invalid JSON payload.');

    // Authenticate as admin for the article input validation tests.
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@newsmedia.com',
        password: 'Admin@1234',
      }),
    });

    const adminHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminLogin.data.token}`,
    };

    // Reject image URLs that use unsafe protocols such as javascript:.
    const badImage = await request('/articles', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: 'Bad Image URL',
        summary: 'Summary',
        content: 'Body content',
        category: 'Technology',
        imageUrl: 'javascript:alert(1)',
      }),
    });
    assert.equal(badImage.status, 400);

    // Reject article titles that exceed the configured maximum length.
    const longTitle = await request('/articles', {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        title: 'A'.repeat(151),
        summary: 'Summary',
        content: 'Body content',
        category: 'Technology',
      }),
    });
    assert.equal(longTitle.status, 400);

    // Reject updates that attempt to replace an article title with whitespace.
    const emptyTitleUpdate = await request('/articles/article-1', {
      method: 'PUT',
      headers: adminHeaders,
      body: JSON.stringify({ title: '   ' }),
    });
    assert.equal(emptyTitleUpdate.status, 400);

    // Verify that clients cannot override article view counts through updates.
    const viewOverrideAttempt = await request('/articles/article-1', {
      method: 'PUT',
      headers: adminHeaders,
      body: JSON.stringify({ views: 999999 }),
    });
    assert.equal(viewOverrideAttempt.status, 200);
    assert.equal(viewOverrideAttempt.data.article.views, 1420);
  });

  // Test the live news integration using a mocked external API response.
  // Verify missing API key handling, article mapping, caching, and deduplication.
  it('fetches, caches, and deduplicates live NewsData.io articles', async () => {
    // Save the original fetch function and API key so they can be restored.
    const originalFetch = globalThis.fetch;
    const originalKey = process.env.NEWSDATA_API_KEY;

    // Clear any cached NewsData.io results before starting the test.
    clearNewsDataCache();

    try {
      const readerHeaders = await loginHeaders(
        'reader@newsmedia.com',
        'Reader@1234'
      );

      // Confirm that the live-news endpoint reports a missing API key.
      delete process.env.NEWSDATA_API_KEY;
      const missingKey = await request('/articles/live', {
        headers: readerHeaders,
      });
      assert.equal(missingKey.status, 503);

      // Set a test API key and track calls to the mocked external service.
      process.env.NEWSDATA_API_KEY = 'test-key';
      let externalCalls = 0;

      // Mock fetch for NewsData.io while allowing other requests to use
      // the original fetch implementation.
      globalThis.fetch = async (url, options) => {
        if (String(url).startsWith('https://newsdata.io/')) {
          externalCalls += 1;
          return {
            ok: true,
            status: 200,
            async json() {
              return {
                status: 'success',
                results: [
                  {
                    article_id: 'nd-101',
                    title: 'Live AI Chip Breakthrough Announced',
                    description: 'Engineers unveil next-gen processor.',
                    content: 'ONLY AVAILABLE IN PAID PLANS',
                    image_url: 'https://example.com/chip.jpg',
                    link: 'https://example.com/live-ai-chip',
                    source_name: 'Tech Wire',
                    category: ['technology'],
                    keywords: ['ai', 'chips'],
                    pubDate: '2026-12-16 06:00:00',
                  },
                ],
              };
            },
          };
        }
        return originalFetch(url, options);
      };

      // First request should fetch the external article and insert it locally.
      const firstLive = await request('/articles/live?category=Technology', {
        headers: readerHeaders,
      });
      assert.equal(firstLive.status, 200);
      assert.equal(firstLive.data.articles.length, 1);
      assert.equal(firstLive.data.inserted, 1);
      assert.equal(firstLive.data.cached, false);
      assert.equal(externalCalls, 1);

      // Repeating the same request should use the cache instead of calling
      // NewsData.io again.
      const secondLive = await request('/articles/live?category=Technology', {
        headers: readerHeaders,
      });
      assert.equal(secondLive.status, 200);
      assert.equal(secondLive.data.cached, true);
      assert.equal(secondLive.data.inserted, 0);
      assert.equal(externalCalls, 1);

      // Verify that the stored article detail contains usable content
      // rather than the paid-plan placeholder returned by the API.
      const liveDetail = await request(
        `/articles/${firstLive.data.articles[0].id}`,
        { headers: readerHeaders }
      );
      assert.equal(liveDetail.status, 200);
      assert.ok(
        !liveDetail.data.article.content.includes('ONLY AVAILABLE IN PAID')
      );
      assert.equal(
        liveDetail.data.article.sourceUrl,
        'https://example.com/live-ai-chip'
      );

      // Trigger the admin synchronization endpoint and verify that
      // the already imported article is skipped as a duplicate.
      const adminLogin = await request('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@newsmedia.com',
          password: 'Admin@1234',
        }),
      });

      const syncRes = await request('/articles/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminLogin.data.token}`,
        },
        body: JSON.stringify({ category: 'Technology' }),
      });
      assert.equal(syncRes.status, 200);
      assert.equal(syncRes.data.inserted, 0);
      assert.equal(syncRes.data.skipped, 1);
    } finally {
      // Restore the original fetch function and API key even if an assertion fails.
      globalThis.fetch = originalFetch;

      if (originalKey === undefined) {
        delete process.env.NEWSDATA_API_KEY;
      } else {
        process.env.NEWSDATA_API_KEY = originalKey;
      }

      // Clear cached news data to avoid affecting other tests.
      clearNewsDataCache();
    }
  });

  // Test the forgot-password and reset-password workflow.
  // Verify that reset links use the correct frontend origin for both
  // local development and the deployed application.
  it('handles forgot-password and reset-password for both local and deployment origins', async () => {
    const sentEmails = [];

    // Replace the email transporter with a mock that records outgoing messages.
    setEmailTransporterForTest({
      async sendMail(mailOptions) {
        sentEmails.push(mailOptions);
        return { messageId: 'mock-msg-id' };
      },
    });

    // Preserve the original frontend URL configuration before changing it.
    const originalClientUrl = process.env.CLIENT_URL;
    process.env.CLIENT_URL =
      'http://localhost:5173,https://news-media-platform-1.onrender.com';

    try {
      // Invalid email input should be rejected.
      const invalidEmail = await request('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'not-an-email' }),
      });
      assert.equal(invalidEmail.status, 400);

      // An unknown email should receive a generic success response
      // without sending an email, helping prevent account enumeration.
      const unknownUser = await request('/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'missing@example.com' }),
      });
      assert.equal(unknownUser.status, 200);
      assert.equal(sentEmails.length, 0);

      // 1. Trigger the password-reset flow using the local frontend origin.
      const localReq = await request('/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:5173',
        },
        body: JSON.stringify({ email: 'reader@newsmedia.com' }),
      });
      assert.equal(localReq.status, 200);
      assert.equal(sentEmails.length, 1);
      assert.equal(sentEmails[0].to, 'reader@newsmedia.com');
      assert.ok(
        sentEmails[0].text.includes('http://localhost:5173/reset-password/')
      );

      // 2. Trigger the same flow using the deployed frontend origin.
      const deployReq = await request('/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://news-media-platform-1.onrender.com',
        },
        body: JSON.stringify({ email: 'reader@newsmedia.com' }),
      });
      assert.equal(deployReq.status, 200);
      assert.equal(sentEmails.length, 2);

      // Extract the reset token from the deployment reset link in the email.
      const match = sentEmails[1].text.match(
        /https:\/\/news-media-platform-1\.onrender\.com\/reset-password\/([a-f0-9]+)/
      );
      assert.ok(match, 'Expected deployment reset link with token');
      const token = match[1];

      // A request with an invalid reset token should be rejected.
      const badReset = await request('/auth/reset-password/invalid-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'NewPassword@123' }),
      });
      assert.equal(badReset.status, 400);

      // A valid token should allow the reader to set a new password.
      const okReset = await request(`/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'NewPassword@123' }),
      });
      assert.equal(okReset.status, 200);

      // Reset tokens should be single-use and rejected when replayed.
      const replayReset = await request(`/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: 'AnotherPassword@123' }),
      });
      assert.equal(replayReset.status, 400);

      // Confirm that the old password no longer works.
      const oldLogin = await request('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'reader@newsmedia.com',
          password: 'Reader@1234',
        }),
      });
      assert.equal(oldLogin.status, 401);

      // Confirm that the newly configured password works.
      const newLogin = await request('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'reader@newsmedia.com',
          password: 'NewPassword@123',
        }),
      });
      assert.equal(newLogin.status, 200);
      assert.ok(newLogin.data.token);
    } finally {
      // Restore the original email transporter and frontend URL configuration.
      resetEmailTransporter();

      if (originalClientUrl === undefined) {
        delete process.env.CLIENT_URL;
      } else {
        process.env.CLIENT_URL = originalClientUrl;
      }
    }
  });

  // Verify that password-reset emails can be sent through the Brevo HTTPS API
  // when a Brevo API key is configured.
  it('sends password reset email via Brevo HTTPS API when BREVO_API_KEY is set', async () => {
    // Save the original environment variables and fetch implementation.
    const originalFetch = globalThis.fetch;
    const originalBrevo = process.env.BREVO_API_KEY;
    const originalFrom = process.env.SMTP_FROM;
    const originalClientUrl = process.env.CLIENT_URL;

    // Configure test values for the Brevo email integration.
    process.env.BREVO_API_KEY = 'test-brevo-key';
    process.env.SMTP_FROM = 'NEWS.MEDIA <sender@example.com>';
    process.env.CLIENT_URL = 'https://news-media-platform-1.onrender.com';

    let capturedRequest = null;

    // Mock the Brevo endpoint and capture the outgoing email payload.
    globalThis.fetch = async (url, options = {}) => {
      if (String(url) === 'https://api.brevo.com/v3/smtp/email') {
        capturedRequest = { url, body: JSON.parse(options.body) };

        return new Response(JSON.stringify({ messageId: 'brevo-123' }), {
          status: 201,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return originalFetch(url, options);
    };

    try {
      // Request a password-reset email through the application endpoint.
      const res = await request('/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://news-media-platform-1.onrender.com',
        },
        body: JSON.stringify({ email: 'reader@newsmedia.com' }),
      });

      assert.equal(res.status, 200);
      assert.ok(capturedRequest);

      // Verify the sender, recipient, and deployment reset link in the payload.
      assert.equal(capturedRequest.body.sender.email, 'sender@example.com');
      assert.equal(capturedRequest.body.to[0].email, 'reader@newsmedia.com');
      assert.ok(
        capturedRequest.body.textContent.includes(
          'https://news-media-platform-1.onrender.com/reset-password/'
        )
      );
    } finally {
      // Restore fetch and all environment variables after the test.
      globalThis.fetch = originalFetch;

      if (originalBrevo === undefined) delete process.env.BREVO_API_KEY;
      else process.env.BREVO_API_KEY = originalBrevo;

      if (originalFrom === undefined) delete process.env.SMTP_FROM;
      else process.env.SMTP_FROM = originalFrom;

      if (originalClientUrl === undefined) delete process.env.CLIENT_URL;
      else process.env.CLIENT_URL = originalClientUrl;
    }
  });

  // Verify the alternative password-reset email delivery method:
  // an HTTPS webhook that does not require a third-party email API key.
  it('sends password reset email via HTTPS mail webhook without third-party API key', async () => {
    // Save the original fetch function and environment configuration.
    const originalFetch = globalThis.fetch;
    const originalWebhook = process.env.MAIL_WEBHOOK_URL;
    const originalClientUrl = process.env.CLIENT_URL;

    // Configure the webhook URL and deployed frontend URL for the test.
    process.env.MAIL_WEBHOOK_URL = 'https://script.google.com/macros/s/test-id/exec';
    process.env.CLIENT_URL = 'https://news-media-platform-1.onrender.com';

    let capturedRequest = null;

    // Mock the webhook endpoint and capture the email payload.
    globalThis.fetch = async (url, options = {}) => {
      if (String(url) === 'https://script.google.com/macros/s/test-id/exec') {
        capturedRequest = { url, body: JSON.parse(options.body) };

        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return originalFetch(url, options);
    };

    try {
      // Trigger the forgot-password endpoint using the webhook email service.
      const res = await request('/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'https://news-media-platform-1.onrender.com',
        },
        body: JSON.stringify({ email: 'reader@newsmedia.com' }),
      });

      assert.equal(res.status, 200);
      assert.ok(capturedRequest);

      // Verify the recipient and reset link in the webhook payload.
      assert.equal(capturedRequest.body.to, 'reader@newsmedia.com');
      assert.ok(
        capturedRequest.body.html.includes(
          'https://news-media-platform-1.onrender.com/reset-password/'
        )
      );
    } finally {
      // Restore fetch and the original webhook/frontend configuration.
      globalThis.fetch = originalFetch;

      if (originalWebhook === undefined) delete process.env.MAIL_WEBHOOK_URL;
      else process.env.MAIL_WEBHOOK_URL = originalWebhook;

      if (originalClientUrl === undefined) delete process.env.CLIENT_URL;
      else process.env.CLIENT_URL = originalClientUrl;
    }
  });
});