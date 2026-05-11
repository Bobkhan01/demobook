import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

export default function MessagingThread({ booking, currentUser, onBack }) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);
  const queryClient = useQueryClient();

  const otherEmail = currentUser.email === booking.guest_email ? booking.host_email : booking.guest_email;
  const otherName = currentUser.email === booking.guest_email ? (booking.host_name || 'Host') : (booking.guest_name || 'Guest');

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', booking.id],
    queryFn: () => base44.entities.Message.filter({ booking_id: booking.id }, 'created_date'),
    refetchInterval: 3000,
  });

  // Mark unread as read
  useEffect(() => {
    const unread = messages.filter(m => m.recipient_email === currentUser.email && !m.is_read);
    unread.forEach(m => base44.entities.Message.update(m.id, { is_read: true }));
    if (unread.length > 0) queryClient.invalidateQueries({ queryKey: ['unread-messages'] });
  }, [messages, currentUser.email]);

  // Subscribe real-time
  useEffect(() => {
    const unsub = base44.entities.Message.subscribe((event) => {
      if (event.data?.booking_id === booking.id) {
        queryClient.invalidateQueries({ queryKey: ['messages', booking.id] });
        queryClient.invalidateQueries({ queryKey: ['unread-messages'] });
      }
    });
    return unsub;
  }, [booking.id, queryClient]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useMutation({
    mutationFn: () => base44.entities.Message.create({
      booking_id: booking.id,
      property_id: booking.property_id,
      sender_email: currentUser.email,
      sender_name: currentUser.full_name || currentUser.email,
      recipient_email: otherEmail,
      content: text.trim(),
      is_read: false,
    }),
    onSuccess: () => {
      setText('');
      queryClient.invalidateQueries({ queryKey: ['messages', booking.id] });
    },
  });

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage.mutate();
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border shrink-0">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        )}
        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-semibold text-primary text-sm shrink-0">
          {otherName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{otherName}</p>
          <p className="text-xs text-muted-foreground truncate">{booking.property_title}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
        {messages.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-8">
            Hamna ujumbe bado. Anza mazungumzo!
          </div>
        )}
        <AnimatePresence>
          {messages.map((msg) => {
            const isMe = msg.sender_email === currentUser.email;
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                  isMe
                    ? 'bg-primary text-primary-foreground rounded-br-sm'
                    : 'bg-muted text-foreground rounded-bl-sm'
                }`}>
                  <p>{msg.content}</p>
                  <p className={`text-[10px] mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                    {format(new Date(msg.created_date), 'HH:mm')}
                    {isMe && <span className="ml-1">{msg.is_read ? '✓✓' : '✓'}</span>}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} className="p-4 border-t border-border flex gap-2 shrink-0">
        <Input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Andika ujumbe..."
          className="rounded-full"
          autoComplete="off"
        />
        <Button type="submit" size="icon" className="rounded-full shrink-0" disabled={!text.trim() || sendMessage.isPending}>
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}