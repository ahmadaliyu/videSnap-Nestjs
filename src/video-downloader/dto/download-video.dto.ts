// Import validation decorators from class-validator
// These decorators validate incoming data automatically
import { IsNotEmpty, IsString, IsUrl } from 'class-validator';

/**
 * DTO (Data Transfer Object) for video download requests
 * DTOs define the shape of data and validation rules
 * This ensures only valid data reaches your service layer
 */
export class DownloadVideoDto {
  // @IsNotEmpty - ensures the field is not empty/null/undefined
  @IsNotEmpty()
  // @IsString - ensures the value is a string
  @IsString()
  // @IsUrl - validates that the string is a valid URL format
  @IsUrl()
  url: string; // The video URL to download
}
