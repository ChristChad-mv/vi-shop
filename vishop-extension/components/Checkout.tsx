import React from 'react';
import './Checkout.css';

// ============================================================================
//  Types (matching UCP Checkout structure from backend)
// ============================================================================

interface LineItemData {
    id: string;
    item: {
        id: string;
        title: string;
        price: number;
        image_url?: string;
    };
    quantity: number;
    totals?: { type: string; amount: number }[];
}

interface TotalData {
    type: string;
    display_text: string;
    amount: number;
}

interface OrderConfirmation {
    id: string;
    permalink_url: string;
}

export interface CheckoutData {
    id: string;
    status: 'incomplete' | 'ready_for_complete' | 'completed';
    currency: string;
    line_items: LineItemData[];
    totals: TotalData[];
    buyer?: { email: string };
    fulfillment?: {
        destination?: {
            address?: Record<string, string>;
        };
    };
    payment?: {
        instruments: any[];
        selected_instrument_id?: string;
    };
    order?: OrderConfirmation;
}

// ============================================================================
//  Price Formatting
// ============================================================================

const formatPrice = (cents: number, currency = 'USD'): string => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
    }).format(cents / 100);
};

// ============================================================================
//  Line Item Component
// ============================================================================

interface LineItemProps {
    item: LineItemData;
    currency: string;
}

const LineItem: React.FC<LineItemProps> = ({ item, currency }) => (
    <div className="checkout-line-item">
        {item.item.image_url && (
            <img
                src={item.item.image_url}
                alt={item.item.title}
                className="checkout-item-image"
                onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                }}
            />
        )}
        <div className="checkout-item-details">
            <span className="checkout-item-title">{item.item.title}</span>
            <span className="checkout-item-qty">Qty: {item.quantity}</span>
        </div>
        <span className="checkout-item-price">
            {formatPrice(item.item.price * item.quantity, currency)}
        </span>
    </div>
);

// ============================================================================
//  Totals Component
// ============================================================================

interface TotalsProps {
    totals: TotalData[];
    currency: string;
}

const Totals: React.FC<TotalsProps> = ({ totals, currency }) => (
    <div className="checkout-totals">
        {totals.map((total) => (
            <div
                key={total.type}
                className={`checkout-total-row ${total.type === 'total' ? 'checkout-total-final' : ''}`}
            >
                <span>{total.display_text}</span>
                <span>{formatPrice(total.amount, currency)}</span>
            </div>
        ))}
    </div>
);

// ============================================================================
//  Order Confirmation Component
// ============================================================================

interface OrderConfirmationProps {
    order: OrderConfirmation;
}

const OrderConfirmationView: React.FC<OrderConfirmationProps> = ({ order }) => (
    <div className="checkout-order-confirmation">
        <div className="checkout-success-icon">🎉</div>
        <h3>Order Confirmed!</h3>
        <p className="checkout-order-id">Order ID: <strong>{order.id}</strong></p>
        <p className="checkout-order-message">
            Thank you for your purchase! Your order has been placed successfully.
        </p>
        <a
            href={order.permalink_url}
            target="_blank"
            rel="noopener noreferrer"
            className="checkout-view-order-btn"
        >
            View Order Details
        </a>
    </div>
);

// ============================================================================
//  Main Checkout Component
// ============================================================================

interface CheckoutProps {
    checkout: CheckoutData;
    onProceedToPayment?: () => void;
    onConfirmPayment?: () => void;
    hideActions?: boolean;
}

export const Checkout: React.FC<CheckoutProps> = ({
    checkout,
    onProceedToPayment,
    onConfirmPayment,
    hideActions = false
}) => {
    // Show order confirmation if completed
    if (checkout.status === 'completed' && checkout.order) {
        return <OrderConfirmationView order={checkout.order} />;
    }

    const isReadyForPayment = checkout.status === 'ready_for_complete';
    const hasItems = checkout.line_items.length > 0;

    return (
        <div className="checkout-container">
            <div className="checkout-header">
                <h3>🛒 Your Cart</h3>
                <span className={`checkout-status checkout-status-${checkout.status}`}>
                    {checkout.status === 'incomplete' ? 'In Progress' : 'Ready to Pay'}
                </span>
            </div>

            {/* Line Items */}
            {hasItems ? (
                <div className="checkout-items">
                    {checkout.line_items.map((item) => (
                        <LineItem key={item.id} item={item} currency={checkout.currency} />
                    ))}
                </div>
            ) : (
                <p className="checkout-empty">Your cart is empty</p>
            )}

            {/* Totals */}
            {hasItems && <Totals totals={checkout.totals} currency={checkout.currency} />}

            {/* Shipping Info (if present) */}
            {checkout.fulfillment?.destination?.address && (
                <div className="checkout-shipping">
                    <h4>📦 Shipping To</h4>
                    <p>
                        {checkout.fulfillment.destination.address.first_name}{' '}
                        {checkout.fulfillment.destination.address.last_name}
                    </p>
                    <p>{checkout.fulfillment.destination.address.street_address}</p>
                    <p>
                        {checkout.fulfillment.destination.address.address_locality},{' '}
                        {checkout.fulfillment.destination.address.address_region}{' '}
                        {checkout.fulfillment.destination.address.postal_code}
                    </p>
                </div>
            )}

            {/* Action Buttons */}
            {!hideActions && (
                <div className="checkout-actions">
                    {checkout.status === 'incomplete' && hasItems && onProceedToPayment && (
                        <button
                            className="checkout-btn checkout-btn-primary"
                            onClick={onProceedToPayment}
                        >
                            Proceed to Checkout
                        </button>
                    )}

                    {isReadyForPayment && onConfirmPayment && (
                        <button
                            className="checkout-btn checkout-btn-confirm"
                            onClick={onConfirmPayment}
                        >
                            {checkout.payment?.selected_instrument_id
                                ? "✓ Finalize Purchase"
                                : "💳 Select Payment Method"}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default Checkout;
