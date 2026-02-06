import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1718052000000 implements MigrationInterface {
  name = 'InitialSchema1718052000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "user" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "phone" character varying,
        "password" character varying NOT NULL,
        "role" character varying NOT NULL DEFAULT 'doctor',
        "firstName" character varying,
        "lastName" character varying,
        "specialty" character varying,
        "clinicName" character varying,
        "clinicAddress" character varying,
        "licenseNumber" character varying,
        "isVerified" boolean NOT NULL DEFAULT false,
        "isActive" boolean NOT NULL DEFAULT false,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"),
        CONSTRAINT "PK_cace4a159ff9f2512dd42373760" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "patient" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "nationalIdHash" character varying NOT NULL,
        "nationalIdEncrypted" bytea,
        "nationalIdSalt" character varying,
        "firstName" character varying,
        "lastName" character varying,
        "dateOfBirth" TIMESTAMP,
        "gender" character varying,
        "phone" character varying,
        "email" character varying,
        "address" character varying,
        "bloodType" character varying,
        "allergies" character varying,
        "chronicConditions" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_7a2a43b4a7b5c6d7e8f9a0b1c2d" UNIQUE ("nationalIdHash"),
        CONSTRAINT "PK_54d943385a3f3e4b8a7c6d5e4f3" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "referral" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "referralCode" character varying NOT NULL,
        "referringDoctorId" uuid NOT NULL,
        "specialistId" uuid NOT NULL,
        "patientId" uuid NOT NULL,
        "status" character varying NOT NULL DEFAULT 'draft',
        "reason" character varying,
        "notes" character varying,
        "prescriptionImageUrl" character varying,
        "discountCode" character varying,
        "discountAmount" numeric,
        "appointmentDate" TIMESTAMP,
        "checkInDate" TIMESTAMP,
        "checkInLocation" character varying,
        "checkInSecretaryId" character varying,
        "commissionAmount" numeric,
        "commissionStatus" character varying,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_54d943385a3f3e4b8a7c6d5e4f4" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_referralCode" ON "referral" ("referralCode")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_referralStatus" ON "referral" ("status")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_nationalIdHash" ON "patient" ("nationalIdHash")
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_userEmail" ON "user" ("email")
    `);

    // Add foreign key constraints
    await queryRunner.query(`
      ALTER TABLE "referral" 
      ADD CONSTRAINT "FK_referringDoctor" 
      FOREIGN KEY ("referringDoctorId") 
      REFERENCES "user"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "referral" 
      ADD CONSTRAINT "FK_specialist" 
      FOREIGN KEY ("specialistId") 
      REFERENCES "user"("id") ON DELETE CASCADE
    `);

    await queryRunner.query(`
      ALTER TABLE "referral" 
      ADD CONSTRAINT "FK_patient" 
      FOREIGN KEY ("patientId") 
      REFERENCES "patient"("id") ON DELETE CASCADE
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop foreign key constraints first
    await queryRunner.query(`ALTER TABLE "referral" DROP CONSTRAINT "FK_patient"`);
    await queryRunner.query(`ALTER TABLE "referral" DROP CONSTRAINT "FK_specialist"`);
    await queryRunner.query(`ALTER TABLE "referral" DROP CONSTRAINT "FK_referringDoctor"`);

    // Drop tables
    await queryRunner.query(`DROP TABLE "referral"`);
    await queryRunner.query(`DROP TABLE "patient"`);
    await queryRunner.query(`DROP TABLE "user"`);
  }
}