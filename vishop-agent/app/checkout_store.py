"""
ViShop Checkout Store

In-memory checkout state machine for UCP commerce flow.
Products come from the agent's existing online search - this only manages cart state.
"""

from dataclasses import dataclass, field
from typing import Optional
from uuid import uuid4
from decimal import Decimal
import logging

logger = logging.getLogger(__name__)

# ============================================================================
#  Data Types (simplified UCP-compatible structures)
# ============================================================================

@dataclass
class LineItem:
    """A product line item in the checkout."""
    id: str
    product_id: str
    name: str
    price: int  # Price in cents
    image_url: Optional[str] = None
    quantity: int = 1
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "item": {
                "id": self.product_id,
                "title": self.name,
                "price": self.price,
                "image_url": self.image_url,
            },
            "quantity": self.quantity,
            "totals": [{"type": "subtotal", "amount": self.price * self.quantity}]
        }


@dataclass 
class Buyer:
    """Buyer information."""
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None


@dataclass
class ShippingAddress:
    """Shipping address."""
    street_address: str
    city: str
    region: str
    postal_code: str
    country: str = "US"
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    
    def to_dict(self) -> dict:
        return {
            "street_address": self.street_address,
            "address_locality": self.city,
            "address_region": self.region,
            "postal_code": self.postal_code,
            "address_country": self.country,
            "first_name": self.first_name,
            "last_name": self.last_name,
        }


@dataclass
class OrderConfirmation:
    """Order confirmation details."""
    id: str
    permalink_url: str
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "permalink_url": self.permalink_url,
        }


@dataclass
class PaymentInstrument:
    """Mock payment instrument."""
    id: str
    brand: str
    last_digits: str
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "brand": self.brand,
            "last_digits": self.last_digits,
            "type": "card"
        }


@dataclass
class Checkout:
    """
    UCP-compatible Checkout object.
    
    States:
    - incomplete: Missing buyer email or shipping address
    - ready_for_complete: All info collected, awaiting payment
    - completed: Order placed successfully
    """
    id: str
    line_items: list[LineItem] = field(default_factory=list)
    status: str = "incomplete"
    currency: str = "USD"
    buyer: Optional[Buyer] = None
    shipping_address: Optional[ShippingAddress] = None
    order: Optional[OrderConfirmation] = None
    selected_instrument_id: Optional[str] = None
    
    def _calculate_totals(self) -> list[dict]:
        """Calculate checkout totals."""
        subtotal = sum(item.price * item.quantity for item in self.line_items)
        tax = subtotal // 10  # 10% tax
        shipping = 599  # $5.99 flat shipping
        total = subtotal + tax + shipping
        
        return [
            {"type": "subtotal", "display_text": "Subtotal", "amount": subtotal},
            {"type": "tax", "display_text": "Tax (10%)", "amount": tax},
            {"type": "shipping", "display_text": "Shipping", "amount": shipping},
            {"type": "total", "display_text": "Total", "amount": total},
        ]
    
    def to_dict(self) -> dict:
        """Convert to UCP-compatible dictionary."""
        result = {
            "id": self.id,
            "status": self.status,
            "currency": self.currency,
            "line_items": [item.to_dict() for item in self.line_items],
            "totals": self._calculate_totals(),
        }
        
        if self.buyer:
            result["buyer"] = {"email": self.buyer.email}
            
        if self.shipping_address:
            result["fulfillment"] = {
                "destination": {"address": self.shipping_address.to_dict()}
            }
            
        if self.order:
            result["order"] = self.order.to_dict()
            
        # Mock payment instruments
        instruments = [
            PaymentInstrument(id="pm_1", brand="amex", last_digits="1111"),
            PaymentInstrument(id="pm_2", brand="visa", last_digits="8888"),
            PaymentInstrument(id="pm_3", brand="mastercard", last_digits="5555"),
        ]

        result["payment"] = {
            "handlers": [
                {"id": "mock_payment", "name": "vishop.mock.payment"}
            ],
            "instruments": [ins.to_dict() for ins in instruments],
            "selected_instrument_id": self.selected_instrument_id
        }
        
        return result


# ============================================================================
#  Checkout Store
# ============================================================================

class CheckoutStore:
    """
    In-memory checkout store.
    
    Manages the checkout state machine:
    incomplete → ready_for_complete → completed
    """
    
    def __init__(self):
        self._checkouts: dict[str, Checkout] = {}
        self._orders: dict[str, Checkout] = {}
        logger.info("CheckoutStore initialized")
    
    def create_checkout(self) -> Checkout:
        """Create a new empty checkout."""
        checkout_id = str(uuid4())
        checkout = Checkout(id=checkout_id)
        self._checkouts[checkout_id] = checkout
        logger.info(f"Created checkout: {checkout_id}")
        return checkout
    
    def get_checkout(self, checkout_id: str) -> Optional[Checkout]:
        """Get a checkout by ID."""
        return self._checkouts.get(checkout_id)
    
    def add_item(
        self,
        checkout_id: str,
        product_id: str,
        name: str,
        price: float,
        image_url: Optional[str] = None,
        quantity: int = 1
    ) -> Checkout:
        """
        Add a product to checkout.
        Product data comes from the agent's online search.
        """
        checkout = self._checkouts.get(checkout_id)
        if not checkout:
            # Create new checkout if not exists
            checkout = Checkout(id=checkout_id)
            self._checkouts[checkout_id] = checkout
        
        # Convert price to cents
        price_cents = int(Decimal(str(price)) * 100)
        
        # Check if product already in cart
        for item in checkout.line_items:
            if item.product_id == product_id:
                item.quantity += quantity
                logger.info(f"Updated quantity for {product_id}: {item.quantity}")
                return checkout
        
        # Add new line item
        line_item = LineItem(
            id=str(uuid4()),
            product_id=product_id,
            name=name,
            price=price_cents,
            image_url=image_url,
            quantity=quantity
        )
        checkout.line_items.append(line_item)
        logger.info(f"Added {name} to checkout {checkout_id}")
        
        return checkout
    
    def update_customer_details(
        self,
        checkout_id: str,
        email: str,
        first_name: str,
        last_name: str,
        street_address: str,
        city: str,
        region: str,
        postal_code: str,
        country: str = "US"
    ) -> Optional[Checkout]:
        """Update buyer and shipping info."""
        checkout = self._checkouts.get(checkout_id)
        if not checkout:
            return None
        
        checkout.buyer = Buyer(
            email=email,
            first_name=first_name,
            last_name=last_name
        )
        
        checkout.shipping_address = ShippingAddress(
            street_address=street_address,
            city=city,
            region=region,
            postal_code=postal_code,
            country=country,
            first_name=first_name,
            last_name=last_name
        )
        
        logger.info(f"Updated customer details for checkout {checkout_id}")
        return checkout
    
    def start_payment(self, checkout_id: str) -> tuple[Optional[Checkout], Optional[str]]:
        """
        Validate checkout and transition to ready_for_complete.
        Returns (checkout, error_message).
        """
        checkout = self._checkouts.get(checkout_id)
        if not checkout:
            return None, "Checkout not found"
        
        if not checkout.line_items:
            return checkout, "Cart is empty"
        
        if not checkout.buyer:
            return checkout, "Please provide your email address"
        
        if not checkout.shipping_address:
            return checkout, "Please provide your shipping address"
        
        checkout.status = "ready_for_complete"
        logger.info(f"Checkout {checkout_id} ready for payment")
        return checkout, None
    
    def update_payment_instrument(self, checkout_id: str, instrument_id: str) -> Optional[Checkout]:
        """Set the selected payment instrument."""
        checkout = self._checkouts.get(checkout_id)
        if not checkout:
            return None
        
        checkout.selected_instrument_id = instrument_id
        logger.info(f"Selected instrument {instrument_id} for checkout {checkout_id}")
        return checkout
    
    def complete_checkout(self, checkout_id: str) -> Optional[Checkout]:
        """
        Complete the checkout and create an order.
        In a real implementation, this would process payment.
        """
        checkout = self._checkouts.get(checkout_id)
        if not checkout:
            return None
        
        if checkout.status != "ready_for_complete":
            return None
        
        # Create order
        order_id = f"ORD-{uuid4().hex[:8].upper()}"
        checkout.order = OrderConfirmation(
            id=order_id,
            permalink_url=f"https://vishop.demo/orders/{order_id}"
        )
        checkout.status = "completed"
        
        # Move to orders
        self._orders[order_id] = checkout
        del self._checkouts[checkout_id]
        
        logger.info(f"Order placed: {order_id}")
        return checkout


# Global singleton instance
checkout_store = CheckoutStore()
