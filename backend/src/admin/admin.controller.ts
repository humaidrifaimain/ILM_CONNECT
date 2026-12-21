import { Controller, Get, Post, Patch, Delete, Param, Body, Query, UseGuards, Req, Header, StreamableFile } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { HistoryService } from './history.service';
import { PayoutService } from '../payout/payout.service';
import { CreateLecturerDto, AssignLecturerDto, UpdateLecturerDto, UpdateUserStatusDto } from './dto/create-lecturer.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService, private readonly historyService: HistoryService, private readonly payoutService: PayoutService) {}

  @Post('payouts/monthly')
  prepareMonthlyPayouts(@Req() req: any, @Body('periodMonth') periodMonth: string) {
    return this.payoutService.prepareMonthlyPayouts(periodMonth, req.user.id);
  }

  @Get('users/:id/history')
  @Header('Cache-Control', 'no-store')
  getHistory(@Param('id') id: string) {
    return this.historyService.getHistory(id);
  }

  @Get('waitlist')
  @Header('Cache-Control', 'no-store')
  getWaitlist() { return this.adminService.getWaitlist(); }

  @Delete('waitlist/:id')
  deleteWaitlistEntry(@Param('id') id: string) {
    return this.adminService.deleteWaitlistEntry(id);
  }

  @Get('stats')
  @Header('Cache-Control', 'no-store')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  @Header('Cache-Control', 'no-store')
  getUsers(@Query('role') role?: string, @Query('status') status?: string) {
    return this.adminService.getUsers(role, status);
  }

  @Post('lecturers')
  createLecturer(@Req() req: any, @Body() dto: CreateLecturerDto) {
    return this.adminService.createLecturer(dto, req.user?.id);
  }

  @Post('requests/:id/assign-lecturer')
  assignLecturer(@Req() req: any, @Param('id') id: string, @Body() dto: AssignLecturerDto) {
    return this.adminService.assignLecturerForRequest(id, dto.lecturerId, req.user.id);
  }

  @Get('teacher-applications')
  @Header('Cache-Control', 'no-store')
  getTeacherApplications() { return this.adminService.getTeacherApplications(); }

  @Get('teacher-applications/:id/cv')
  @Header('Cache-Control', 'no-store')
  async downloadTeacherCv(@Param('id') id: string) {
    const cv = await this.adminService.getTeacherApplicationCv(id);
    return new StreamableFile(Buffer.from(cv.cvData), { type: cv.cvMimeType, disposition: `attachment; filename="${cv.cvFileName.replace(/"/g, '')}"` });
  }

  @Delete('teacher-applications/:id')
  deleteTeacherApplication(@Param('id') id: string) { return this.adminService.deleteTeacherApplication(id); }

  @Patch('lecturers/:id')
  updateLecturer(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateLecturerDto) {
    return this.adminService.updateLecturer(id, dto, req.user.id);
  }

  @Patch('users/:id/status')
  updateUserStatus(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateUserStatusDto) {
    return this.adminService.updateUserStatus(id, dto.status, req.user.id);
  }

  @Get('sessions')
  @Header('Cache-Control', 'no-store')
  getSessions() {
    return this.adminService.getSessions();
  }

  @Get('finance')
  @Header('Cache-Control', 'no-store')
  getFinanceOverview() {
    return this.adminService.getFinanceOverview();
  }

  @Get('feedback')
  @Header('Cache-Control', 'no-store')
  getFeedback() { return this.adminService.getFeedback(); }

  @Get('audit-logs')
  @Header('Cache-Control', 'no-store')
  getAuditLogs() {
    return this.adminService.getAuditLogs();
  }

  @Patch('payouts/:id/status')
  updatePayoutStatus(@Req() req: any, @Param('id') id: string, @Body('status') status: string) {
    return this.adminService.updatePayoutStatus(id, status, req.user.id);
  }
}
