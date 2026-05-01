import { IsEmail, IsString, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AdminLoginDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  password: string;
}

export class Admin2faDto {
  @ApiProperty()
  @IsString()
  challengeToken: string;

  @ApiProperty()
  @IsString()
  @Length(6, 6)
  otp: string;
}
