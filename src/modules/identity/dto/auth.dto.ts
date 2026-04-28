import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsNotEmpty,
  MinLength,
  Matches,
} from 'class-validator';

export class RegisterPhoneDto {
  @ApiProperty({ example: '+971501234567' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+9715[0-9]{8}$/, {
    message: 'Phone must be a valid UAE mobile number',
  })
  phone: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  otp: string;
}

export class RegisterEmailDto {
  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123!' })
  @IsString()
  @MinLength(10)
  password: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '+971501234567' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+9715[0-9]{8}$/, {
    message: 'Phone must be a valid UAE mobile number',
  })
  phone: string;
}
