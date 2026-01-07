export class CreateUserDto {
  email: string;
  password: string;
  name: string;
  role: 'DOCTOR' | 'SECRETARY' | 'ADMIN' | 'LAB';
}