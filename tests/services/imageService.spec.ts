import { processImage } from '../../src/services/imageService.js';
import { access } from 'node:fs/promises';
import path from 'node:path';

const PROCESSED_DIRECTORY = path.resolve(process.cwd(), 'processed');

describe('Image Service', () => {
  const validRequest = {
    filename: 'fjord.jpg',
    width: 300,
    height: 200,
  };

  const expectedPath = path.join(PROCESSED_DIRECTORY, 'fjord_300x200.jpg');

  it('should resize a valid image', async () => {
    const result = await processImage(validRequest);

    expect(result).toBe(expectedPath);
    await expectAsync(access(result)).toBeResolved();
  });

  it('should reuse an existing cached image', async () => {
    const firstResult = await processImage(validRequest);
    const secondResult = await processImage(validRequest);

    expect(secondResult).toBe(firstResult);
  });

  it('should reject a missing image', async () => {
    await expectAsync(
      processImage({
        filename: 'missing.jpg',
        width: 300,
        height: 200,
      }),
    ).toBeRejectedWithError('Image not found');
  });

  it('should reject an invalid filename', async () => {
    await expectAsync(
      processImage({
        filename: '../secret.jpg',
        width: 300,
        height: 200,
      }),
    ).toBeRejectedWithError('Invalid filename');
  });

  it('should reject zero dimensions', async () => {
    await expectAsync(
      processImage({
        filename: 'fjord.jpg',
        width: 0,
        height: 200,
      }),
    ).toBeRejectedWithError('Width and height must be positive integers');
  });

  it('should reject negative dimensions', async () => {
    await expectAsync(
      processImage({
        filename: 'fjord.jpg',
        width: 300,
        height: -200,
      }),
    ).toBeRejectedWithError('Width and height must be positive integers');
  });

  it('should reject non-integer dimensions', async () => {
    await expectAsync(
      processImage({
        filename: 'fjord.jpg',
        width: 300.5,
        height: 200,
      }),
    ).toBeRejectedWithError('Width and height must be positive integers');
  });

  it('should handle concurrent requests for the same image', async () => {
    const request = {
      filename: 'fjord.jpg',
      width: 317,
      height: 213,
    };

    const results = await Promise.all([
      processImage(request),
      processImage(request),
      processImage(request),
    ]);

    expect(results[0]).toBe(results[1]);
    expect(results[1]).toBe(results[2]);

    await expectAsync(access(results[0])).toBeResolved();
  });
});
