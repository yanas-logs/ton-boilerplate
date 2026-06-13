import { toNano } from '@ton/core';
import { FirstContract } from '../build/FirstContract/FirstContract_FirstContract';
import { NetworkProvider } from '@ton/blueprint';

export async function run(provider: NetworkProvider) {
    const firstContract = provider.open(await FirstContract.fromInit(BigInt(Math.floor(Math.random() * 10000)), 0n));

    await firstContract.send(
        provider.sender(),
        {
            value: toNano('0.05'),
        },
        null,
    );

    await provider.waitForDeploy(firstContract.address);

    console.log('ID', await firstContract.getId());
}
