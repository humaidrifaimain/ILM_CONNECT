import { BadRequestException } from '@nestjs/common';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/** Text fields of a teacher application. Sent as multipart form data alongside the CV file. */
export class TeacherApplicationDto {
  @IsString() @IsNotEmpty() @MaxLength(120) fullName: string;
  @IsEmail() @MaxLength(200) email: string;
  @IsString() @IsNotEmpty() @MaxLength(40) phone: string;
  @IsString() @IsNotEmpty() @MaxLength(80) country: string;
  @IsOptional() @IsString() @MaxLength(80) city?: string;
  @IsString() @IsNotEmpty() @MaxLength(120) qualification: string;
  @IsOptional() @IsString() @MaxLength(160) institution?: string;
  @IsString() @IsNotEmpty() @MaxLength(40) experience: string;
  /** JSON array of subject names, e.g. ["Tajweed & Quran Recitation"] */
  @IsString() @IsNotEmpty() @MaxLength(2000) specializations: string;
  @IsString() @IsNotEmpty() @MaxLength(120) availability: string;
  @IsOptional() @IsString() @MaxLength(3000) about?: string;
}

/** Largest CV we accept. Kept under the hosting platform's ~4.5 MB request limit. */
export const MAX_CV_BYTES = 4 * 1024 * 1024;

export interface CvUpload { buffer: Buffer; originalname?: string; size: number; }

const OLE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const ZIP = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

const types = {
  pdf: { mimeType: 'application/pdf', matches: (b: Buffer) => b.subarray(0, 5).toString('latin1') === '%PDF-' },
  docx: { mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', matches: (b: Buffer) => b.subarray(0, 4).equals(ZIP) },
  doc: { mimeType: 'application/msword', matches: (b: Buffer) => b.subarray(0, 8).equals(OLE) },
} as const;

/**
 * Checks a CV by its extension and its actual bytes (browsers often send Word files
 * with a generic type), and returns a safe file name and the real content type.
 */
export function validateCv(file: CvUpload | undefined) {
  if (!file?.buffer || file.size === 0) throw new BadRequestException('Attach your CV as a PDF or Word file.');
  if (file.size > MAX_CV_BYTES) throw new BadRequestException('Your CV must be 4 MB or smaller.');
  const name = (file.originalname || 'cv').split(/[\\/]/).pop() || 'cv';
  const extension = name.includes('.') ? name.split('.').pop()!.toLowerCase() : '';
  const type = types[extension as keyof typeof types];
  if (!type || !type.matches(file.buffer)) throw new BadRequestException('Upload your CV as a PDF or Word (.doc, .docx) file.');
  const base = name.slice(0, name.length - extension.length - 1).replace(/[^\w .()-]+/g, '').trim().slice(0, 100) || 'cv';
  return { fileName: `${base}.${extension}`, mimeType: type.mimeType };
}
