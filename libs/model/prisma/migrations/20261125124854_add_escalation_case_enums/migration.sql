/*
  Warnings:

  - You are about to alter the column `case_type` on the `escalation_cases` table. The data in that column could be lost. The data in that column will be cast from `VarChar(50)` to `Enum(EnumId(10))`.
  - You are about to alter the column `status` on the `escalation_cases` table. The data in that column could be lost. The data in that column will be cast from `VarChar(50)` to `Enum(EnumId(11))`.

*/
-- AlterTable
ALTER TABLE `escalation_cases` MODIFY `case_type` ENUM('ACADEMIC', 'CONDUCT', 'FINANCE', 'REFUND') NOT NULL,
    MODIFY `status` ENUM('PENDING_PSA_REVIEW', 'PENDING_AH_REVIEW', 'DECIDED') NOT NULL;
