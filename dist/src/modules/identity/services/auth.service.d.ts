import { JwtService } from '@nestjs/jwt';
import { UserRepository } from '../repositories/user.repository';
import { OtpService } from './otp.service';
import { RegisterPhoneDto, RegisterEmailDto } from '../dto/auth.dto';
export declare class AuthService {
    private readonly userRepository;
    private readonly jwtService;
    private readonly otpService;
    constructor(userRepository: UserRepository, jwtService: JwtService, otpService: OtpService);
    registerByPhone(dto: RegisterPhoneDto): Promise<{
        accessToken: string;
        user: {
            id: any;
            name: any;
            phone: any;
            email: any;
        };
    }>;
    registerByEmail(dto: RegisterEmailDto): Promise<{
        accessToken: string;
        user: {
            id: any;
            name: any;
            phone: any;
            email: any;
        };
    }>;
    private generateAuthResponse;
}
