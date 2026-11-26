import { Injectable } from '@nestjs/common';
import { ModelService } from '@app/model';
import {
    EscalationCase,
    Prisma,
} from '@app/model/generated/prisma/client.js';
import { EscalationCaseStatus } from '@app/model/generated/prisma/enums.js';

@Injectable()
export class CasesRepository {
    constructor(private readonly prisma: ModelService) {}

    findPending(
        learnerId: number,
        caseType: EscalationCase['caseType'],
        tx?: Prisma.TransactionClient,
    ): Promise<EscalationCase | null> {
        return (tx ?? this.prisma).escalationCase.findFirst({
            where: {
                learnerId,
                caseType,
                status: {
                    in: [
                        EscalationCaseStatus.PENDING_PSA_REVIEW,
                        EscalationCaseStatus.PENDING_AH_REVIEW,
                    ],
                },
            },
        });
    }

    create(
        data: Prisma.EscalationCaseCreateInput,
        tx?: Prisma.TransactionClient,
    ): Promise<EscalationCase> {
        return (tx ?? this.prisma).escalationCase.create({ data });
    }
}