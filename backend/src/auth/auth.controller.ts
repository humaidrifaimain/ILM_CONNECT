import { Controller, Post, Body, Res, Get, UseGuards, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CvUpload, MAX_CV_BYTES, TeacherApplicationDto } from './teacher-application';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, ForgotPasswordDto, ResetPasswordDto, WaitlistDto } from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('waitlist')
  joinWaitlist(@Body() dto: WaitlistDto) { return this.authService.joinWaitlist(dto); }

  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto) { return this.authService.requestPasswordReset(dto.email); }

  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) { return this.authService.resetPassword(dto.token, dto.password); }

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  /** Public teacher application from the Teach page: form fields plus a CV file. Creates no account. */
  @Post('teacher-application')
  @UseInterceptors(FileInterceptor('cv', { limits: { fileSize: MAX_CV_BYTES, files: 1 } }))
  submitTeacherApplication(@Body() dto: TeacherApplicationDto, @UploadedFile() file: CvUpload) {
    return this.authService.submitTeacherApplication(dto, file);
  }

  @Post('login')
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { user, token } = await this.authService.login(dto);

    // Set cookie
    response.cookie('session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    return { user, token };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Req() request: any, @Res({ passthrough: true }) response: Response) {
    await this.authService.logout(request.user.id);
    response.clearCookie('session', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() request: any) {
    return this.authService.sanitizeUser(request.user);
  }
}
