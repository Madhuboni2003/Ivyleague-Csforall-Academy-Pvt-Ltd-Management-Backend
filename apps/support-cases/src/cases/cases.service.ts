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
import { AccessRole } from '@app/rbac';
import type { Principal } from '@app/rbac';
import { RecordCaseDecisionDto } from './dto/record-case-decision.dto.js';
import { getLearnerBrandByLearnerId } from '../apis/learner-lifecycle.api.js';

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

        // Set the initial review stage based on the case type.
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


    async recordDecision(actorUserId: number, actorRoles: Principal['roles'], caseId: number, payload: RecordCaseDecisionDto): Promise<EscalationCase> {
        // Check whether the requested case exists.
        const existing = await this.casesRepository.findById(caseId);
        if (!existing) {
            throw new NotFoundException('Case not found');
        }

        // Determine the authorized role and review stage based on case type.
        const isAcademic = existing.caseType === 'ACADEMIC';
        const requiredRole = isAcademic ? AccessRole.PSA : AccessRole.ACADEMIC_HEAD;
        const requiredStatus = isAcademic ? EscalationCaseStatus.PENDING_PSA_REVIEW : EscalationCaseStatus.PENDING_AH_REVIEW;

        // Ensure the user has the role authorized to decide this case.
        if (!actorRoles.includes(requiredRole)) {
            throw new ForbiddenException('You are not authorized to decide this case');
        }

        // Ensure the case has reached the correct review stage.
        if (existing.status !== requiredStatus) {
            throw new ConflictException('Case is not ready for this decision');
        }

        // Verify that the user has access to the learner's brand.
        const [{ brandId }, { brandIds }] = await Promise.all([
            getLearnerBrandByLearnerId(existing.learnerId),
            getBrandIdsByUserId(actorUserId),
        ]);

        if (!brandIds.includes(brandId)) {
            throw new ForbiddenException('You do not have access to this learner');
        }

        // Record the decision only if the case is still awaiting this review.
        const count = await this.casesRepository.recordDecision(caseId, requiredStatus, payload.decision, actorUserId);
        if (!count) {
            throw new ConflictException('Case decision was already recorded or the case status changed');
        }

        // Fetch and return the updated case.
        const updated = await this.casesRepository.findById(caseId);
        if (!updated) {
            throw new NotFoundException('Case not found');
        }

        return updated;
    }
}