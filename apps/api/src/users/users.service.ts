import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async create(dto: CreateUserDto) {
        const hashPassword = await bcrypt.hash(dto.password, 10);
        return await this.prisma.user.create({
            data: {
                email: dto.email,
                password: hashPassword,
                role: dto.role,
            }
        })
    }

    async findOneByEmail(email: string) {
        return await this.prisma.user.findUnique({
            where: { email }
        });
    }
}