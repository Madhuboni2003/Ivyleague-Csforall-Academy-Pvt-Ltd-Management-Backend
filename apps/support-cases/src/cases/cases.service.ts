import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { ModelService } from '@app/model';
import { EscalationCase } from '@app/model/generated/prisma/client.js';
import { EscalationCaseStatus } from '@app/model/generated/prisma/enums.js';

import {
    getUserIdByPublicId,
    getBrandIdsByUserId,
} from '../apis/identity-access.api.js';
import { getLearnerDetailsByUserId } from '../apis/learner-lifecycle.api.js';
import { CreateCaseDto } from './dto/create-case.dto.js';
import { CasesRepository } from './cases.repository.js';

@Injectable()
export class CasesService {
    constructor(
        private readonly prisma: ModelService,
        private readonly casesRepository: CasesRepository,
    ) {}

    async createCase(
        actorUserId: number,
        payload: CreateCaseDto,
    ): Promise<Pick<EscalationCase, 'id' | 'caseType' | 'status' | 'createdAt'>> {
        const { userId } = await getUserIdByPublicId(payload.learnerUserId);

        const [{ learnerId, brandId }, { brandIds }] = await Promise.all([
            getLearnerDetailsByUserId(userId),
            getBrandIdsByUserId(actorUserId),
        ]);

        if (!brandIds.includes(brandId)) {
            throw new ForbiddenException(
                'You do not have access to this learner',
            );
        }

        const status = payload.caseType === 'CONDUCT'
            ? EscalationCaseStatus.PENDING_AH_REVIEW
            : EscalationCaseStatus.PENDING_PSA_REVIEW;

        const created = await this.prisma.$transaction(async (tx) => {
            const learners = await tx.$queryRaw<Array<{ id: number }>>`
                SELECT id
                FROM learner_lifecycles
                WHERE id = ${learnerId}
                FOR UPDATE
            `;

            if (learners.length === 0) {
                throw new NotFoundException('Learner not found');
            }

            const existing = await this.casesRepository.findPending(
                learnerId,
                payload.caseType,
                tx,
            );

            if (existing) {
                throw new ConflictException(
                    'An unresolved case of this type already exists for this learner',
                );
            }

            return this.casesRepository.create(
                {
                    learnerId,
                    caseType: payload.caseType,
                    status,
                },
                tx,
            );
        });

        const { id, caseType, createdAt } = created;
        return { id, caseType, status: created.status, createdAt };
    }
}