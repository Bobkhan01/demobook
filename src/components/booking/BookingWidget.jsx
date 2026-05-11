import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Star, ChevronDown, ChevronUp } from 'lucide-react';
import { bookingAPI } from '@/lib/api-client';
import { useAuth } from '@/lib/AuthContext';
import { motion } from 'framer-motion';

export default function BookingWidget({ property }) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const navigate = useNavigate();

  const nights = checkIn && checkOut
    ? Math.max(0, Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)))
    : 0;

  const subtotal = nights * (property.price_per_night || 0);
  const cleaningFee = property.cleaning_fee || 50;
  const serviceFee = Math.round(subtotal * (property.service_fee_percent || 12) / 100);
  const total = subtotal + cleaningFee + serviceFee;

  const { user, isAuthenticated } = useAuth()
  
  const handleBook = async () => {
    if (!checkIn || !checkOut || nights < 1) return;
    
    if (!isAuthenticated) {
      navigate('/login')
      return;
    }
    
    setLoading(true);
    try {
      const booking = await bookingAPI.create({
        property_id: property.id,
        check_in: checkIn,
        check_out: checkOut,
        guests,
      });
      setLoading(false);
      navigate(`/booking-confirmation/${booking.data.id}`);
    } catch (error) {
      setLoading(false);
      console.error('Booking error:', error);
    }
  };

  return (
    <Card className="sticky top-24 shadow-xl border border-border">
      <CardContent className="p-6 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <span className="text-2xl font-bold">${property.price_per_night}</span>
            <span className="text-muted-foreground"> night</span>
          </div>
          {property.average_rating > 0 && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 fill-foreground" />
              <span className="font-medium">{property.average_rating?.toFixed(1)}</span>
              <span className="text-muted-foreground">({property.review_count})</span>
            </div>
          )}
        </div>

        <div className="border border-border rounded-xl overflow-hidden">
          <div className="grid grid-cols-2 divide-x divide-border">
            <div className="p-3">
              <Label className="text-[10px] font-bold uppercase tracking-wider">Check-in</Label>
              <Input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="border-0 p-0 h-auto text-sm shadow-none focus-visible:ring-0"
              />
            </div>
            <div className="p-3">
              <Label className="text-[10px] font-bold uppercase tracking-wider">Checkout</Label>
              <Input
                type="date"
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="border-0 p-0 h-auto text-sm shadow-none focus-visible:ring-0"
              />
            </div>
          </div>
          <div className="border-t border-border p-3">
            <Label className="text-[10px] font-bold uppercase tracking-wider">Guests</Label>
            <Input
              type="number"
              min={1}
              max={property.max_guests || 10}
              value={guests}
              onChange={(e) => setGuests(parseInt(e.target.value) || 1)}
              className="border-0 p-0 h-auto text-sm shadow-none focus-visible:ring-0"
            />
          </div>
        </div>

        <Button
          onClick={handleBook}
          disabled={!checkIn || !checkOut || nights < 1 || loading}
          className="w-full h-12 text-base font-semibold rounded-xl"
        >
          {loading ? 'Booking...' : nights > 0 ? 'Reserve' : 'Check availability'}
        </Button>

        {nights > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-3 pt-2"
          >
            <button
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="w-full flex items-center justify-between text-sm text-muted-foreground hover:text-foreground"
            >
              <span>Price details</span>
              {showBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showBreakdown && (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="underline text-muted-foreground">${property.price_per_night} x {nights} nights</span>
                  <span>${subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline text-muted-foreground">Cleaning fee</span>
                  <span>${cleaningFee}</span>
                </div>
                <div className="flex justify-between">
                  <span className="underline text-muted-foreground">Service fee</span>
                  <span>${serviceFee}</span>
                </div>
              </div>
            )}

            <div className="flex justify-between font-semibold pt-3 border-t">
              <span>Total</span>
              <span>${total}</span>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}