import { Module } from '@nestjs/common';

import { UserModule } from '../user/user.module.js';
import { UserBrandAccessModule } from '../user-brand-access/user-brand-access.module.js';
import { SupportCasesServiceGuard } from '../guards/support-cases-service.guard.js';

import { InternalController } from './internal.controller.js';
import { InternalService } from './internal.service.js';

@Module({
    imports: [UserModule , UserBrandAccessModule,],
    controllers: [InternalController],
    providers: [InternalService, SupportCasesServiceGuard],
})
export class InternalModule {}