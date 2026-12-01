import { z } from 'zod';

export const recordCaseDecisionSchema = z.object({
    decision: z.string().trim().min(1).max(5000),
});

export class RecordCaseDecisionDto
    implements z.infer<typeof recordCaseDecisionSchema>
{
    decision: string;
}

export const caseIdParamSchema = z.coerce.number().int().positive();