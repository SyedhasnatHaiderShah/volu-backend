"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SharedModule = void 0;
const common_1 = require("@nestjs/common");
const audit_service_1 = require("./audit/audit.service");
const prisma_module_1 = require("./prisma/prisma.module");
const config_module_1 = require("./config/config.module");
const logger_module_1 = require("./logger/logger.module");
const outbox_module_1 = require("./outbox/outbox.module");
let SharedModule = class SharedModule {
};
exports.SharedModule = SharedModule;
exports.SharedModule = SharedModule = __decorate([
    (0, common_1.Global)(),
    (0, common_1.Module)({
        imports: [config_module_1.ConfigModule, prisma_module_1.PrismaModule, logger_module_1.LoggerModule, outbox_module_1.OutboxModule],
        providers: [audit_service_1.AuditLogger],
        exports: [
            audit_service_1.AuditLogger,
            config_module_1.ConfigModule,
            prisma_module_1.PrismaModule,
            logger_module_1.LoggerModule,
            outbox_module_1.OutboxModule,
        ],
    })
], SharedModule);
//# sourceMappingURL=shared.module.js.map