import React from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, Home, DollarSign, CalendarDays } from 'lucide-react'
import { propertyAPI, bookingAPI } from '@/lib/api-client'
import { useAuth } from '@/lib/AuthContext'

export default function HostDashboard() {
  const { user } = useAuth()

  const { data: properties = [] } = useQuery({
    queryKey: ['my-properties'],
    queryFn: () => propertyAPI.getAll({ host_id: user?.id }).then(res => res.data)
  })

  const { data: bookings = [] } = useQuery({
    queryKey: ['host-bookings'],
    queryFn: () => bookingAPI.getHost().then(res => res.data)
  })

  const totalEarnings = bookings.filter(b => b.status === 'completed').reduce((s, b) => s + (b.total_price || 0), 0)
  const pendingBookings = bookings.filter(b => b.status === 'pending')

  return (
    <div className="pt-24 pb-12 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Host Dashboard</h1>
            <p className="text-gray-600 mt-1">Manage your properties and bookings</p>
          </div>
          <Link to="/host">
            <Button className="bg-rose-500 hover:bg-rose-600 gap-2">
              <Plus className="w-4 h-4" /> Add Property
            </Button>
          </Link>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
                <Home className="w-5 h-5 text-rose-500" />
              </div>
              <div>
                <p className="text-xl font-bold">{properties.length}</p>
                <p className="text-xs text-gray-500">Listings</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <p className="text-xl font-bold">${totalEarnings}</p>
                <p className="text-xs text-gray-500">Total earnings</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <CalendarDays className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-xl font-bold">{pendingBookings.length}</p>
                <p className="text-xs text-gray-500">Pending requests</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Listings */}
        <div className="mb-8">
          <h2 className="font-semibold mb-4">Your Listings</h2>
          {properties.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl">
              <Home className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No properties yet</p>
              <Link to="/host">
                <Button className="bg-rose-500 hover:bg-rose-600">Create your first listing</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {properties.slice(0, 6).map((p) => (
                <Card key={p.id}>
                  <CardContent className="p-4">
                    <div className="aspect-video rounded-lg overflow-hidden mb-3">
                      <img src={p.images?.[0] || '/placeholder.jpg'} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    <h3 className="font-semibold">{p.title}</h3>
                    <p className="text-sm text-gray-500">{p.city}</p>
                    <p className="font-bold mt-2">${p.price_per_night}/night</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}