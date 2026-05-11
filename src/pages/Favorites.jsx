import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { favoriteAPI, propertyAPI } from '@/lib/api-client';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import PropertyCard from '../components/properties/PropertyCard';
import PropertyCardSkeleton from '../components/properties/PropertyCardSkeleton';

export default function Favorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: favoriteIds = [] } = useQuery({
    queryKey: ['my-favorites'],
    queryFn: () => favoriteAPI.getMy().then(res => res.data),
    enabled: !!user,
  });

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['favorite-properties', favoriteIds],
    queryFn: async () => {
      if (!favoriteIds || favoriteIds.length === 0) return [];
      const promises = favoriteIds.map(f => propertyAPI.get(f.property_id).then(r => r.data));
      return Promise.all(promises.filter(Boolean));
    },
    enabled: favoriteIds && favoriteIds.length > 0,
  });

  const toggleFavorite = async (propId) => {
    await favoriteAPI.remove(propId);
    queryClient.invalidateQueries({ queryKey: ['my-favorites'] });
  };

  return (
    <div className="pt-24 pb-12 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold mb-8">
          Wishlists
        </motion.h1>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array(4).fill(0).map((_, i) => <PropertyCardSkeleton key={i} />)}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {properties.map(p => (
              <PropertyCard key={p.id} property={p} isFavorited={true} onToggleFavorite={toggleFavorite} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No favorites yet</h3>
            <p className="text-muted-foreground">Start exploring and save places you love!</p>
          </div>
        )}
      </div>
    </div>
  );
}