import express, { type Express } from 'express';
import imageRouter from './routes/imageRoutes.js';

const app: Express = express();

app.use(express.json());

app.get('/', (_req, res) => {
  res.status(200).json({
    message: 'Image Processing API',
  });
});

app.use('/api/images', imageRouter);

export default app;
