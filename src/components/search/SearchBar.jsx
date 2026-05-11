import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Search, MapPin, Calendar, Users, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TZ_DESTINATIONS = [
  'Zanzibar', 'Dar es Salaam', 'Serengeti', 'Kilimanjaro', 'Ngorongoro',
  'Arusha', 'Stone Town', 'Mwanza', 'Pemba Island', 'Mafia Island',
  'Lake Manyara', 'Tarangire', 'Bagamoyo', 'Mikumi', 'Ruaha',
  'Selous', 'Tanga', 'Dodoma', 'Moshi', 'Lushoto',
];

export default function SearchBar({ variant = 'hero', className = '' }) {
  const [location, setLocation] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const navigate = useNavigate();
  const suggestRef = useRef(null);

  const suggestions = location.length > 0
    ? TZ_DESTINATIONS.filter(d => d.toLowerCase().includes(location.toLowerCase()))
    : TZ_DESTINATIONS.slice(0, 6);

  useEffect(() => {
    const handler = (e) => {
      if (suggestRef.current && !suggestRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', guests);
    navigate(`/search?${params.toString()}`);
  };

  if (variant === 'compact') {
    return (
      <form onSubmit={handleSearch} className={`flex items-center gap-2 bg-card border border-border rounded-full px-4 py-2 shadow-sm hover:shadow-md transition-shadow ${className}`}>
        <Search className="w-4 h-4 text-muted-foreground shrink-0" />
        <input
          type="text"
          placeholder="Search Tanzania destinations..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="bg-transparent text-sm outline-none flex-1 min-w-0"
        />
        <Button type="submit" size="sm" className="rounded-full h-8 px-4">Search</Button>
      </form>
    );
  }

  return (
    <motion.form
      onSubmit={handleSearch}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className={`bg-white/85 backdrop-blur-2xl rounded-2xl shadow-[0_8px_60px_rgba(0,0,0,0.3)] max-w-4xl w-full mx-auto overflow-visible border border-white/40 ${className}`}
    >
      <div className="flex flex-col md:flex-row md:items-stretch">
        {/* Location with dropdown */}
        <div className="flex-1 relative" ref={suggestRef}>
          <div className="flex items-center gap-3 px-6 py-4 md:border-r border-black/10 h-full">
            <MapPin className="w-5 h-5 text-primary shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Location</p>
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  placeholder="Search destinations..."
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  className="bg-transparent text-sm font-medium outline-none w-full text-gray-800 placeholder-gray-400 mt-0.5"
                />
                {location && (
                  <button type="button" onClick={() => setLocation('')}>
                    <X className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-50"
              >
                <p className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-gray-400">Tanzania Destinations</p>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { setLocation(s); setShowSuggestions(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left"
                  >
                    <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="text-sm font-medium text-gray-700">{s}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Check-in */}
        <div className="flex items-center gap-3 px-6 py-4 md:border-r border-black/10 flex-1">
          <Calendar className="w-5 h-5 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Check In</p>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none w-full text-gray-800 mt-0.5"
            />
          </div>
        </div>

        {/* Check-out */}
        <div className="flex items-center gap-3 px-6 py-4 md:border-r border-black/10 flex-1">
          <Calendar className="w-5 h-5 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Check Out</p>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none w-full text-gray-800 mt-0.5"
            />
          </div>
        </div>

        {/* Guests */}
        <div className="flex items-center gap-3 px-6 py-4 flex-1">
          <Users className="w-5 h-5 text-primary shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-gray-500">Guests</p>
            <input
              type="number"
              min="1"
              placeholder="Add guests..."
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="bg-transparent text-sm font-medium outline-none w-full text-gray-800 placeholder-gray-400 mt-0.5"
            />
          </div>
        </div>

        {/* Search Btn */}
        <div className="flex items-center p-3">
          <Button
            type="submit"
            className="bg-gray-900 hover:bg-primary transition-all duration-300 text-white rounded-xl h-full px-8 gap-2 font-bold text-sm tracking-wide w-full md:w-auto shadow-lg"
          >
            <Search className="w-4 h-4" />
            SEARCH
          </Button>
        </div>
      </div>
    </motion.form>
  );
}