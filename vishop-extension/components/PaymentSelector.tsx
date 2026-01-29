import React, { useState } from 'react';
import './PaymentSelector.css';

interface PaymentInstrument {
    id: string;
    brand: string;
    last_digits: string;
    type: string;
}

interface PaymentSelectorProps {
    instruments: PaymentInstrument[];
    onSelect: (instrumentId: string) => void;
}

export const PaymentSelector: React.FC<PaymentSelectorProps> = ({ instruments, onSelect }) => {
    const [selectedId, setSelectedId] = useState<string | null>(null);

    const getBrandIcon = (brand: string) => {
        switch (brand.toLowerCase()) {
            case 'visa': return '💳';
            case 'amex': return '🏦';
            case 'mastercard': return '💸';
            default: return '🪙';
        }
    };

    return (
        <div className="payment-selector-card">
            <h3 className="payment-selector-title">Select a Payment Method</h3>
            <div className="payment-instruments-list">
                {instruments.map((ins) => (
                    <label
                        key={ins.id}
                        className={`payment-instrument-item ${selectedId === ins.id ? 'selected' : ''}`}
                    >
                        <input
                            type="radio"
                            name="paymentMethod"
                            value={ins.id}
                            checked={selectedId === ins.id}
                            onChange={() => setSelectedId(ins.id)}
                            className="payment-radio-input"
                        />
                        <div className="instrument-details">
                            <span className="brand-icon">{getBrandIcon(ins.brand)}</span>
                            <span className="brand-name">{ins.brand.toUpperCase()}</span>
                            <span className="last-digits">ending in {ins.last_digits}</span>
                        </div>
                    </label>
                ))}
            </div>

            <button
                className="confirm-payment-btn"
                disabled={!selectedId}
                onClick={() => selectedId && onSelect(selectedId)}
            >
                Continue to Final Confirmation
            </button>
        </div>
    );
};
