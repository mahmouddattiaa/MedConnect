import { Injectable, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../database/entities/user.entity';
import { Referral } from '../database/entities/referral.entity';
import { Redis } from 'redis';

interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

interface ClinicCoordinates {
  latitude: number;
  longitude: number;
  radius: number; // in meters
}

@Injectable()
export class GeofencingService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Referral)
    private readonly referralRepository: Repository<Referral>,
    @Inject('REDIS_CLIENT')
    private readonly redisClient: Redis,
  ) {}

  // Calculate distance between two points in meters using Haversine formula
  private calculateDistance(
    loc1: Location,
    loc2: Location,
  ): number {
    const R = 6371000; // Earth radius in meters
    const φ1 = (loc1.latitude * Math.PI) / 180;
    const φ2 = (loc2.latitude * Math.PI) / 180;
    const Δφ = ((loc2.latitude - loc1.latitude) * Math.PI) / 180;
    const Δλ = ((loc2.longitude - loc1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) *
      Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
  }

  // Get clinic coordinates from user data or cache
  private async getClinicCoordinates(userId: string): Promise<ClinicCoordinates> {
    const cacheKey = `clinic:coordinates:${userId}`;
    const cached = await this.redisClient.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    // If not cached, get from database (this would be enhanced with actual clinic location data)
    const user = await this.userRepository.findOne({ where: { id: userId } });
    
    if (!user || !user.clinicAddress) {
      throw new Error('Clinic location not configured for this user');
    }

    // In a real implementation, this would geocode the clinic address
    // For now, we'll use a default location (Cairo, Egypt) with 100m radius
    const defaultCoordinates: ClinicCoordinates = {
      latitude: 30.0444, // Cairo latitude
      longitude: 31.2357, // Cairo longitude
      radius: 100, // 100 meters radius
    };

    // Cache for 1 hour
    await this.redisClient.setEx(
      cacheKey,
      3600,
      JSON.stringify(defaultCoordinates),
    );

    return defaultCoordinates;
  }

  // Validate check-in location against clinic coordinates
  async validateCheckInLocation(
    userId: string,
    checkInLocation: Location,
  ): Promise<boolean> {
    try {
      const clinicCoordinates = await this.getClinicCoordinates(userId);
      const distance = this.calculateDistance(checkInLocation, clinicCoordinates);

      // Check if the distance is within the allowed radius
      const isWithinRadius = distance <= clinicCoordinates.radius;

      // Log the validation result for audit purposes
      console.log(`Geofencing validation: distance=${distance.toFixed(2)}m, withinRadius=${isWithinRadius}`);

      return isWithinRadius;
    } catch (error) {
      console.error('Geofencing validation error:', error);
      return false;
    }
  }

  // Check for impossible travel patterns (bypass detection)
  async detectImpossibleTravel(
    userId: string,
    currentLocation: Location,
    timestamp: Date,
  ): Promise<boolean> {
    const lastCheckInKey = `user:lastCheckIn:${userId}`;
    const lastCheckInData = await this.redisClient.get(lastCheckInKey);

    if (!lastCheckInData) {
      // No previous check-in, store current location
      await this.redisClient.setEx(
        lastCheckInKey,
        86400, // 24 hours
        JSON.stringify({ location: currentLocation, timestamp }),
      );
      return false; // No anomaly detected
    }

    const { location: lastLocation, timestamp: lastTimestamp } = JSON.parse(lastCheckInData);
    const timeDiffMs = timestamp.getTime() - new Date(lastTimestamp).getTime();
    const timeDiffHours = timeDiffMs / (1000 * 60 * 60);
    const distance = this.calculateDistance(currentLocation, lastLocation);

    // If traveled more than 100km in less than 1 hour, it's likely fraud
    const isImpossibleTravel = distance > 100000 && timeDiffHours < 1;

    if (isImpossibleTravel) {
      console.warn(`Potential bypass detected: User ${userId} traveled ${distance.toFixed(2)}m in ${timeDiffHours.toFixed(2)} hours`);
    }

    // Update last check-in location
    await this.redisClient.setEx(
      lastCheckInKey,
      86400, // 24 hours
      JSON.stringify({ location: currentLocation, timestamp }),
    );

    return isImpossibleTravel;
  }

  // Validate referral check-in with geofencing
  async validateReferralCheckIn(
    referralId: string,
    secretaryId: string,
    location: Location,
  ): Promise<{ isValid: boolean; reason?: string }> {
    const referral = await this.referralRepository.findOne({
      where: { id: referralId },
      relations: ['specialist'],
    });

    if (!referral) {
      return { isValid: false, reason: 'Referral not found' };
    }

    // Check if this is a duplicate check-in
    if (referral.checkInDate) {
      return { isValid: false, reason: 'Referral already checked in' };
    }

    // Validate location against specialist's clinic
    const isLocationValid = await this.validateCheckInLocation(
      referral.specialistId,
      location,
    );

    if (!isLocationValid) {
      return { isValid: false, reason: 'Check-in location outside clinic geofence' };
    }

    // Check for impossible travel patterns
    const isTravelValid = !(await this.detectImpossibleTravel(
      secretaryId,
      location,
      new Date(),
    ));

    if (!isTravelValid) {
      return { isValid: false, reason: 'Impossible travel pattern detected' };
    }

    return { isValid: true };
  }

  // Store check-in location data for audit
  async storeCheckInLocationData(
    referralId: string,
    location: Location,
    secretaryId: string,
  ): Promise<void> {
    const checkInData = {
      referralId,
      location,
      secretaryId,
      timestamp: new Date().toISOString(),
      ipAddress: 'TODO: Get from request',
      deviceInfo: 'TODO: Get from request',
    };

    // Store in Redis for real-time monitoring
    await this.redisClient.lPush(
      'checkIns:recent',
      JSON.stringify(checkInData),
    );

    // Trim the list to keep only last 1000 check-ins
    await this.redisClient.lTrim('checkIns:recent', 0, 999);
  }
}