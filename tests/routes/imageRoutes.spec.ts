import request from 'supertest';
import app from '../../src/app.js';

describe('Image Routes', () => {
  it('should return a resized image for valid parameters', async () => {
    const response = await request(app).get('/api/images').query({
      filename: 'fjord.jpg',
      width: 300,
      height: 200,
    });

    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toContain('image/jpeg');
  });

  it('should return 400 when required parameters are missing', async () => {
    const response = await request(app)
      .get('/api/images')
      .query({ filename: 'fjord.jpg', width: 300 });

    expect(response.status).toBe(400);
  });

  it('should return 400 for non-numeric dimensions', async () => {
    const response = await request(app).get('/api/images').query({
      filename: 'fjord.jpg',
      width: 'abc',
      height: 200,
    });

    expect(response.status).toBe(400);
  });

  it('should return 400 for zero dimensions', async () => {
    const response = await request(app).get('/api/images').query({
      filename: 'fjord.jpg',
      width: 0,
      height: 200,
    });

    expect(response.status).toBe(400);
  });

  it('should return 404 when the image does not exist', async () => {
    const response = await request(app).get('/api/images').query({
      filename: 'missing.jpg',
      width: 300,
      height: 200,
    });

    expect(response.status).toBe(404);
  });

  it('should return 400 for an invalid filename', async () => {
    const response = await request(app).get('/api/images').query({
      filename: '../secret.jpg',
      width: 300,
      height: 200,
    });

    expect(response.status).toBe(400);
  });
});
