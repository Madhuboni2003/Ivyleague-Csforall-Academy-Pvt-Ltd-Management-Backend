import { identityAccessApi } from '../configs/axios.config.js';
import { internalApiConfig } from '../configs/server.config.js';

export async function getUserIdByPublicId(publicId: string): Promise<{ userId: number }> {
    if (!internalApiConfig.INTERNAL_API_KEY) throw new Error('SUPPORT_CASES_SERVICE_TOKEN is not configured');

    const response = await identityAccessApi.get<{ data: { userId: number } }>(
        `/internal/users/by-public-id/${encodeURIComponent(publicId)}`,
    );
    const userId = response.data?.data?.userId;

    if (!Number.isInteger(userId) || userId <= 0) throw new Error('Identity Access lookup returned an unexpected response');
    return { userId };
}

export async function getBrandIdsByUserId(userId: number): Promise<{ brandIds: number[] }> {
    if (!internalApiConfig.INTERNAL_API_KEY) {
        throw new Error('SUPPORT_CASES_SERVICE_TOKEN is not configured');
    }

    const response = await identityAccessApi.get<{ data: { brandIds: number[] } }>(
        `/internal/users/${userId}/brand-access`,
    );

    const brandIds = response.data?.data?.brandIds;

    if (!Array.isArray(brandIds) || !brandIds.every(
        (id) => Number.isInteger(id) && id > 0,
    )) {
        throw new Error('Identity Access returned an unexpected brand access response');
    }

    return { brandIds };
}