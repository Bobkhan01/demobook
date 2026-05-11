import React, { useState } from 'react';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, X, Grid3x3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=800&h=600&fit=crop',
];

export default function ImageGallery({ images }) {
  const [showAll, setShowAll] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const imgs = images?.length > 0 ? images : FALLBACK_IMAGES;

  return (
    <>
      <div className="relative grid grid-cols-1 md:grid-cols-4 gap-2 rounded-2xl overflow-hidden cursor-pointer" onClick={() => setShowAll(true)}>
        <div className="md:col-span-2 md:row-span-2 relative aspect-[4/3] md:aspect-auto">
          <img src={imgs[0]} alt="Main" className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
        </div>
        {imgs.slice(1, 5).map((img, i) => (
          <div key={i} className="hidden md:block relative aspect-[4/3]">
            <img src={img} alt={`Photo ${i + 2}`} className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="absolute bottom-4 right-4 bg-card/90 backdrop-blur-sm gap-2 z-10"
          onClick={(e) => { e.stopPropagation(); setShowAll(true); }}
        >
          <Grid3x3 className="w-4 h-4" /> Show all photos
        </Button>
      </div>

      <Dialog open={showAll} onOpenChange={setShowAll}>
        <DialogContent className="max-w-5xl w-full h-[90vh] p-0 overflow-hidden">
          <div className="relative w-full h-full bg-black flex items-center justify-center">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 z-50 text-white hover:bg-white/20"
              onClick={() => setShowAll(false)}
            >
              <X className="w-5 h-5" />
            </Button>

            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white text-sm z-50">
              {currentIdx + 1} / {imgs.length}
            </div>

            <AnimatePresence mode="wait">
              <motion.img
                key={currentIdx}
                src={imgs[currentIdx]}
                alt={`Photo ${currentIdx + 1}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-full max-h-full object-contain"
              />
            </AnimatePresence>

            <Button
              variant="ghost"
              size="icon"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-10 w-10"
              onClick={() => setCurrentIdx((prev) => (prev - 1 + imgs.length) % imgs.length)}
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/20 h-10 w-10"
              onClick={() => setCurrentIdx((prev) => (prev + 1) % imgs.length)}
            >
              <ChevronRight className="w-6 h-6" />
            </Button>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-full px-4">
              {imgs.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIdx(i)}
                  className={`w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    i === currentIdx ? 'border-white' : 'border-transparent opacity-50 hover:opacity-80'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}