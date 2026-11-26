import { Module } from '@nestjs/common';
import { CasesController } from './cases.controller.js';
import { CasesService } from './cases.service.js';
import { CasesRepository } from './cases.repository.js';

@Module({
    controllers: [CasesController],
    providers: [CasesService, CasesRepository],
})
export class CasesModule {}