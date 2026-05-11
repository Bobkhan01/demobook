import React, { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Input } from "@/components/ui/input"
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Map, LayoutGrid } from 'lucide-react'
import { motion } from 'framer-motion'
import PropertyCard from '../components/properties/PropertyCard'
import PropertyCardSkeleton from '../components/properties/PropertyCardSkeleton'
import { propertyAPI } from '@/lib/api-client'

export default function SearchResults() {
  const [searchParams] = useSearchParams()
  const locationQuery = searchParams.get('location') || ''
  
  const [sortBy, setSortBy] = useState('newest')
  const [showMap, setShowMap] = useState(false)
  const [priceRange, setPriceRange] = useState([0, 500])
  const [propertyTypes, setPropertyTypes] = useState([])
  const [guests, setGuests] = useState(1)

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['properties', locationQuery],
    queryFn: () => propertyAPI.getAll({ location: locationQuery }).then(res => res.data)
  })

  const filtered = useMemo(() => {
    let result = [...properties]
    
    if (priceRange[0] > 0) {
      result = result.filter(p => p.price_per_night >= priceRange[0])
    }
    if (priceRange[1] < 500) {
      result = result.filter(p => p.price_per_night <= priceRange[1])
    }
    if (propertyTypes.length > 0) {
      result = result.filter(p => propertyTypes.includes(p.property_type))
    }
    if (guests > 0) {
      result = result.filter(p => p.max_guests >= guests)
    }

    switch (sortBy) {
      case 'price_low': result.sort((a, b) => a.price_per_night - b.price_per_night); break
      case 'price_high': result.sort((a, b) => b.price_per_night - a.price_per_night); break
      case 'rating': result.sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0)); break
      default: result.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    }
    return result
  }, [properties, sortBy, priceRange, propertyTypes, guests])

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-white border-b sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Where in Tanzania?" defaultValue={locationQuery} className="pl-10" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Input type="date" className="w-auto" placeholder="Check in" />
            <Input type="date" className="w-auto" placeholder="Check out" />
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="price_low">Price: Low to High</SelectItem>
                <SelectItem value="price_high">Price: High to Low</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
              </SelectContent>
            </Select>
            <Button variant={showMap ? 'default' : 'outline'} size="sm" onClick={() => setShowMap(!showMap)}>
              {showMap ? <LayoutGrid className="w-4 h-4" /> : <Map className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4" />
            <span><strong className="text-gray-900">{filtered.length}</strong> places in Tanzania</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading ? Array(8).fill(0).map((_, i) => <PropertyCardSkeleton key={i} />) :
            filtered.map((p, i) => (
              <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <PropertyCard property={p} />
              </motion.div>
            ))
          }
        </div>

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-20">
            <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-xl font-semibold mb-2">No properties found</p>
            <p className="text-gray-500">Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    </div>
  )
}