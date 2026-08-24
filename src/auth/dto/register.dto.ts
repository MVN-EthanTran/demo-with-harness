import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  // Max 72: bcrypt only considers the first 72 bytes of the password.
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
