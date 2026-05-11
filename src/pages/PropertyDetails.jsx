import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { MapPin, ShieldCheck, Calendar, ChevronDown, ChevronUp, Users } from 'lucide-react'
import { propertyAPI } from '@/lib/api-client'
import BookingWidget from '../components/booking/BookingWidget'
import PropertyImageGallery from '../components/properties/PropertyImageGallery'
import ReviewSection from '../components/reviews/ReviewSection'

const AMENITY_ICONS = {
  'WiFi': '📶',
  'Kitchen': '🍳',
  'Free parking': '🚗',
  'Pool': '🏊',
  'Air conditioning': '❄️',
  'TV': '📺',
  'Gym': '💪',
  'Washer': '🧺',
  'Dryer': '🌬️'
}

export default function PropertyDetails() {
  const { id } = useParams()
  const [isFavorited, setIsFavorited] = useState(false)
  const [showAllAmenities, setShowAllAmenities] = useState(false)

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: () => propertyAPI.get(id).then(res => res.data)
  })

  const displayedAmenities = showAllAmenities 
    ? (property?.amenities || []) 
    : (property?.amenities || []).slice(0, 6)

  if (isLoading || !property) {
    return (
      <div className="pt-24 flex justify-center items-center min-h-screen">
        <div className="w-8 h-8 border-4 border-gray-200 border-t-rose-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <span className="text-rose-500 font-medium">★ {property.average_rating?.toFixed(1) || 'New'}</span>
              <span>({property.review_count} reviews)</span>
            </div>
            <span>·</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {property.city}, {property.country}
            </div>
          </div>
        </motion.div>

        {/* Image Gallery */}
        <PropertyImageGallery images={property.images || []} />

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mt-12">
          {/* Left */}
          <div className="lg:col-span-2 space-y-8">
            {/* Host Info */}
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold">
                  {property.property_type?.charAt(0).toUpperCase() + property.property_type?.slice(1)} hosted by {property.host?.full_name || 'Host'}
                </h2>
                <p className="text-gray-600 mt-1">
                  {property.max_guests || 4} guests · {property.bedrooms || 1} bedrooms · {property.beds || 1} beds · {property.bathrooms || 1} bath
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                {property.host?.avatar ? (
                  <img src={property.host.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Users className="w-6 h-6 text-gray-400" />
                )}
              </div>
            </div>

            <Separator />

            {/* Highlights */}
            <div className="space-y-4">
              {[
                { icon: ShieldCheck, title: 'Premium location', desc: 'Located in the heart of Tanzania\'s best destinations.' },
                { icon: Calendar, title: 'Flexible cancellation', desc: 'Cancel up to 48 hours before check-in for a full refund.' },
                { icon: Users, title: '24/7 support', desc: 'Our team is always available to help with anything you need.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex gap-4">
                  <Icon className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">{title}</p>
                    <p className="text-sm text-gray-600">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            {/* Description */}
            <div>
              <h3 className="text-lg font-semibold mb-3">About this place</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {property.description || 'No description available.'}
              </p>
            </div>

            <Separator />

            {/* Amenities */}
            <div>
              <h3 className="text-lg font-semibold mb-4">What this place offers</h3>
              <div className="grid grid-cols-2 gap-4">
                {displayedAmenities.map((amenity) => (
                  <div key={amenity} className="flex items-center gap-3 text-sm">
                    <span className="text-lg">{AMENITY_ICONS[amenity] || '✨'}</span>
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
              {(property.amenities?.length || 0) > 6 && (
                <button onClick={() => setShowAllAmenities(!showAllAmenities)} className="mt-5 text-rose-500 font-medium hover:underline flex items-center gap-1">
                  {showAllAmenities ? 'Show less' : `Show all ${(property.amenities || []).length} amenities`}
                  {showAllAmenities ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              )}
            </div>

            <Separator />

            {/* Reviews */}
            <ReviewSection propertyId={id} averageRating={property.average_rating} reviewCount={property.review_count} />
          </div>

          {/* Booking Widget */}
          <div className="hidden lg:block">
            <BookingWidget property={property} />
          </div>
        </div>

        {/* Mobile Booking Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-between items-center lg:hidden z-40">
          <div>
            <span className="text-lg font-bold">${property.price_per_night}</span>
            <span className="text-gray-600"> night</span>
          </div>
          <Button className="rounded-lg px-6">Check availability</Button>
        </div>
      </div>
    </div>
  )
}