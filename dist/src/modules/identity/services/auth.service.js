"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const user_repository_1 = require("../repositories/user.repository");
const otp_service_1 = require("./otp.service");
const argon2 = require("argon2");
let AuthService = class AuthService {
    constructor(userRepository, jwtService, otpService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.otpService = otpService;
    }
    async registerByPhone(dto) {
        const isOtpValid = await this.otpService.verifyOtp(dto.phone, dto.otp);
        if (!isOtpValid) {
            throw new common_1.UnauthorizedException('Invalid or expired OTP');
        }
        const existing = await this.userRepository.findByPhone(dto.phone);
        if (existing) {
            throw new common_1.ConflictException('Phone number already registered');
        }
        const user = await this.userRepository.create({
            id: undefined,
            phone: dto.phone,
            name: dto.name,
            phoneVerifiedAt: new Date(),
        });
        return this.generateAuthResponse(user);
    }
    async registerByEmail(dto) {
        const existing = await this.userRepository.findByEmail(dto.email);
        if (existing) {
            throw new common_1.ConflictException('Email already registered');
        }
        const passwordHash = await argon2.hash(dto.password);
        const user = await this.userRepository.create({
            id: undefined,
            email: dto.email.toLowerCase(),
            passwordHash,
            name: dto.name,
            phone: dto.phone,
        });
        return this.generateAuthResponse(user);
    }
    async generateAuthResponse(user) {
        const payload = { sub: user.id, phone: user.phone };
        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user.id,
                name: user.name,
                phone: user.phone,
                email: user.email,
            },
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [user_repository_1.UserRepository,
        jwt_1.JwtService,
        otp_service_1.OtpService])
], AuthService);
//# sourceMappingURL=auth.service.js.map