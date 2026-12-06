from fastapi import FastAPI
from pydantic import BaseModel
from datetime import date

app = FastAPI(title="TripSphere Pricing Engine")

class PricingRequest(BaseModel):
    base_price: float
    check_in: date
    check_out: date
    guests: int = 1

class PricingResponse(BaseModel):
    base_price: float
    days: int
    subtotal: float
    tax_amount: float
    total_amount: float
    currency: str

@app.get("/health")
def health_check():
    return {"status": "UP", "service": "pricing-engine"}

@app.post("/calculate", response_model=PricingResponse)
def calculate_price(req: PricingRequest):
    # 1. Calculate days
    days = (req.check_out - req.check_in).days
    if days <= 0:
        days = 1

    # 2. Calculate subtotal
    subtotal = req.base_price * days

    # 3. Apply 18% GST (Tax)
    tax_rate = 0.18
    tax_amount = subtotal * tax_rate

    # 4. Total amount
    total_amount = subtotal + tax_amount

    return PricingResponse(
        base_price=req.base_price,
        days=days,
        subtotal=subtotal,
        tax_amount=tax_amount,
        total_amount=total_amount,
        currency="INR"
    )