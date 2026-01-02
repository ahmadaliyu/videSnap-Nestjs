// Import NestFactory - used to create a NestJS application instance
import { NestFactory } from '@nestjs/core';
// Import ValidationPipe - automatically validates incoming requests against DTOs
import { ValidationPipe } from '@nestjs/common';
// Import the root module of the application
import { AppModule } from './app.module';

/**
 * Bootstrap function - Entry point of the application
 * async function because NestJS operations are asynchronous
 */
async function bootstrap() {
  // Create a NestJS application instance
  // AppModule is the root module that imports all other modules
  const app = await NestFactory.create(AppModule);
  
  // Enable global validation pipe
  // This automatically validates all incoming requests against DTO validation rules
  // Without this, @IsNotEmpty, @IsUrl etc. decorators won't work
  app.useGlobalPipes(new ValidationPipe());
  
  // Enable CORS (Cross-Origin Resource Sharing)
  // Allows frontend apps from different domains to call this API
  // Important for web apps that need to fetch data from this server
  app.enableCors();
  
  // Start listening for HTTP requests on all network interfaces (0.0.0.0)
  // This allows connections from:
  // - localhost (127.0.0.1)
  // - Your local IP (192.168.x.x or 172.x.x.x)
  // - Other devices on the same network
  // Uses PORT environment variable if set, otherwise defaults to 3000
  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');
  
  // Log the URL where the server is running
  console.log(`Application is running on: http://0.0.0.0:${port}`);
  console.log(`Access from other devices using your local IP: http://172.20.10.2:${port}`);
}

// Call the bootstrap function to start the application
bootstrap();
