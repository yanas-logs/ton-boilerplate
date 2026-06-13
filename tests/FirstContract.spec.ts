import { describe, beforeEach, it, expect } from '@jest/globals';
import { Blockchain, SandboxContract, TreasuryContract } from '@ton/sandbox';
import { Address, toNano, Dictionary } from '@ton/core';
import { FirstContract } from '../build/FirstContract/FirstContract_FirstContract';
import '@ton/test-utils';

describe('FirstContract Prompt Gatekeeper Verification', () => {
    let blockchain: Blockchain;
    let deployer: SandboxContract<TreasuryContract>;
    let user: SandboxContract<TreasuryContract>;
    let gatekeeperContract: SandboxContract<FirstContract>;

    beforeEach(async () => {
        blockchain = await Blockchain.create();
        deployer = await blockchain.treasury('deployer');
        user = await blockchain.treasury('user');

        const defaultUnitPrice = toNano('0.05');
        gatekeeperContract = blockchain.openContract(
            await FirstContract.fromInit(deployer.address, defaultUnitPrice, Dictionary.empty())
        );

        const deployResult = await gatekeeperContract.send(
            deployer.getSender(),
            { value: toNano('0.05') },
            null
        );

        expect(deployResult.transactions).toHaveTransaction({
            from: deployer.address,
            to: gatekeeperContract.address,
            deploy: true,
            success: true,
        });
    });

    it('should allow users to purchase access units with correct payment amount', async () => {
        const purchaseUnits = 3n;
        const totalPayment = toNano('0.15');

        const purchaseResult = await gatekeeperContract.send(
            user.getSender(),
            { value: totalPayment },
            { $$type: 'BuyAccess', requestedUnits: purchaseUnits }
        );

        expect(purchaseResult.transactions).toHaveTransaction({
            from: user.address,
            to: gatekeeperContract.address,
            success: true,
        });

        const accessRecord = await gatekeeperContract.getCheckAccess(user.address);
        expect(accessRecord).not.toBeNull();
        expect(accessRecord?.allowedUnits).toBe(purchaseUnits);
    });

    it('should reject access purchases if the sent payment is insufficient', async () => {
        const purchaseUnits = 5n;
        const invalidPayment = toNano('0.10');

        const failedPurchaseResult = await gatekeeperContract.send(
            user.getSender(),
            { value: invalidPayment },
            { $$type: 'BuyAccess', requestedUnits: purchaseUnits }
        );

        expect(failedPurchaseResult.transactions).toHaveTransaction({
            from: user.address,
            to: gatekeeperContract.address,
            success: false,
        });
    });

    it('should allow owner to consume access units for authorized users', async () => {
        const initialUnits = 4n;
        const paymentAmount = toNano('0.20');

        await gatekeeperContract.send(
            user.getSender(),
            { value: paymentAmount },
            { $$type: 'BuyAccess', requestedUnits: initialUnits }
        );

        const consumeUnits = 1n;
        const consumeResult = await gatekeeperContract.send(
            deployer.getSender(),
            { value: toNano('0.02') },
            { $$type: 'ConsumeAccess', user: user.address, unitsToConsume: consumeUnits }
        );

        expect(consumeResult.transactions).toHaveTransaction({
            from: deployer.address,
            to: gatekeeperContract.address,
            success: true,
        });

        const updatedAccessRecord = await gatekeeperContract.getCheckAccess(user.address);
        expect(updatedAccessRecord?.allowedUnits).toBe(initialUnits - consumeUnits);
    });

    it('should deny non-owner entities from consuming user access units', async () => {
        const initialUnits = 2n;
        const paymentAmount = toNano('0.10');

        await gatekeeperContract.send(
            user.getSender(),
            { value: paymentAmount },
            { $$type: 'BuyAccess', requestedUnits: initialUnits }
        );

        const unauthorizedConsumeResult = await gatekeeperContract.send(
            user.getSender(),
            { value: toNano('0.02') },
            { $$type: 'ConsumeAccess', user: user.address, unitsToConsume: 1n }
        );

        expect(unauthorizedConsumeResult.transactions).toHaveTransaction({
            from: user.address,
            to: gatekeeperContract.address,
            success: false,
        });
    });
});