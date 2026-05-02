import { IsString, IsPhoneNumber, IsEmail, IsOptional, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StartPhoneAuthDto {
  @ApiProperty({ example: '+971501234567' })
  @IsPhoneNumber()
  phone: string;
}

export class VerifyPhoneAuthDto {
  @ApiProperty({ example: '+971501234567' })
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(6, 6)
  otp: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  deviceFingerprint?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  platform?: string;
}

export class RegisterEmailDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @Length(8)
  password: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsPhoneNumber()
  phone: string;
}

export class LoginEmailDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  password: string;
}

export class SocialAuthDto {
    @ApiProperty()
    @IsString()
    provider: 'apple' | 'google';

    @ApiProperty()
    @IsString()
    token: string;
}

export class RefreshTokenDto {
    @ApiProperty()
    @IsString()
    refreshToken: string;

    @ApiProperty()
    @IsString()
    deviceFingerprint: string;
}

export class PasswordResetRequestDto {
    @ApiProperty()
    @IsEmail()
    email: string;
}

export class PasswordResetConfirmDto {
    @ApiProperty()
    @IsString()
    token: string;

    @ApiProperty()
    @IsString()
    @Length(8)
    newPassword: string;
}

// Keep old ones for compatibility if needed elsewhere
export class RegisterPhoneDto {
    @ApiProperty()
    @IsPhoneNumber()
    phone: string;

    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty()
    @IsString()
    otp: string;
}
