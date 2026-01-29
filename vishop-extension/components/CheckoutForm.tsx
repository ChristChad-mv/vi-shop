import React, { useState } from 'react';
import './CheckoutForm.css';

interface CheckoutFormProps {
    onSubmit: (data: {
        email: string;
        first_name: string;
        last_name: string;
        street_address: string;
        city: string;
        region: string;
        postal_code: string;
    }) => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({ onSubmit }) => {
    const [formData, setFormData] = useState({
        email: 'alex.doe@example.com',
        first_name: 'Alex',
        last_name: 'Doe',
        street_address: '123 Gemini Way',
        city: 'Mountain View',
        region: 'CA',
        postal_code: '94043'
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="checkout-form-card">
            <h3 className="form-title">Shipping & Contact Info</h3>
            <form onSubmit={handleSubmit} className="integrated-checkout-form">
                <div className="form-group">
                    <label>Email Address</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label>First Name</label>
                    <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label>Last Name</label>
                    <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label>Street Address</label>
                    <input type="text" name="street_address" value={formData.street_address} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label>City</label>
                    <input type="text" name="city" value={formData.city} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label>State/Region</label>
                    <input type="text" name="region" value={formData.region} onChange={handleChange} required />
                </div>

                <div className="form-group">
                    <label>Zip Code</label>
                    <input type="text" name="postal_code" value={formData.postal_code} onChange={handleChange} required />
                </div>

                <button type="submit" className="save-shipping-btn">
                    Save Shipping Info
                </button>
            </form>
        </div>
    );
};
