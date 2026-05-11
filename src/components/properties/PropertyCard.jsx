import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { favoriteAPI } from '@/lib/api-client'

export default function PropertyCard({ property, isFavorited: initialFav, onToggleFavorite }) {
  const [imgIndex, setImgIndex] = useState(0)
  const [isFavorited, setIsFavorited] = useState(initialFav || false)
  const fallbackImage = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&h=400&fit=crop'
  const images = property.images?.length > 0 ? property.images : [fallbackImage]

  const nextImg = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setImgIndex((prev) => (prev + 1) % images.length)
  }

  const prevImg = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setImgIndex((prev) => (prev - 1 + images.length) % images.length)
  }

  const handleFavorite = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    try {
      if (isFavorited) {
        await favoriteAPI.remove(property.id)
      } else {
        await favoriteAPI.add(property.id)
      }
      setIsFavorited(!isFavorited)
      onToggleFavorite?.(property.id)
    } catch (error) {}
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className="group"
    >
      <Link to={`/property/${property.id}`} className="block">
        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted shadow-md group-hover:shadow-2xl transition-shadow duration-500">
          <img
            src={images[imgIndex]}
            alt={property.title}
            onError={(e) => { e.currentTarget.src = fallbackImage }}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            onClick={handleFavorite}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-all z-10 shadow-md"
          >
            <Heart className={`w-4 h-4 transition-colors ${isFavorited ? 'fill-rose-500 text-rose-500' : 'text-foreground'}`} />
          </motion.button>

          {property.is_featured && (
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="absolute top-3 left-3 px-3 py-1 bg-white/95 backdrop-blur-sm rounded-full text-xs font-semibold shadow-md">
              Guest favorite
            </motion.div>
          )}

          {images.length > 1 && (
            <>
              <button onClick={prevImg} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white shadow-md">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={nextImg} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-white shadow-md">
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {images.slice(0, 5).map((_, i) => (
                  <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === imgIndex ? 'bg-white w-3' : 'bg-white/50'}`} />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mt-4 space-y-1">
          <div className="flex justify-between items-start">
            <h3 className="font-semibold text-sm truncate pr-2">{property.city}, {property.country}</h3>
            {property.average_rating > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm font-medium">{property.average_rating?.toFixed(1)}</span>
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground truncate">{property.title}</p>
          <p className="text-sm text-muted-foreground">{property.property_type}</p>
          <p className="text-sm mt-1">
            <span className="font-semibold">${property.price_per_night}</span>
            <span className="text-muted-foreground"> night</span>
          </p>
        </div>
      </Link>
    </motion.div>
  )
}