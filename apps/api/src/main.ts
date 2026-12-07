import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable automatic validation of incoming requests
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // Strip properties that aren't in the DTO
    transform: true,
  }));

  app.enableCors(); // Allow the Next.js frontend to talk to us
  
  await app.listen(process.env.PORT ?? 4000);
}
bootstrap();