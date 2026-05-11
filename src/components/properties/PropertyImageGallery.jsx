import React, { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'

export default function PropertyImageGallery({ images }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [showModal, setShowModal] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState(0)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    if (!showModal) {
      setIsZoomed(false)
      setScale(1)
      setRotation(0)
      x.set(0)
      y.set(0)
    }
  }, [showModal, x, y])

  if (!images || images.length === 0) {
    return (
      <div className="aspect-video rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-300 dark:bg-gray-700 flex items-center justify-center">
            <span className="text-2xl">🏠</span>
          </div>
          <p className="text-gray-500 dark:text-gray-400">No images available</p>
        </div>
      </div>
    )
  }

  const nextImage = () => {
    setSelectedIndex((prev) => (prev + 1) % images.length)
    setIsZoomed(false)
    setScale(1)
    setRotation(0)
    x.set(0)
    y.set(0)
  }

  const prevImage = () => {
    setSelectedIndex((prev) => (prev - 1 + images.length) % images.length)
    setIsZoomed(false)
    setScale(1)
    setRotation(0)
    x.set(0)
    y.set(0)
  }

  const handleKeyPress = (e) => {
    if (!showModal) return
    if (e.key === 'ArrowLeft') prevImage()
    if (e.key === 'ArrowRight') nextImage()
    if (e.key === 'Escape') setShowModal(false)
  }

  useEffect(() => {
    if (showModal) {
      document.addEventListener('keydown', handleKeyPress)
      return () => document.removeEventListener('keydown', handleKeyPress)
    }
  }, [showModal])

  return (
    <>
      {/* Main Gallery */}
      <div className="relative group">
        <motion.div
          className="relative aspect-video rounded-2xl overflow-hidden cursor-pointer shadow-2xl"
          onClick={() => setShowModal(true)}
          whileHover={{ scale: 1.02 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={selectedIndex}
              src={images[selectedIndex]}
              alt=""
              className="w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </AnimatePresence>

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Navigation Buttons */}
          {images.length > 1 && (
            <>
              <motion.button
                onClick={(e) => { e.stopPropagation(); prevImage() }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronLeft className="w-6 h-6 text-gray-700" />
              </motion.button>
              <motion.button
                onClick={(e) => { e.stopPropagation(); nextImage() }}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 backdrop-blur-sm shadow-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <ChevronRight className="w-6 h-6 text-gray-700" />
              </motion.button>
            </>
          )}

          {/* Image Counter */}
          <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full text-white text-sm font-medium">
            {selectedIndex + 1} / {images.length}
          </div>

          {/* Click to View All */}
          <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full text-white text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            Click to view all
          </div>
        </motion.div>

        {/* Thumbnail Strip */}
        {images.length > 1 && (
          <div className="grid grid-cols-6 gap-3 mt-4">
            {images.slice(0, 6).map((img, i) => (
              <motion.button
                key={i}
                onClick={() => setSelectedIndex(i)}
                className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-300 ${
                  i === selectedIndex
                    ? 'border-rose-500 shadow-lg shadow-rose-500/25'
                    : 'border-transparent hover:border-gray-300'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </motion.button>
            ))}
            {images.length > 6 && (
              <motion.button
                onClick={() => setShowModal(true)}
                className="aspect-square rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center border-2 border-transparent hover:border-gray-300 transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  +{images.length - 6}
                </span>
              </motion.button>
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <div className="absolute inset-0 flex items-center justify-center p-4">
              {/* Close Button */}
              <motion.button
                onClick={() => setShowModal(false)}
                className="absolute top-6 right-6 z-10 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <X className="w-6 h-6" />
              </motion.button>

              {/* Navigation Buttons */}
              {images.length > 1 && (
                <>
                  <motion.button
                    onClick={(e) => { e.stopPropagation(); prevImage() }}
                    className="absolute left-6 top-1/2 -translate-y-1/2 z-10 w-14 h-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ChevronLeft className="w-7 h-7" />
                  </motion.button>
                  <motion.button
                    onClick={(e) => { e.stopPropagation(); nextImage() }}
                    className="absolute right-6 top-1/2 -translate-y-1/2 z-10 w-14 h-14 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ChevronRight className="w-7 h-7" />
                  </motion.button>
                </>
              )}

              {/* Zoom Controls */}
              <div className="absolute top-6 left-6 z-10 flex gap-2">
                <motion.button
                  onClick={(e) => { e.stopPropagation(); setScale(prev => Math.max(0.5, prev - 0.25)) }}
                  className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ZoomOut className="w-5 h-5" />
                </motion.button>
                <motion.button
                  onClick={(e) => { e.stopPropagation(); setScale(prev => Math.min(3, prev + 0.25)) }}
                  className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ZoomIn className="w-5 h-5" />
                </motion.button>
                <motion.button
                  onClick={(e) => { e.stopPropagation(); setRotation(prev => prev + 90) }}
                  className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <RotateCcw className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Image Counter */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-white text-sm font-medium">
                {selectedIndex + 1} of {images.length}
              </div>

              {/* Main Image */}
              <motion.div
                className="relative max-w-full max-h-full"
                style={{ x, y }}
                drag={isZoomed}
                dragConstraints={{ left: -500, right: 500, top: -500, bottom: 500 }}
              >
                <motion.img
                  src={images[selectedIndex]}
                  alt=""
                  className="max-w-full max-h-[90vh] object-contain cursor-grab active:cursor-grabbing"
                  style={{
                    scale,
                    rotate: rotation,
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onDoubleClick={() => setIsZoomed(!isZoomed)}
                  drag={isZoomed}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.div>

              {/* Thumbnail Strip */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-white/10 backdrop-blur-sm rounded-full p-2">
                {images.map((img, i) => (
                  <motion.button
                    key={i}
                    onClick={(e) => { e.stopPropagation(); setSelectedIndex(i) }}
                    className={`w-12 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      i === selectedIndex ? 'border-white' : 'border-transparent'
                    }`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}