import React from 'react';
import { TonConnectButton, useTonConnectUI, useTonAddress } from '@tonconnect/ui-react';
import { beginCell, toNano } from '@ton/core';

export default function App() {
    const [tonConnectUI] = useTonConnectUI();
    const userAddress = useTonAddress();

    const handlePurchaseAccess = async () => {
        const purchaseUnits = 3;
        const totalCost = toNano('0.15');

        const messageBody = beginCell()
            .storeUint(0x1a0f9b3e, 32)
            .storeUint(purchaseUnits, 32)
            .endCell();

        const transactionRequest = {
            validUntil: Math.floor(Date.now() / 1000) + 360,
            messages: [
                {
                    address: 'EQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM9c',
                    amount: totalCost.toString(),
                    payload: messageBody.toBoc().toString('base64'),
                },
            ],
        };

        try {
            await tonConnectUI.sendTransaction(transactionRequest);
        } catch (error) {
            // Transaction rejected or failed
        }
    };

    return (
        <div style={{ 
            fontFamily: 'sans-serif', 
            padding: '24px', 
            maxWidth: '400px', 
            margin: '0 auto', 
            textAlign: 'center' 
        }}>
            <h2>Boilerplate TMA</h2>
            <div style={{ 
                display: 'flex', 
                justifyContent: 'center', 
                marginBottom: '24px' 
            }}>
                <TonConnectButton />
            </div>

            {userAddress && (
                <div style={{ 
                    border: '1px solid #ccc', 
                    borderRadius: '8px', 
                    padding: '16px', 
                    backgroundColor: '#f9f9f9' 
                }}>
                    <p style={{ fontSize: '14px', wordBreak: 'break-all' }}>
                        <strong>Connected:</strong> {userAddress}
                    </p>
                    <button 
                        onClick={handlePurchaseAccess}
                        style={{
                            backgroundColor: '#0088cc',
                            color: 'white',
                            border: 'none',
                            padding: '12px 24px',
                            borderRadius: '8px',
                            fontSize: '16px',
                            cursor: 'pointer',
                            width: '100%',
                            marginTop: '12px'
                        }}
                    >
                        Purchase Access Units
                    </button>
                </div>
            )}
        </div>
    );
}