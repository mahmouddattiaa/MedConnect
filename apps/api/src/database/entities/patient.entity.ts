import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, Index, BeforeInsert, BeforeUpdate } from 'typeorm';
import { createHash, randomBytes, scryptSync } from 'crypto';

@Entity()
export class Patient {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  @Index()
  nationalIdHash: string; // Hashed version for indexing

  @Column({ type: 'bytea', nullable: true })
  nationalIdEncrypted: Buffer; // AES-256 encrypted National ID

  @Column({ nullable: true })
  nationalIdSalt: string; // Salt for encryption

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  dateOfBirth: Date;

  @Column({ nullable: true })
  gender: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  bloodType: string;

  @Column({ nullable: true })
  allergies: string;

  @Column({ nullable: true })
  chronicConditions: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Encryption key derivation (for demonstration - in production use proper key management)
  private static getEncryptionKey(salt: string): Buffer {
    return scryptSync('medconnect-secret-key', salt, 32); // 32 bytes for AES-256
  }

  // Hash National ID for indexing (SHA-256)
  private static hashNationalId(nationalId: string): string {
    return createHash('sha256').update(nationalId).digest('hex');
  }

  // Encrypt National ID using AES-256
  private static encryptNationalId(nationalId: string, salt: string): Buffer {
    const key = this.getEncryptionKey(salt);
    const iv = randomBytes(16); // Initialization vector
    const cipher = require('crypto').createCipheriv('aes-256-cbc', key, iv);
    let encrypted = cipher.update(nationalId, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return Buffer.concat([iv, Buffer.from(encrypted, 'hex')]);
  }

  @BeforeInsert()
  @BeforeUpdate()
  async encryptNationalIdBeforeSave() {
    // This would be handled by the service layer in a real implementation
    // For now, we'll leave it as a placeholder
  }

  // Static method to create a patient with encrypted National ID
  static createWithEncryptedNationalId(nationalId: string, patientData: Partial<Patient>): Patient {
    const salt = randomBytes(16).toString('hex');
    const patient = new Patient();
    
    patient.nationalIdHash = this.hashNationalId(nationalId);
    patient.nationalIdEncrypted = this.encryptNationalId(nationalId, salt);
    patient.nationalIdSalt = salt;
    
    return Object.assign(patient, patientData);
  }
}