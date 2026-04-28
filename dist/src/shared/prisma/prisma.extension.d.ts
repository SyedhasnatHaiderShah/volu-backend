import { PrismaClient } from '@prisma/client';
export declare const extendPrismaClient: (prisma: PrismaClient) => import("@prisma/client/runtime/client").DynamicClientExtensionThis<import("@prisma/client").Prisma.TypeMap<import("@prisma/client/runtime/client").InternalArgs & {
    result: {};
    model: {
        $allModels: {
            create: () => (args: any) => Promise<any>;
        };
        user: {
            create: () => (args: any) => Promise<any>;
        };
        userDevice: {
            create: () => (args: any) => Promise<any>;
        };
        session: {
            create: () => (args: any) => Promise<any>;
        };
        merchant: {
            create: () => (args: any) => Promise<any>;
        };
        merchantBranch: {
            create: () => (args: any) => Promise<any>;
        };
        merchantUser: {
            create: () => (args: any) => Promise<any>;
        };
        kycDocument: {
            create: () => (args: any) => Promise<any>;
        };
        adminUser: {
            create: () => (args: any) => Promise<any>;
        };
        category: {
            create: () => (args: any) => Promise<any>;
        };
        deal: {
            create: () => (args: any) => Promise<any>;
        };
        dealVersion: {
            create: () => (args: any) => Promise<any>;
        };
        tag: {
            create: () => (args: any) => Promise<any>;
        };
        cart: {
            create: () => (args: any) => Promise<any>;
        };
        cartItem: {
            create: () => (args: any) => Promise<any>;
        };
        order: {
            create: () => (args: any) => Promise<any>;
        };
        orderItem: {
            create: () => (args: any) => Promise<any>;
        };
        promoCode: {
            create: () => (args: any) => Promise<any>;
        };
        payment: {
            create: () => (args: any) => Promise<any>;
        };
        inboundWebhook: {
            create: () => (args: any) => Promise<any>;
        };
        coupon: {
            create: () => (args: any) => Promise<any>;
        };
        couponPinAttempt: {
            create: () => (args: any) => Promise<any>;
        };
        redemption: {
            create: () => (args: any) => Promise<any>;
        };
        redemptionQueueOffline: {
            create: () => (args: any) => Promise<any>;
        };
        merchantLedger: {
            create: () => (args: any) => Promise<any>;
        };
        breakageLedger: {
            create: () => (args: any) => Promise<any>;
        };
        bankAccount: {
            create: () => (args: any) => Promise<any>;
        };
        payout: {
            create: () => (args: any) => Promise<any>;
        };
        payoutLineItem: {
            create: () => (args: any) => Promise<any>;
        };
        refund: {
            create: () => (args: any) => Promise<any>;
        };
        raffle: {
            create: () => (args: any) => Promise<any>;
        };
        rafflePrize: {
            create: () => (args: any) => Promise<any>;
        };
        raffleRule: {
            create: () => (args: any) => Promise<any>;
        };
        raffleEntry: {
            create: () => (args: any) => Promise<any>;
        };
        raffleWinner: {
            create: () => (args: any) => Promise<any>;
        };
        loyaltyBalance: {
            create: () => (args: any) => Promise<any>;
        };
        loyaltyTransaction: {
            create: () => (args: any) => Promise<any>;
        };
        referral: {
            create: () => (args: any) => Promise<any>;
        };
        review: {
            create: () => (args: any) => Promise<any>;
        };
        reviewResponse: {
            create: () => (args: any) => Promise<any>;
        };
        notification: {
            create: () => (args: any) => Promise<any>;
        };
        notificationPreference: {
            create: () => (args: any) => Promise<any>;
        };
        pushDevice: {
            create: () => (args: any) => Promise<any>;
        };
        adCampaign: {
            create: () => (args: any) => Promise<any>;
        };
        adCampaignMetric: {
            create: () => (args: any) => Promise<any>;
        };
        adAudienceTemplate: {
            create: () => (args: any) => Promise<any>;
        };
        invoice: {
            create: () => (args: any) => Promise<any>;
        };
        invoiceLineItem: {
            create: () => (args: any) => Promise<any>;
        };
        favourite: {
            create: () => (args: any) => Promise<any>;
        };
        merchantFollow: {
            create: () => (args: any) => Promise<any>;
        };
        auditLog: {
            create: () => (args: any) => Promise<any>;
        };
        outboxEvent: {
            create: () => (args: any) => Promise<any>;
        };
        featureFlag: {
            create: () => (args: any) => Promise<any>;
        };
        appVersion: {
            create: () => (args: any) => Promise<any>;
        };
    };
    query: {};
    client: {};
}, {}>, import("@prisma/client").Prisma.TypeMapCb<import("@prisma/client").Prisma.PrismaClientOptions>, {
    result: {};
    model: {
        $allModels: {
            create: () => (args: any) => Promise<any>;
        };
        user: {
            create: () => (args: any) => Promise<any>;
        };
        userDevice: {
            create: () => (args: any) => Promise<any>;
        };
        session: {
            create: () => (args: any) => Promise<any>;
        };
        merchant: {
            create: () => (args: any) => Promise<any>;
        };
        merchantBranch: {
            create: () => (args: any) => Promise<any>;
        };
        merchantUser: {
            create: () => (args: any) => Promise<any>;
        };
        kycDocument: {
            create: () => (args: any) => Promise<any>;
        };
        adminUser: {
            create: () => (args: any) => Promise<any>;
        };
        category: {
            create: () => (args: any) => Promise<any>;
        };
        deal: {
            create: () => (args: any) => Promise<any>;
        };
        dealVersion: {
            create: () => (args: any) => Promise<any>;
        };
        tag: {
            create: () => (args: any) => Promise<any>;
        };
        cart: {
            create: () => (args: any) => Promise<any>;
        };
        cartItem: {
            create: () => (args: any) => Promise<any>;
        };
        order: {
            create: () => (args: any) => Promise<any>;
        };
        orderItem: {
            create: () => (args: any) => Promise<any>;
        };
        promoCode: {
            create: () => (args: any) => Promise<any>;
        };
        payment: {
            create: () => (args: any) => Promise<any>;
        };
        inboundWebhook: {
            create: () => (args: any) => Promise<any>;
        };
        coupon: {
            create: () => (args: any) => Promise<any>;
        };
        couponPinAttempt: {
            create: () => (args: any) => Promise<any>;
        };
        redemption: {
            create: () => (args: any) => Promise<any>;
        };
        redemptionQueueOffline: {
            create: () => (args: any) => Promise<any>;
        };
        merchantLedger: {
            create: () => (args: any) => Promise<any>;
        };
        breakageLedger: {
            create: () => (args: any) => Promise<any>;
        };
        bankAccount: {
            create: () => (args: any) => Promise<any>;
        };
        payout: {
            create: () => (args: any) => Promise<any>;
        };
        payoutLineItem: {
            create: () => (args: any) => Promise<any>;
        };
        refund: {
            create: () => (args: any) => Promise<any>;
        };
        raffle: {
            create: () => (args: any) => Promise<any>;
        };
        rafflePrize: {
            create: () => (args: any) => Promise<any>;
        };
        raffleRule: {
            create: () => (args: any) => Promise<any>;
        };
        raffleEntry: {
            create: () => (args: any) => Promise<any>;
        };
        raffleWinner: {
            create: () => (args: any) => Promise<any>;
        };
        loyaltyBalance: {
            create: () => (args: any) => Promise<any>;
        };
        loyaltyTransaction: {
            create: () => (args: any) => Promise<any>;
        };
        referral: {
            create: () => (args: any) => Promise<any>;
        };
        review: {
            create: () => (args: any) => Promise<any>;
        };
        reviewResponse: {
            create: () => (args: any) => Promise<any>;
        };
        notification: {
            create: () => (args: any) => Promise<any>;
        };
        notificationPreference: {
            create: () => (args: any) => Promise<any>;
        };
        pushDevice: {
            create: () => (args: any) => Promise<any>;
        };
        adCampaign: {
            create: () => (args: any) => Promise<any>;
        };
        adCampaignMetric: {
            create: () => (args: any) => Promise<any>;
        };
        adAudienceTemplate: {
            create: () => (args: any) => Promise<any>;
        };
        invoice: {
            create: () => (args: any) => Promise<any>;
        };
        invoiceLineItem: {
            create: () => (args: any) => Promise<any>;
        };
        favourite: {
            create: () => (args: any) => Promise<any>;
        };
        merchantFollow: {
            create: () => (args: any) => Promise<any>;
        };
        auditLog: {
            create: () => (args: any) => Promise<any>;
        };
        outboxEvent: {
            create: () => (args: any) => Promise<any>;
        };
        featureFlag: {
            create: () => (args: any) => Promise<any>;
        };
        appVersion: {
            create: () => (args: any) => Promise<any>;
        };
    };
    query: {};
    client: {};
}>;
