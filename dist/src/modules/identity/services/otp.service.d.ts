export declare class OtpService {
    sendOtp(phone: string): Promise<void>;
    verifyOtp(phone: string, otp: string): Promise<boolean>;
}
