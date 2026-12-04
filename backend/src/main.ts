
import { timingSafeEqual } from 'node:crypto';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const key = process.env.EDGE_API_KEY;
  if (!key || key.length < 32) throw new Error('EDGE_API_KEY must contain at least 32 characters');
  const expected = Buffer.from(key);
  app.use((req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) => {
    const supplied = Buffer.from(req.get('x-api-key') ?? '');
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3001, '127.0.0.1');
}

bootstrap();
