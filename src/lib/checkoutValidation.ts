import { z } from 'zod';

export const checkoutFormSchema = z.object({
  email: z.string().email('Please enter a valid email for order dispatch confirmation'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  address: z.string().min(3, 'Shipping street address is required'),
  apartment: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State or province is required'),
  postalCode: z.string().min(3, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
  phone: z.string().min(7, 'Phone number is required for courier delivery coordination'),
  shippingMethod: z.enum(['standard', 'express']).default('standard'),
  paymentGateway: z.enum(['stripe', 'razorpay']).default('stripe'),
  // Optional payment field placeholders for simulated gateway entry
  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvc: z.string().optional(),
  upiId: z.string().optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;
