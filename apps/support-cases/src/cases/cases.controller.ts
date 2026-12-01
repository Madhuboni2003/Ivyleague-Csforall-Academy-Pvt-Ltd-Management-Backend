import { Body, Controller, Param, Patch, Post } from '@nestjs/common';
import { AccessRole, CurrentUser, Roles } from '@app/rbac';
import type { Principal } from '@app/rbac';

import { CasesService } from './cases.service.js';
import { CreateCaseDto, createCaseSchema } from './dto/create-case.dto.js';
import { RecordCaseDecisionDto, recordCaseDecisionSchema, caseIdParamSchema } from './dto/record-case-decision.dto.js';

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

    // Records a case decision by the authorized reviewer.
    @Roles(AccessRole.PSA, AccessRole.ACADEMIC_HEAD)
    @Patch(':id/decision')
    recordDecision(
        @Param('id', { schema: caseIdParamSchema }) caseId: number,
        @CurrentUser() user: Principal,
        @Body({ schema: recordCaseDecisionSchema }) payload: RecordCaseDecisionDto,
    ) {
        return this.casesService.recordDecision(Number(user.userId), user.roles, caseId, payload);
    }

}