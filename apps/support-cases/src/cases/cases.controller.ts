import { Body, Controller, Post } from '@nestjs/common';
import { AccessRole, CurrentUser, Roles } from '@app/rbac';
import type { Principal } from '@app/rbac';

import { CasesService } from './cases.service.js';
import { CreateCaseDto, createCaseSchema } from './dto/create-case.dto.js';

@Controller('cases')
export class CasesController {
    constructor(private readonly casesService: CasesService) {}

    @Roles(AccessRole.PSA)
    @Post()
    createCase(
        @CurrentUser() user: Principal,
        @Body({ schema: createCaseSchema }) payload: CreateCaseDto,
    ) {
        return this.casesService.createCase(Number(user.userId), payload);
    }
}