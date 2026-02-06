import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Referral } from '../database/entities/referral.entity';
import { Redis } from 'redis';

interface BypassDetectionResult {
  isBypassAttempt: boolean;
  confidenceScore: number; // 0-100
  reasons: string[];
}

@Injectable()
export class BypassProtectionService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Referral)
    private readonly referralRepository: Repository<Referral>,
    @Inject('REDIS_CLIENT')
    private readonly redisClient: Redis,
  ) {}

  // Analyze referral patterns for potential bypass attempts
  async analyzeReferralPattern(
    userId: string,
    referralId: string,
  ): Promise<BypassDetectionResult> {
    const result: BypassDetectionResult = {
      isBypassAttempt: false,
      confidenceScore: 0,
      reasons: [],
    };

    // 1. Check for rapid successive referrals (potential fake referrals)
    const rapidReferralScore = await this.checkRapidReferrals(userId);
    if (rapidReferralScore > 0) {
      result.confidenceScore += rapidReferralScore;
      result.reasons.push('Rapid successive referrals detected');
    }

    // 2. Check for unusual referral volume
    const volumeScore = await this.checkUnusualVolume(userId);
    if (volumeScore > 0) {
      result.confidenceScore += volumeScore;
      result.reasons.push('Unusual referral volume detected');
    }

    // 3. Check for referral chain anomalies
    const chainScore = await this.checkReferralChains(referralId);
    if (chainScore > 0) {
      result.confidenceScore += chainScore;
      result.reasons.push('Suspicious referral chain detected');
    }

    // 4. Check for discount code abuse
    const discountScore = await this.checkDiscountAbuse(referralId);
    if (discountScore > 0) {
      result.confidenceScore += discountScore;
      result.reasons.push('Discount code abuse pattern detected');
    }

    // Determine if this is a bypass attempt
    result.isBypassAttempt = result.confidenceScore >= 70;

    return result;
  }

  // Check for rapid successive referrals
  private async checkRapidReferrals(userId: string): Promise<number> {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const recentReferrals = await this.referralRepository.count({
      where: {
        referringDoctorId: userId,
        createdAt: { $gt: oneHourAgo },
      },
    });

    // More than 5 referrals in 1 hour is suspicious
    if (recentReferrals > 5) {
      return Math.min(30, recentReferrals * 5); // Cap at 30
    }

    return 0;
  }

  // Check for unusual referral volume compared to user's average
  private async checkUnusualVolume(userId: string): Promise<number> {
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const sevenDaysAgo = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000);

    const todayReferrals = await this.referralRepository.count({
      where: {
        referringDoctorId: userId,
        createdAt: { $gt: todayStart },
      },
    });

    const weeklyReferrals = await this.referralRepository.count({
      where: {
        referringDoctorId: userId,
        createdAt: { $gt: sevenDaysAgo, $lt: todayStart },
      },
    });

    const weeklyAverage = weeklyReferrals / 7;

    // If today's referrals are 3x the weekly average, it's suspicious
    if (todayReferrals > weeklyAverage * 3 && weeklyAverage > 0) {
      return Math.min(40, (todayReferrals / weeklyAverage) * 10); // Cap at 40
    }

    return 0;
  }

  // Check for suspicious referral chains
  private async checkReferralChains(referralId: string): Promise<number> {
    const referral = await this.referralRepository.findOne({
      where: { id: referralId },
    });

    if (!referral) {
      return 0;
    }

    // Check if the same patient is being referred multiple times in a short period
    const samePatientReferrals = await this.referralRepository.count({
      where: {
        patientId: referral.patientId,
        createdAt: { $gt: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    // More than 1 referral for the same patient in 24 hours is suspicious
    if (samePatientReferrals > 1) {
      return Math.min(20, samePatientReferrals * 10); // Cap at 20
    }

    return 0;
  }

  // Check for discount code abuse patterns
  private async checkDiscountAbuse(referralId: string): Promise<number> {
    const referral = await this.referralRepository.findOne({
      where: { id: referralId },
    });

    if (!referral || !referral.discountCode) {
      return 0;
    }

    // Check if the same discount code is used multiple times
    const sameDiscountCodeUsage = await this.referralRepository.count({
      where: {
        discountCode: referral.discountCode,
        id: { $ne: referralId }, // Exclude current referral
      },
    });

    // Same discount code used more than once is suspicious
    if (sameDiscountCodeUsage > 0) {
      return 25; // Fixed score for discount code reuse
    }

    return 0;
  }

  // Validate secretary check-in patterns
  async validateSecretaryCheckIn(
    secretaryId: string,
    referralId: string,
  ): Promise<BypassDetectionResult> {
    const result: BypassDetectionResult = {
      isBypassAttempt: false,
      confidenceScore: 0,
      reasons: [],
    };

    // 1. Check secretary's check-in frequency
    const frequencyScore = await this.checkSecretaryFrequency(secretaryId);
    if (frequencyScore > 0) {
      result.confidenceScore += frequencyScore;
      result.reasons.push('Unusual check-in frequency for secretary');
    }

    // 2. Check for secretary-doctor collusion patterns
    const collusionScore = await this.checkCollusionPatterns(secretaryId, referralId);
    if (collusionScore > 0) {
      result.confidenceScore += collusionScore;
      result.reasons.push('Potential secretary-doctor collusion detected');
    }

    // 3. Check secretary's historical bypass attempts
    const historyScore = await this.checkSecretaryHistory(secretaryId);
    if (historyScore > 0) {
      result.confidenceScore += historyScore;
      result.reasons.push('Secretary has history of suspicious activity');
    }

    result.isBypassAttempt = result.confidenceScore >= 60;

    return result;
  }

  // Check secretary's check-in frequency
  private async checkSecretaryFrequency(secretaryId: string): Promise<number> {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    const recentCheckIns = await this.referralRepository.count({
      where: {
        checkInSecretaryId: secretaryId,
        checkInDate: { $gt: oneHourAgo },
      },
    });

    // More than 10 check-ins in 1 hour is suspicious
    if (recentCheckIns > 10) {
      return Math.min(35, recentCheckIns * 3); // Cap at 35
    }

    return 0;
  }

  // Check for potential collusion patterns
  private async checkCollusionPatterns(
    secretaryId: string,
    referralId: string,
  ): Promise<number> {
    const referral = await this.referralRepository.findOne({
      where: { id: referralId },
    });

    if (!referral) {
      return 0;
    }

    // Check if secretary frequently checks in patients for the same doctor
    const sameDoctorCheckIns = await this.referralRepository.count({
      where: {
        checkInSecretaryId: secretaryId,
        specialistId: referral.specialistId,
        id: { $ne: referralId }, // Exclude current referral
      },
    });

    // More than 5 check-ins for the same doctor is suspicious
    if (sameDoctorCheckIns > 5) {
      return Math.min(25, sameDoctorCheckIns * 4); // Cap at 25
    }

    return 0;
  }

  // Check secretary's historical activity
  private async checkSecretaryHistory(secretaryId: string): Promise<number> {
    const historyKey = `secretary:bypassHistory:${secretaryId}`;
    const historyData = await this.redisClient.get(historyKey);

    if (historyData) {
      const history = JSON.parse(historyData);
      
      // If secretary has been flagged before, increase suspicion
      if (history.flaggedCount > 0) {
        return Math.min(30, history.flaggedCount * 10); // Cap at 30
      }
    }

    return 0;
  }

  // Record bypass attempt for future analysis
  async recordBypassAttempt(
    userId: string,
    referralId: string,
    detectionResult: BypassDetectionResult,
  ): Promise<void> {
    const bypassRecord = {
      userId,
      referralId,
      timestamp: new Date().toISOString(),
      confidenceScore: detectionResult.confidenceScore,
      reasons: detectionResult.reasons,
      isBypassAttempt: detectionResult.isBypassAttempt,
    };

    // Store in Redis for real-time monitoring
    await this.redisClient.lPush('bypassAttempts:recent', JSON.stringify(bypassRecord));
    await this.redisClient.lTrim('bypassAttempts:recent', 0, 999);

    // Update user's bypass history
    const userHistoryKey = `user:bypassHistory:${userId}`;
    const userHistory = (await this.redisClient.get(userHistoryKey)) || '{"flaggedCount":0,"lastFlagged":null}';
    const history = JSON.parse(userHistory);

    if (detectionResult.isBypassAttempt) {
      history.flaggedCount = (history.flaggedCount || 0) + 1;
      history.lastFlagged = new Date().toISOString();
    }

    await this.redisClient.set(userHistoryKey, JSON.stringify(history));

    // If this is a secretary, update their history too
    if (detectionResult.reasons.includes('Unusual check-in frequency for secretary')) {
      const secretaryHistoryKey = `secretary:bypassHistory:${userId}`;
      const secretaryHistory = (await this.redisClient.get(secretaryHistoryKey)) || '{"flaggedCount":0,"lastFlagged":null}';
      const secHistory = JSON.parse(secretaryHistory);

      if (detectionResult.isBypassAttempt) {
        secHistory.flaggedCount = (secHistory.flaggedCount || 0) + 1;
        secHistory.lastFlagged = new Date().toISOString();
      }

      await this.redisClient.set(secretaryHistoryKey, JSON.stringify(secHistory));
    }

    console.warn(`Bypass attempt recorded for user ${userId}:`, detectionResult);
  }

  // Get user's bypass risk score
  async getUserBypassRiskScore(userId: string): Promise<number> {
    const historyKey = `user:bypassHistory:${userId}`;
    const historyData = await this.redisClient.get(historyKey);

    if (historyData) {
      const history = JSON.parse(historyData);
      
      // Calculate risk score based on history
      if (history.flaggedCount > 0) {
        const lastFlagged = history.lastFlagged ? new Date(history.lastFlagged) : null;
        const now = new Date();
        const hoursSinceLast = lastFlagged ? (now.getTime() - lastFlagged.getTime()) / (1000 * 60 * 60) : 0;

        // More recent flagging increases risk score
        const recencyFactor = hoursSinceLast < 24 ? 2 : hoursSinceLast < 168 ? 1.5 : 1;
        const riskScore = Math.min(100, history.flaggedCount * 15 * recencyFactor);

        return riskScore;
      }
    }

    return 0; // No history, no risk
  }

  // Check if user should be flagged for manual review
  async shouldFlagForManualReview(userId: string): Promise<boolean> {
    const riskScore = await this.getUserBypassRiskScore(userId);
    return riskScore >= 80; // High risk threshold
  }
}