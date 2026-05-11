import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function PropertyImageGallery({ images }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showModal, setShowModal] = useState(false)

  if (!images || images.length === 0) {
    return (
      <div className="aspect-video rounded-2xl bg-gray-200 flex items-center justify-center">
        <p className="text-gray-500">No images available</p>
      </div>
    )
  }

  return (
    <>
      <div className="relative aspect-video rounded-2xl overflow-hidden cursor-pointer" onClick={() => setShowModal(true)}>
        <img src={images[selectedIndex]} alt="" className="w-full h-full object-cover" />
        
        {images.length > 1 && (
          <>
            <button onClick={(e) => { e.stopPropagation(); setSelectedIndex((prev) => (prev - 1 + images.length) % images.length) }} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 flex items-center justify-center">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); setSelectedIndex((prev) => (prev + 1) % images.length) }} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 flex items-center justify-center">
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.slice(0, 8).map((_, i) => (
              <button key={i} onClick={(e) => { e.stopPropagation(); setSelectedIndex(i) }} className={`w-2 h-2 rounded-full transition-all ${i === selectedIndex ? 'bg-white w-6' : 'bg-white/50'}`} />
            ))}
          </div>
        )}

        <div className="absolute bottom-4 right-4 bg-white/80 px-3 py-1 rounded-full text-sm">
          {selectedIndex + 1} / {images.length}
        </div>
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="grid grid-cols-6 gap-2 mt-4">
          {images.slice(0, 6).map((img, i) => (
            <button key={i} onClick={() => setSelectedIndex(i)} className={`aspect-square rounded-lg overflow-hidden border-2 ${i === selectedIndex ? 'border-rose-500' : 'border-transparent'}`}>
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <X className="w-5 h-5 text-white" />
            </button>
            <img src={images[selectedIndex]} alt="" className="max-w-full max-h-[90vh] object-contain" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}