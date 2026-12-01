
import { learnerLifecycleApi } from '../configs/axios.config.js';
import { internalApiConfig } from '../configs/server.config.js';

export async function getLearnerIdByUserId(
    userId: number,
): Promise<{ learnerId: number }> {
    if (!internalApiConfig.INTERNAL_API_KEY) {
        throw new Error('SUPPORT_CASES_SERVICE_TOKEN is not configured');
    }

    const response = await learnerLifecycleApi.get<{
        success: boolean;
        statusCode: number;
        message: string;
        data: {
            learnerId: number;
        };
    }>(`/internal/learners/by-user/${userId}`);

    const learnerId = response.data?.data?.learnerId;

    if (!Number.isInteger(learnerId) || learnerId <= 0) {
        throw new Error('Learner Lifecycle lookup returned an unexpected response');
    }

    return { learnerId };
}

export async function getLearnerDetailsByUserId(
    userId: number,
): Promise<{ learnerId: number; brandId: number }> {
    const [learnerResponse, brandResponse] = await Promise.all([
        learnerLifecycleApi.get<{ data: { learnerId: number } }>(
            `/internal/learners/by-user/${userId}`,
        ),
        learnerLifecycleApi.get<{ data: { brandId: number } }>(
            `/internal/learners/by-user/${userId}/brand`,
        ),
    ]);

    const learnerId = learnerResponse.data?.data?.learnerId;
    const brandId = brandResponse.data?.data?.brandId;

    if (!Number.isInteger(learnerId) || learnerId <= 0 ||
        !Number.isInteger(brandId) || brandId <= 0) {
        throw new Error('Learner Lifecycle lookup returned an unexpected response');
    }

    return { learnerId, brandId };
}

// Gets the learner's brand ID using the learner ID.
export async function getLearnerBrandByLearnerId(learnerId: number): Promise<{ brandId: number }> {
    const response = await learnerLifecycleApi.get<{ data: { brandId: number } }>(
        `/internal/learners/${learnerId}/brand`,
    );
    const brandId = response.data?.data?.brandId;
    if (!Number.isInteger(brandId) || brandId <= 0) throw new Error('Invalid learner brand ID');
    return { brandId };
}