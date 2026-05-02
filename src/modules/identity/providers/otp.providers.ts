import { OtpProvider } from './otp.provider.interface';

export class UnifonicProvider implements OtpProvider {
  async sendOtp(phone: string, otp: string): Promise<void> {
    // In a real implementation, this would call Unifonic API
    console.log(`[Unifonic] Sending OTP to ${phone}`);
  }
}

export class TwilioProvider implements OtpProvider {
  async sendOtp(phone: string, otp: string): Promise<void> {
    // In a real implementation, this would call Twilio API
    console.log(`[Twilio] Sending OTP to ${phone}`);
  }
}

export class DevOtpProvider implements OtpProvider {
  async sendOtp(phone: string, otp: string): Promise<void> {
    console.log(`\n***************************************`);
    console.log(`[DEV MODE] OTP for ${phone} is: ${otp}`);
    console.log(`***************************************\n`);
  }
}
