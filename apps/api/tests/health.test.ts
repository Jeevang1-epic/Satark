import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('GET /api/v1/health', () => {
  const app = createApp();

  it('should return 200 with standard response envelope', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('data');
    expect(response.body).toHaveProperty('meta');

    expect(response.body.data.status).toBe('ok');
    expect(response.body.data.version).toBe('0.1.0');
    expect(response.body.data.services).toBeDefined();

    expect(response.body.meta.requestId).toMatch(/^req_/);
    expect(response.headers['x-request-id']).toBe(response.body.meta.requestId);
  });
});
