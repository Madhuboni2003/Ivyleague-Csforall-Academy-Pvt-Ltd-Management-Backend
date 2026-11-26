import { z } from 'zod';

export const createCaseSchema = z.object({
    learnerUserId: z.string().uuid(),
    caseType: z.enum(['ACADEMIC', 'CONDUCT', 'FINANCE', 'REFUND']),
});

export class CreateCaseDto implements z.infer<typeof createCaseSchema> {
    learnerUserId: string;
    caseType: 'ACADEMIC' | 'CONDUCT' | 'FINANCE' | 'REFUND';
}