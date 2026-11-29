import { z } from 'zod';

export const checkoutFormSchema = z.object({
  email: z.string().email('Please enter a valid email for order dispatch confirmation'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  address: z.string().min(3, 'Shipping street address is required'),
  apartment: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State or province is required'),
  postalCode: z.string().min(5, 'Valid postal code is required (e.g. 560001)'),
  country: z.string().min(2, 'Country is required'),
  phone: z.string().min(10, 'Valid 10-digit mobile number is required for delivery coordination'),
  shippingMethod: z.enum(['standard', 'express']).default('standard'),
  paymentGateway: z.enum(['stripe', 'razorpay', 'cod']).default('razorpay'),
  // Optional payment field placeholders for simulated gateway entry
  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvc: z.string().optional(),
  upiId: z.string().optional(),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;
