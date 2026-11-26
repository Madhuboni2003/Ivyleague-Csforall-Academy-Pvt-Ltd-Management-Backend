import {
    Controller,
    Get,
    Param,
    ParseIntPipe,
    ParseUUIDPipe,
    UseGuards,
} from '@nestjs/common';

import { InternalService } from './internal.service.js';
import { SupportCasesServiceGuard } from '../guards/support-cases-service.guard.js';

@Controller('internal/users')
@UseGuards(SupportCasesServiceGuard)
export class InternalController {
    constructor(private readonly internalService: InternalService) {}

    @Get('by-public-id/:publicId')
    getUserId( @Param('publicId', new ParseUUIDPipe()) publicId: string  ) { 
        return this.internalService.getUserIdByPublicId(publicId);
    }

    @Get(':userId/brand-access')
    getBrandAccess(@Param('userId', ParseIntPipe) userId: number) {
        return this.internalService.getBrandIdsByUserId(userId);
    }
}

