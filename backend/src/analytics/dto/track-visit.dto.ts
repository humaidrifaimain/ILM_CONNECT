import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class TrackVisitDto {
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  sessionId: string;

  @IsString()
  @MinLength(8)
  @MaxLength(100)
  visitorId: string;

  @IsString()
  @MaxLength(255)
  path: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  referrer?: string;

  @IsOptional()
  @IsString()
  @MaxLength(8)
  countryCode?: string;

  @IsOptional()
  @IsIn(['desktop', 'mobile', 'tablet'])
  deviceType?: 'desktop' | 'mobile' | 'tablet';

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(86400)
  durationSeconds?: number;

  @IsOptional()
  @IsBoolean()
  isPageView?: boolean;
}
