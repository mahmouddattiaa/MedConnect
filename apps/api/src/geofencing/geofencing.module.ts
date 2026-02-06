import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../database/entities/user.entity';
import { Referral } from '../database/entities/referral.entity';
import { GeofencingService } from './geofencing.service';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Referral]),
    RedisModule,
  ],
  providers: [GeofencingService],
  exports: [GeofencingService],
})
export class GeofencingModule {}