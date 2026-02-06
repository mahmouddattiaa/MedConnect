import { Controller, Get } from '@nestjs/common';
import { Doctor, DoctorsService } from './doctors.service';

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  findAll(): { message: string; data: Doctor[] } {
    return {
      message: 'Success',
      data: this.doctorsService.findAll(),
    };
  }
}
