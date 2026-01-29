"""
ViShop UCP Shopping Tools

ADK tools for checkout and payment flow.
These wrap the CheckoutStore to provide shopping functionality to the agent.
"""

import logging
from typing import Optional, Any
from google.adk.tools.tool_context import ToolContext

from app.checkout_store import checkout_store, Checkout

logger = logging.getLogger(__name__)

# ============================================================================
#  State Keys (following ADK convention)
# ============================================================================

ADK_USER_CHECKOUT_ID = "user:checkout_id"
UCP_CHECKOUT_KEY = "a2a.ucp.checkout"

# ============================================================================
#  Helper Functions
# ============================================================================

def _error_response(message: str) -> dict:
    """Create a standardized error response."""
    return {"message": message, "status": "error"}


def _checkout_response(checkout: Checkout) -> dict:
    """Create a UCP checkout response."""
    return {
        UCP_CHECKOUT_KEY: checkout.to_dict(),
        "status": "success"
    }


# ============================================================================
#  Shopping Tools
# ============================================================================

def add_to_checkout(
    tool_context: ToolContext,
    product_id: str,
    name: str,
    price: float,
    image_url: Optional[str] = None,
    quantity: int = 1
) -> dict:
    """
    Add a product to the shopping cart.
    
    Use this when the user wants to add a product they found to their cart.
    The product information comes from your earlier search results.
    
    Args:
        tool_context: The tool context for state access.
        product_id: Unique identifier for the product.
        name: Product name/title.
        price: Product price in dollars (e.g., 29.99).
        image_url: URL to product image (optional).
        quantity: Number of items to add (default: 1).
    
    Returns:
        dict: Checkout object with current cart state.
    """
    try:
        checkout_id = tool_context.state.get(ADK_USER_CHECKOUT_ID)
        
        if not checkout_id:
            # Create new checkout
            checkout = checkout_store.create_checkout()
            checkout_id = checkout.id
            tool_context.state[ADK_USER_CHECKOUT_ID] = checkout_id
            logger.info(f"Created new checkout: {checkout_id}")
        
        checkout = checkout_store.add_item(
            checkout_id=checkout_id,
            product_id=product_id,
            name=name,
            price=price,
            image_url=image_url,
            quantity=quantity
        )
        
        return _checkout_response(checkout)
        
    except Exception as e:
        logger.exception("Error adding to checkout")
        return _error_response(f"Failed to add item: {str(e)}")


def get_checkout(tool_context: ToolContext) -> dict:
    """
    Get the current checkout/cart state.
    
    Use this to show the user what's in their cart.
    
    Args:
        tool_context: The tool context for state access.
    
    Returns:
        dict: Current checkout object.
    """
    checkout_id = tool_context.state.get(ADK_USER_CHECKOUT_ID)
    
    if not checkout_id:
        return _error_response("No items in cart yet. Add products first!")
    
    checkout = checkout_store.get_checkout(checkout_id)
    if not checkout:
        return _error_response("Cart not found. Please add items first.")
    
    return _checkout_response(checkout)


def update_customer_details(
    tool_context: ToolContext,
    email: str,
    first_name: str,
    last_name: str,
    street_address: str,
    city: str,
    region: str,
    postal_code: str,
    country: str = "US"
) -> dict:
    """
    Update buyer and shipping information.
    
    Use this when the user provides their email and shipping address.
    After this, call start_payment to proceed to payment.
    
    Args:
        tool_context: The tool context for state access.
        email: Customer email address.
        first_name: Customer first name.
        last_name: Customer last name.
        street_address: Street address for shipping.
        city: City for shipping.
        region: State/region for shipping.
        postal_code: ZIP/postal code for shipping.
        country: Country code (default: US).
    
    Returns:
        dict: Updated checkout object.
    """
    checkout_id = tool_context.state.get(ADK_USER_CHECKOUT_ID)
    
    if not checkout_id:
        return _error_response("No checkout found. Please add items first.")
    
    checkout = checkout_store.update_customer_details(
        checkout_id=checkout_id,
        email=email,
        first_name=first_name,
        last_name=last_name,
        street_address=street_address,
        city=city,
        region=region,
        postal_code=postal_code,
        country=country
    )
    
    if not checkout:
        return _error_response("Checkout not found.")
    
    # Automatically start payment after customer details
    return start_payment(tool_context)


def start_payment(tool_context: ToolContext) -> dict:
    """
    Validate checkout and prepare for payment.
    
    This checks that all required info (email, address) is present
    and transitions the checkout to "ready_for_complete" status.
    
    Args:
        tool_context: The tool context for state access.
    
    Returns:
        dict: Checkout ready for payment, or error message.
    """
    checkout_id = tool_context.state.get(ADK_USER_CHECKOUT_ID)
    
    if not checkout_id:
        return _error_response("No checkout found. Please add items first.")
    
    checkout, error = checkout_store.start_payment(checkout_id)
    
    if error:
        return {
            "message": error,
            "status": "requires_more_info",
            UCP_CHECKOUT_KEY: checkout.to_dict() if checkout else None
        }
    
    return _checkout_response(checkout)


def complete_checkout(tool_context: ToolContext) -> dict:
    """
    Complete the checkout and place the order.
    
    Use this after the user confirms payment. This creates the order
    and returns an order confirmation.
    
    Args:
        tool_context: The tool context for state access.
    
    Returns:
        dict: Completed checkout with order confirmation.
    """
    checkout_id = tool_context.state.get(ADK_USER_CHECKOUT_ID)
    
    if not checkout_id:
        return _error_response("No checkout found.")
    
    checkout = checkout_store.complete_checkout(checkout_id)
    
    if not checkout:
        return _error_response("Unable to complete checkout. Please verify your cart and try again.")
    
    # Clear checkout from session
    tool_context.state[ADK_USER_CHECKOUT_ID] = None
    
    logger.info(f"Order completed: {checkout.order.id}")
    
    return {
        UCP_CHECKOUT_KEY: checkout.to_dict(),
        "status": "success",
        "message": f"🎉 Order placed successfully! Your order ID is {checkout.order.id}"
    }


def select_payment_instrument(tool_context: ToolContext, instrument_id: str) -> dict:
    """
    Select a payment instrument (mock credit card) for the checkout.
    
    Use this when the user chooses a specific card from the payment selector.
    
    Args:
        tool_context: The tool context for state access.
        instrument_id: The ID of the selected payment instrument (e.g., "pm_1").
    
    Returns:
        dict: Updated checkout object with selection recorded.
    """
    checkout_id = tool_context.state.get(ADK_USER_CHECKOUT_ID)
    
    if not checkout_id:
        return _error_response("No checkout found.")
    
    checkout = checkout_store.update_payment_instrument(checkout_id, instrument_id)
    
    if not checkout:
        return _error_response("Checkout not found.")
    
    return _checkout_response(checkout)


# ============================================================================
#  List of all shopping tools for export
# ============================================================================

SHOPPING_TOOLS = [
    add_to_checkout,
    get_checkout,
    update_customer_details,
    start_payment,
    select_payment_instrument,
    complete_checkout,
]
