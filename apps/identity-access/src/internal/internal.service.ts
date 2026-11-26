import { Injectable, NotFoundException } from '@nestjs/common';

import { UserType } from '@app/model/generated/prisma/client.js';
import { UserRepository } from '../user/user.repsitory.js';
import { UserBrandAccessRepository } from '../user-brand-access/user-brand-access.repository.js';

@Injectable()
export class InternalService {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly userBrandAccessRepository: UserBrandAccessRepository,
    ) {}

    async getUserIdByPublicId(
        publicId: string,
    ): Promise<{ userId: number }> {
        const user = await this.userRepository.findByPublicId(publicId);

        if (!user || user.userType !== UserType.LEARNER) {
            throw new NotFoundException('Learner not found');
        }

        return { userId: user.id };
    }

    async getBrandIdsByUserId(userId: number): Promise<{ brandIds: number[] }> {
        return {
            brandIds: await this.userBrandAccessRepository.findBrandIdsByUserId(userId),
        };
    }
}