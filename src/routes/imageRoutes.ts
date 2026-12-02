import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from 'express';

import { processImage } from '../services/imageService.js';

const imageRouter = Router();

imageRouter.get(
  '/',
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const { filename, width, height } = req.query;

    if (
      typeof filename !== 'string' ||
      typeof width !== 'string' ||
      typeof height !== 'string'
    ) {
      res.status(400).json({
        error: 'filename, width and height are required',
      });
      return;
    }

    const parsedWidth = Number(width);
    const parsedHeight = Number(height);

    try {
      const processedPath = await processImage({
        filename,
        width: parsedWidth,
        height: parsedHeight,
      });

      res.sendFile(processedPath, (error?: Error) => {
        if (!error) {
          return;
        }

        console.error('Image delivery failed:', error);

        if (res.headersSent) {
          next(error);
          return;
        }

        res.status(500).json({
          error: 'Image delivery failed',
        });
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Image processing failed';

      if (message === 'Image not found') {
        res.status(404).json({ error: message });
        return;
      }

      if (
        message === 'Invalid filename' ||
        message === 'Width and height must be positive integers'
      ) {
        res.status(400).json({ error: message });
        return;
      }

      console.error('Image processing failed:', error);

      res.status(500).json({
        error: 'Image processing failed',
      });
    }
  },
);

export default imageRouter;
