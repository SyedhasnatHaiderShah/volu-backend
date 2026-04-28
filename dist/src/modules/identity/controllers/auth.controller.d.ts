import { AuthService } from '../services/auth.service';
import { RegisterPhoneDto, RegisterEmailDto } from '../dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
}
