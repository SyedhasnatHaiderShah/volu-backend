import { Injectable } from '@nestjs/common';

@Injectable()
export class OtpService {
  async sendOtp(phone: string): Promise<void> {
    // TODO: Integrate with Unifonic (FR-001)
    console.log(`[OTP] Sending 6-digit OTP to ${phone}`);
  }

  async verifyOtp(phone: string, otp: string): Promise<boolean> {
    // TODO: Implement actual verification logic
    return otp === '123456';
  }
}
