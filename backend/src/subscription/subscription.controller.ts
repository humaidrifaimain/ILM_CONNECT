import { Controller, Get, Post, Patch, Body, UseGuards, Request, Headers, Header } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';

@Controller('subscriptions')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  @Get('currencies')
  @Header('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
  getCurrencies() { return this.subscriptionService.getCurrencies(); }

  @Get('plans')
  @Header('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
  getPlans() { return this.subscriptionService.getPlans(); }

  @Post('quote')
  getQuote(@Body('planId') planId: string, @Body('region') region: string, @Body('packageSize') packageSize: number) {
    return this.subscriptionService.getQuote(planId, region, packageSize);
  }

  @Post('monthly-payments/quote')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  quoteMonthlyPayment(@Body() input: { studentIds?: unknown; planId?: unknown; billingMonth?: unknown }) {
    return this.subscriptionService.quoteMonthlyPayment(input);
  }

  @Post('monthly-payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  recordMonthlyPayment(@Request() req: any, @Body() input: { studentIds?: unknown; planId?: unknown; billingMonth?: unknown; reference?: unknown }) {
    return this.subscriptionService.recordMonthlyPayment(input, req.user.id);
  }

  @Patch('plans')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  updatePlans(@Request() req: any, @Body('prices') prices: unknown) {
    return this.subscriptionService.updatePlans(prices, req.user.id);
  }

  @Get('payments')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  getPaymentHistory(@Request() req: any) { return this.subscriptionService.getPaymentHistory(req.user.id); }

  @Get('access')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  getAccess(@Request() req: any) {
    return this.subscriptionService.getAccess(req.user.id);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  getMySubscription(@Request() req: any) {
    return this.subscriptionService.getMySubscription(req.user.id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  createSubscriptionIntent(
    @Request() req: any,
    @Body('tier') tier: string,
    @Body('lkrAmount') lkrAmount: number,
  ) {
    return this.subscriptionService.createSubscriptionIntent(req.user.id, tier, lkrAmount);
  }

  @Post('trial')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  createTrialSubscription(@Request() req: any) {
    return this.subscriptionService.createTrialSubscription(req.user.id);
  }

  // Webhook usually shouldn't be guarded by JWT, it uses its own signature validation
  @Post('../payments/webhook')
  handleWebhook(@Body() payload: any, @Headers('stripe-signature') signature: string) {
    return this.subscriptionService.handleWebhook(payload, signature);
  }
}
