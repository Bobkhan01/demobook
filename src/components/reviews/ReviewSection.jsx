import React from 'react'
import { Star } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { reviewAPI } from '@/lib/api-client'
import { motion } from 'framer-motion'

export default function ReviewSection({ propertyId, averageRating, reviewCount }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', propertyId],
    queryFn: () => reviewAPI.getByProperty(propertyId).then(res => res.data),
    enabled: !!propertyId
  })

  return (
    <div>
      <div className="flex items-center gap-2 mb-6">
        <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
        <h3 className="text-2xl font-bold">{averageRating?.toFixed(1) || '5.0'}</h3>
        <span className="text-gray-600">· {reviewCount} reviews</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.length === 0 && (
          <p className="text-gray-500">No reviews yet. Be the first to leave a review!</p>
        )}
        {reviews.slice(0, 4).map((review) => (
          <motion.div key={review.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                <span className="font-medium text-sm">{review.reviewer?.charAt(0) || 'A'}</span>
              </div>
              <div>
                <p className="font-medium">{review.reviewer || 'Anonymous'}</p>
                <div className="flex gap-1">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`} />
                  ))}
                </div>
              </div>
            </div>
            <p className="text-gray-700">{review.comment}</p>
          </motion.div>
        ))}
      </div>
    </div>
  )
}