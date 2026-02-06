import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './user.entity';
import { Patient } from './patient.entity';

export enum ReferralStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity()
export class Referral {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  @Index()
  referralCode: string; // Unique referral code for tracking

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'referringDoctorId' })
  referringDoctor: User;

  @Column()
  referringDoctorId: string;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'specialistId' })
  specialist: User;

  @Column()
  specialistId: string;

  @ManyToOne(() => Patient, { eager: true })
  @JoinColumn({ name: 'patientId' })
  patient: Patient;

  @Column()
  patientId: string;

  @Column({ type: 'enum', enum: ReferralStatus, default: ReferralStatus.DRAFT })
  @Index()
  status: ReferralStatus;

  @Column({ nullable: true })
  reason: string;

  @Column({ nullable: true })
  notes: string;

  @Column({ nullable: true })
  prescriptionImageUrl: string;

  @Column({ nullable: true })
  discountCode: string;

  @Column({ nullable: true })
  discountAmount: number;

  @Column({ nullable: true })
  appointmentDate: Date;

  @Column({ nullable: true })
  checkInDate: Date;

  @Column({ nullable: true })
  checkInLocation: string; // Will store geolocation data

  @Column({ nullable: true })
  checkInSecretaryId: string; // Who performed the check-in

  @Column({ nullable: true })
  commissionAmount: number;

  @Column({ nullable: true })
  commissionStatus: string; // pending, paid, etc.

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}