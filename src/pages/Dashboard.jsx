import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CalendarDays, Clock, CheckCircle2, Heart } from 'lucide-react'
import { bookingAPI } from '@/lib/api-client'
import { useAuth } from '@/lib/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  
  const { data: bookings = [] } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingAPI.getMy().then(res => res.data)
  })

  const upcoming = bookings.filter(b => b.status !== 'cancelled' && new Date(b.check_in) >= new Date())
  const past = bookings.filter(b => b.status === 'completed' || new Date(b.check_out) < new Date())

  return (
    <div className="pt-24 pb-12 min-h-screen">
      <div className="max-w-5xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold mb-1">Welcome back{user ? `, ${user.full_name?.split(' ')[0] || ''}` : ''}</h1>
          <p className="text-gray-600">Manage your trips and bookings</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Upcoming', value: upcoming.length, icon: Clock, color: 'text-rose-500' },
            { label: 'Past', value: past.length, icon: CheckCircle2, color: 'text-green-500' },
            { label: 'Favorites', value: 0, icon: Heart, color: 'text-pink-500' },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {bookings.length === 0 && (
          <div className="text-center py-16">
            <CalendarDays className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="font-semibold text-lg mb-2">No trips yet</h3>
            <p className="text-gray-500 mb-4">Start exploring amazing places in Tanzania!</p>
            <Link to="/search">
              <Button className="bg-rose-500 hover:bg-rose-600">Explore properties</Button>
            </Link>
          </div>
        )}

        {upcoming.length > 0 && (
          <div className="mb-8">
            <h2 className="font-semibold mb-4">Upcoming trips</h2>
            <div className="space-y-4">
              {upcoming.slice(0, 3).map((b) => (
                <Card key={b.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{b.property_title}</h3>
                        <p className="text-sm text-gray-500">{b.property_city}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(b.check_in).toLocaleDateString()} - {new Date(b.check_out).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-rose-500 font-semibold">${b.total_price}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}