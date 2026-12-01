import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { InternalService } from './internal.service.js';
import { SupportCasesServiceGuard } from '../guards/support-cases-service.guard.js';

@Controller('internal/learners')
@UseGuards(SupportCasesServiceGuard)
export class InternalController {
    constructor(private readonly internalService: InternalService) {}

    @Get('by-user/:userId')
    getLearnerId(@Param('userId', ParseIntPipe) userId: number) {
        return this.internalService.getLearnerIdByUserId(userId);
    }

    @Get('by-user/:userId/brand')
    getLearnerBrand(@Param('userId', ParseIntPipe) userId: number) {
        return this.internalService.getLearnerBrandByUserId(userId);
    }

    // Gets the learner's brand ID by learner ID.
    @Get(':learnerId/brand')
    getLearnerBrandByLearnerId(@Param('learnerId', ParseIntPipe) learnerId: number) {
        return this.internalService.getLearnerBrandByLearnerId(learnerId);
    }
}