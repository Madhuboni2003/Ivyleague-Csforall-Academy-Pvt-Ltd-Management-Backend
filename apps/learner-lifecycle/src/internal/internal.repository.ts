import { Injectable } from '@nestjs/common';

import { ModelService } from '@app/model';

@Injectable()
export class InternalRepository {
    constructor(private readonly prisma: ModelService) {}

    findByUserId(userId: number): Promise<{ id: number; brandId: number } | null> {
        return this.prisma.learnerLifecycle.findUnique({
            where: { userId },
            select: { id: true, brandId: true },
        });
    }

    findByLearnerId(learnerId: number): Promise<{ brandId: number } | null> {
        return this.prisma.learnerLifecycle.findUnique({
            where: { id: learnerId },
            select: { brandId: true },
        });
    }
}