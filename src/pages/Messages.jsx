import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { bookingAPI } from '@/lib/api-client';
import { Card } from "@/components/ui/card";
import { MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import MessagingThread from '@/components/messaging/MessagingThread';

export default function Messages() {
  const { user } = useAuth();
  const [selectedBooking, setSelectedBooking] = useState(null);

  const { data: myBookings = [] } = useQuery({
    queryKey: ['my-messages-bookings'],
    queryFn: () => bookingAPI.getMy().then(res => res.data),
    enabled: !!user,
  });

  const { data: hostBookings = [] } = useQuery({
    queryKey: ['host-messages-bookings'],
    queryFn: () => bookingAPI.getHost().then(res => res.data),
    enabled: !!user,
  });

  if (!user) return (
    <div className="pt-24 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
    </div>
  );

  const allBookings = [...myBookings, ...hostBookings];

  return (
    <div className="pt-20 pb-12 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold">Ujumbe</h1>
          <p className="text-muted-foreground">Mawasiliano kati ya wageni na wenyeji</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4" style={{ height: '70vh' }}>
          <div className="md:col-span-2 flex flex-col gap-2 overflow-y-auto">
            {allBookings.length === 0 && (
              <div className="text-center py-16">
                <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="font-semibold">Hakuna mazungumzo bado</p>
                <p className="text-muted-foreground text-sm mt-1">Ujumbe utaonekana hapa baada ya kufanya booking</p>
              </div>
            )}
            {allBookings.map(booking => {
              const isGuest = booking.guest_id === user.id;
              const otherName = isGuest ? 'Host' : (booking.guest_name || 'Guest');
              const isSelected = selectedBooking?.id === booking.id;

              return (
                <Card
                  key={booking.id}
                  className={`cursor-pointer transition-all hover:shadow-md p-3 ${isSelected ? 'border-primary ring-1 ring-primary' : ''}`}
                  onClick={() => setSelectedBooking(booking)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary shrink-0">
                      {otherName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <p className="font-semibold text-sm truncate">{otherName}</p>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{booking.property_title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(booking.check_in), 'MMM d')} – {format(new Date(booking.check_out), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="md:col-span-3 border border-border rounded-xl overflow-hidden flex flex-col">
            {selectedBooking ? (
              <MessagingThread
                booking={selectedBooking}
                currentUser={user}
                onBack={() => setSelectedBooking(null)}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-3">
                <MessageCircle className="w-12 h-12 opacity-30" />
                <p className="text-sm">Chagua mazungumzo kuanza</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}