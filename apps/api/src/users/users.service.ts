import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async create(dto: CreateUserDto) {
        // --- YOUR CODE GOES HERE ---
        // Hint: use "return await this.prisma.user.create({ ... })"
        return await this.prisma.user.create({
          data:{
            email: dto.email,
            password: dto.password,
            role: dto.role,
          }
        })
    }
}