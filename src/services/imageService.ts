import sharp from 'sharp';
import path from 'node:path';
import { access, mkdir } from 'node:fs/promises';

const IMAGE_DIRECTORY = path.resolve(process.cwd(), 'images');
const PROCESSED_DIRECTORY = path.resolve(process.cwd(), 'processed');

const processingPromises = new Map<string, Promise<string>>();

export interface ImageRequest {
  filename: string;
  width: number;
  height: number;
}

function isMissingFileError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ENOENT'
  );
}

export async function processImage(request: ImageRequest): Promise<string> {
  const { filename, width, height } = request;

  // Validate filename.
  if (
    !filename ||
    path.basename(filename) !== filename ||
    filename.includes('..')
  ) {
    throw new Error('Invalid filename');
  }

  // Validate dimensions.
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width <= 0 ||
    height <= 0
  ) {
    throw new Error('Width and height must be positive integers');
  }

  const originalPath = path.join(IMAGE_DIRECTORY, filename);

  // Check original image existence.
  try {
    await access(originalPath);
  } catch (error: unknown) {
    if (isMissingFileError(error)) {
      throw new Error('Image not found', { cause: error });
    }

    throw error;
  }

  const extension = path.extname(filename);
  const name = path.basename(filename, extension);

  const processedFilename = `${name}_${width}x${height}${extension}`;
  const processedPath = path.join(PROCESSED_DIRECTORY, processedFilename);

  // Check cache.
  try {
    await access(processedPath);
    return processedPath;
  } catch (error: unknown) {
    if (!isMissingFileError(error)) {
      throw error;
    }
  }

  // Reuse an existing processing operation.
  const existingPromise = processingPromises.get(processedPath);

  if (existingPromise) {
    return existingPromise;
  }

  // Start processing.
  const processingPromise = (async (): Promise<string> => {
    await mkdir(PROCESSED_DIRECTORY, { recursive: true });

    await sharp(originalPath).resize(width, height).toFile(processedPath);

    return processedPath;
  })();

  processingPromises.set(processedPath, processingPromise);

  try {
    return await processingPromise;
  } finally {
    processingPromises.delete(processedPath);
  }
}
