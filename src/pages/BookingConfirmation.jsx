import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { bookingAPI, paymentAPI } from '@/lib/api-client';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Calendar, MapPin, Users, CreditCard, ArrowRight, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_...');

function PaymentForm({ booking, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState('');

  useEffect(() => {
    // Create payment intent when component mounts
    const createIntent = async () => {
      try {
        const response = await paymentAPI.createIntent(booking.id);
        setClientSecret(response.data.client_secret);
      } catch (error) {
        console.error('Error creating payment intent:', error);
      }
    };
    
    if (booking.payment_status !== 'paid') {
      createIntent();
    }
  }, [booking]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!stripe || !elements) return;
    
    setLoading(true);
    
    const cardElement = elements.getElement(CardElement);
    
    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });
      
      if (error) {
        console.error(error);
        setLoading(false);
      } else if (paymentIntent.status === 'succeeded') {
        // Confirm payment on backend
        await paymentAPI.confirm({
          payment_intent_id: paymentIntent.id,
          booking_id: booking.id
        });
        
        onSuccess();
      }
    } catch (error) {
      console.error('Payment error:', error);
      setLoading(false);
    }
  };

  if (booking.payment_status === 'paid') {
    return (
      <div className="text-center py-8">
        <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-green-600">Payment Completed</h3>
        <p className="text-muted-foreground">Your booking is fully confirmed!</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 border rounded-lg">
        <CardElement 
          options={{
            style: {
              base: {
                fontSize: '16px',
                color: '#424770',
                '::placeholder': {
                  color: '#aab7c4',
                },
              },
            },
          }}
        />
      </div>
      <Button 
        type="submit" 
        className="w-full" 
        disabled={!stripe || loading}
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing Payment...
          </>
        ) : (
          `Pay $${booking.total_price}`
        )}
      </Button>
    </form>
  );
}

export default function BookingConfirmation() {
  const { id } = useParams()
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  
  const { data: booking, isLoading, refetch } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingAPI.get(id).then(res => res.data),
    enabled: !!id,
  });

  const handlePaymentSuccess = () => {
    setPaymentCompleted(true);
    refetch(); // Refresh booking data
  };

  if (isLoading || !booking) {
    return (
      <div className="pt-24 flex justify-center items-center min-h-screen">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="pt-24 pb-12 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-10"
        >
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
            paymentCompleted || booking.payment_status === 'paid' 
              ? 'bg-green-100 dark:bg-green-900/30' 
              : 'bg-blue-100 dark:bg-blue-900/30'
          }`}>
            <CheckCircle2 className={`w-8 h-8 ${
              paymentCompleted || booking.payment_status === 'paid' 
                ? 'text-green-600' 
                : 'text-blue-600'
            }`} />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            {paymentCompleted || booking.payment_status === 'paid' 
              ? 'Booking Confirmed!' 
              : 'Complete Your Booking'}
          </h1>
          <p className="text-muted-foreground">
            {paymentCompleted || booking.payment_status === 'paid' 
              ? 'Your reservation has been confirmed successfully.' 
              : 'Secure your booking with payment.'}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex gap-4 items-start mb-6">
                {booking.property_image && (
                  <img src={booking.property_image} alt="" className="w-24 h-20 rounded-xl object-cover" />
                )}
                <div>
                  <h2 className="font-semibold">{booking.property_title}</h2>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {booking.property_city}
                  </p>
                  <Badge variant="secondary" className="mt-2">
                    {booking.status === 'pending' ? 'Awaiting host confirmation' : booking.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Check-in</p>
                  <p className="font-medium">{format(new Date(booking.check_in), 'EEE, MMM d, yyyy')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Check-out</p>
                  <p className="font-medium">{format(new Date(booking.check_out), 'EEE, MMM d, yyyy')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Guests</p>
                  <p className="font-medium">{booking.guests}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> Total</p>
                  <p className="font-bold text-lg">${booking.total_price}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-3">Price breakdown</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">${booking.price_per_night} x {booking.nights} nights</span>
                  <span>${booking.price_per_night * booking.nights}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cleaning fee</span>
                  <span>${booking.cleaning_fee || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service fee</span>
                  <span>${booking.service_fee || 0}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t">
                  <span>Total</span>
                  <span>${booking.total_price}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Section */}
          {(booking.payment_status !== 'paid' && !paymentCompleted) && (
            <Card className="mb-8">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Secure Payment
                </h3>
                <Elements stripe={stripePromise}>
                  <PaymentForm booking={booking} onSuccess={handlePaymentSuccess} />
                </Elements>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-3">
            <Link to="/dashboard" className="flex-1">
              <Button variant="outline" className="w-full rounded-xl">View bookings</Button>
            </Link>
            <Link to="/" className="flex-1">
              <Button className="w-full rounded-xl gap-2">
                Continue exploring <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}