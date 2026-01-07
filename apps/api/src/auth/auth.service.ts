import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    // 1. Find user by email
    const user = await this.usersService.findOneByEmail(dto.email);
    if(!user){
      throw new UnauthorizedException('Invalid credentials');
    }
    const ispasswordmatching = await bcrypt.compare(dto.password,user.password);
    if(!ispasswordmatching){
        throw new UnauthorizedException('Invalid password');
    }
    const payload = { sub: user.id, email: user.email, role: user.role };
    
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}