import {
    Controller,
    Get,
    Post,
    Body,
    UseGuards,
    Param,
    Headers,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('payments')
export class PaymentsController {
    constructor(private paymentsService: PaymentsService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    async createPayment(
        @CurrentUser() user: any,
        @Body() createPaymentDto: CreatePaymentDto,
    ) {
        return this.paymentsService.createPayment(user.userId, createPaymentDto);
    }

    @Get('my-payments')
    @UseGuards(JwtAuthGuard)
    async getUserPayments(@CurrentUser() user: any) {
        return this.paymentsService.getUserPayments(user.userId);
    }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    async getAllPayments() {
        return this.paymentsService.getAllPayments();
    }

    /**
     * Webhook endpoint for payment providers
     * Note: You may want to add provider-specific signature verification
     */
    @Post('webhook/:provider')
    async handleWebhook(
        @Param('provider') provider: string,
        @Body() payload: any,
        @Headers() headers: any,
    ) {
        // TODO: Add signature verification based on provider
        return this.paymentsService.handleWebhook(provider, payload);
    }
}
