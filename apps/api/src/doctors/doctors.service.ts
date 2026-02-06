import { Injectable } from '@nestjs/common';

export type Doctor = {
  id: number;
  name: string;
  specialty: string;
};

@Injectable()
export class DoctorsService {
  findAll(): Doctor[] {
    return [
      { id: 1, name: 'Dr. Ahmed', specialty: 'Cardiology' },
      { id: 2, name: 'Dr. Sarah', specialty: 'Dermatology' },
    ];
  }
}
