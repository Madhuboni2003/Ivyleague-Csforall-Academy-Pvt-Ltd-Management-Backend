import { Injectable, NotFoundException } from '@nestjs/common';
import { InternalRepository } from './internal.repository.js';

@Injectable()
export class InternalService {
    constructor(private readonly repository: InternalRepository) {}

    async getLearnerIdByUserId(userId: number): Promise<{ learnerId: number }> {
        const learner = await this.repository.findByUserId(userId);
        if (!learner) throw new NotFoundException('Learner not found');
        return { learnerId: learner.id };
    }

    async getLearnerBrandByUserId(userId: number): Promise<{ brandId: number }> {
        const learner = await this.repository.findByUserId(userId);
        if (!learner) throw new NotFoundException('Learner not found');
        return { brandId: learner.brandId };
    }

    // Gets the learner's brand ID for access validation.
    async getLearnerBrandByLearnerId(learnerId: number): Promise<{ brandId: number }> {
        const learner = await this.repository.findByLearnerId(learnerId);
        if (!learner) throw new NotFoundException('Learner not found');
        return { brandId: learner.brandId };
    }
}