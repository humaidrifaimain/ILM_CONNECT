import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { AnalyticsService } from './analytics.service';
import { TrackVisitDto } from './dto/track-visit.dto';

@Controller()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('analytics/heartbeat')
  @HttpCode(HttpStatus.OK)
  recordHeartbeat(@Body() dto: TrackVisitDto, @Req() req: { headers: Record<string, string | string[] | undefined> }) {
    return this.analyticsService.recordHeartbeat(dto, req.headers);
  }

  @Get('admin/analytics')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Header('Cache-Control', 'no-store')
  getAdminAnalytics(@Query('range') range?: string) {
    return this.analyticsService.getOverview(range);
  }
}
