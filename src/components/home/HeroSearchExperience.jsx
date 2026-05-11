import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format, startOfDay } from 'date-fns'
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion'
import {
  Search,
  MapPin,
  CalendarDays,
  Users,
  Minus,
  Plus,
  ChevronRight,
  Sparkles,
  Navigation,
  TrendingUp,
  Clock,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const RECENT_KEY = 'demobook_hero_recent_locations'

const NEARBY_LOCATIONS = ['Masaki', 'Oysterbay', 'Kigamboni', 'Dar es Salaam']

const POPULAR_DESTINATIONS = [
  'Zanzibar',
  'Dar es Salaam',
  'Masaki',
  'Oysterbay',
  'Kigamboni',
  'Arusha',
  'Moshi',
  'Stone Town',
]

function loadRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(Boolean) : []
  } catch {
    return []
  }
}

function saveRecent(place) {
  const t = place?.trim()
  if (!t) return
  const prev = loadRecent().filter((x) => x.toLowerCase() !== t.toLowerCase())
  localStorage.setItem(RECENT_KEY, JSON.stringify([t, ...prev].slice(0, 6)))
}

/** Deduped sections + flat list — order matches keyboard navigation. */
function buildLocationSuggestions(query) {
  const q = query.trim().toLowerCase()
  const filt = (arr) => (!q ? [...arr] : arr.filter((x) => x.toLowerCase().includes(q)))
  const seen = new Set()
  const dedupeTake = (items) => {
    const out = []
    for (const x of filt(items)) {
      if (!x || seen.has(x)) continue
      seen.add(x)
      out.push(x)
    }
    return out
  }
  const recentItems = dedupeTake(loadRecent())
  const nearbyItems = dedupeTake(NEARBY_LOCATIONS)
  const popularItems = dedupeTake(POPULAR_DESTINATIONS)
  const flat = [...recentItems, ...nearbyItems, ...popularItems]
  const sections = [
    { key: 'recent', icon: Clock, label: 'Recent searches', items: recentItems },
    { key: 'nearby', icon: Navigation, label: 'Nearby', items: nearbyItems },
    { key: 'popular', icon: TrendingUp, label: 'Popular in Tanzania', items: popularItems },
  ].filter((s) => s.items.length > 0)
  return { flat, sections }
}

function CounterRow({ label, sub, value, min, max = 16, onChange }) {
  const dec = () => onChange(Math.max(min, value - 1))
  const inc = () => onChange(Math.min(max, value + 1))
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-black/[0.06] last:border-0">
      <div>
        <p className="text-sm font-semibold text-gray-900">{label}</p>
        {sub && <p className="text-xs text-gray-500">{sub}</p>}
      </div>
      <div className="flex items-center gap-3">
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white text-gray-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50/80 hover:text-rose-600 disabled:opacity-35',
          )}
          disabled={value <= min}
          onClick={dec}
          aria-label={`Decrease ${label}`}
        >
          <Minus className="h-4 w-4" />
        </motion.button>
        <span className="min-w-[1.25rem] text-center text-sm font-semibold tabular-nums text-gray-900">
          {value}
        </span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white text-gray-700 shadow-sm transition hover:border-rose-200 hover:bg-rose-50/80 hover:text-rose-600 disabled:opacity-35"
          disabled={value >= max}
          onClick={inc}
          aria-label={`Increase ${label}`}
        >
          <Plus className="h-4 w-4" />
        </motion.button>
      </div>
    </div>
  )
}

function LocationPanel({
  sections,
  onPick,
  highlightedIndex,
  setHighlightedIndex,
}) {
  let idx = -1
  return (
    <div className="max-h-[min(420px,55vh)] overflow-y-auto overscroll-contain py-1">
      {sections.map((section) => (
        <div key={section.key}>
          <div className="flex items-center gap-2 px-4 pb-2 pt-3">
            <section.icon className="h-3.5 w-3.5 text-rose-500/90" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
              {section.label}
            </span>
          </div>
          <ul className="pb-2">
            {section.items.map((item) => {
              idx += 1
              const active = idx === highlightedIndex
              return (
                <li key={`${section.key}-${item}`}>
                  <button
                    type="button"
                    className={cn(
                      'group flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium transition-colors',
                      active ? 'bg-rose-50 text-rose-900' : 'text-gray-700 hover:bg-gray-50',
                    )}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => onPick(item)}
                  >
                    <MapPin
                      className={cn(
                        'h-4 w-4 shrink-0 transition-transform',
                        active ? 'scale-110 text-rose-500' : 'text-gray-400',
                      )}
                    />
                    <span className="truncate">{item}</span>
                    <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-gray-300 opacity-0 transition-opacity group-hover:opacity-60" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
      {sections.length === 0 && (
        <p className="px-4 py-8 text-center text-sm text-gray-500">No matches — try another spelling</p>
      )}
    </div>
  )
}

export default function HeroSearchExperience({ className }) {
  const navigate = useNavigate()
  const { scrollY } = useScroll()
  const [stickyVisible, setStickyVisible] = useState(false)
  const [calendarMonths, setCalendarMonths] = useState(1)

  const [location, setLocation] = useState('')
  const [locationOpen, setLocationOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const [dateRange, setDateRange] = useState({ from: undefined, to: undefined })
  const [datesOpen, setDatesOpen] = useState(false)

  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [rooms, setRooms] = useState(1)
  const [guestsOpen, setGuestsOpen] = useState(false)

  const [mobileOpen, setMobileOpen] = useState(false)

  const locationInputRef = useRef(null)
  const containerRef = useRef(null)

  useMotionValueEvent(scrollY, 'change', (y) => {
    setStickyVisible(y > 260)
  })

  const { flat: flatSuggestions, sections: locationSections } = useMemo(
    () => buildLocationSuggestions(location),
    [location],
  )

  useEffect(() => {
    setHighlightedIndex(0)
  }, [location, locationOpen])

  useEffect(() => {
    const onDoc = (e) => {
      if (!containerRef.current?.contains(e.target)) setLocationOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1100px)')
    const apply = () => setCalendarMonths(mq.matches ? 2 : 1)
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])

  const submitSearch = useCallback(() => {
    saveRecent(location)
    const params = new URLSearchParams()
    const loc = location.trim()
    if (loc) params.set('location', loc)
    if (dateRange?.from) params.set('checkIn', format(dateRange.from, 'yyyy-MM-dd'))
    if (dateRange?.to) params.set('checkOut', format(dateRange.to, 'yyyy-MM-dd'))
    const guestTotal = adults + children
    if (guestTotal > 0) params.set('guests', String(guestTotal))
    if (rooms > 0) params.set('rooms', String(rooms))
    navigate(`/search?${params.toString()}`)
    setMobileOpen(false)
    setLocationOpen(false)
    setDatesOpen(false)
    setGuestsOpen(false)
  }, [location, dateRange, adults, children, rooms, navigate])

  const dateSummary =
    dateRange?.from && dateRange?.to
      ? `${format(dateRange.from, 'MMM d')} – ${format(dateRange.to, 'MMM d')}`
      : dateRange?.from
        ? `${format(dateRange.from, 'MMM d')} → …`
        : 'Add dates'

  const guestSummary = `${adults + children} guest${adults + children === 1 ? '' : 's'} · ${rooms} room${rooms === 1 ? '' : 's'}`

  const onLocationKeyDown = (e) => {
    if (!locationOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setLocationOpen(true)
      return
    }
    if (!locationOpen) return
    if (e.key === 'Escape') {
      setLocationOpen(false)
      return
    }
    const max = flatSuggestions.length - 1
    if (max < 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((i) => Math.min(max, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const pick = flatSuggestions[highlightedIndex]
      if (pick) {
        setLocation(pick)
        setLocationOpen(false)
      }
    }
  }

  const SearchButton = ({ compact = false }) => (
    <motion.button
      type="button"
      onClick={submitSearch}
      whileHover={{ scale: compact ? 1.03 : 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(
        'group relative flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full font-semibold text-white shadow-lg transition-shadow duration-300',
        'bg-gradient-to-br from-rose-500 via-rose-500 to-rose-700 hover:shadow-[0_12px_40px_-8px_rgba(225,29,72,0.55)]',
        compact ? 'h-11 px-5 text-sm' : 'h-12 px-7 md:h-14 md:px-9 md:text-[15px]',
      )}
    >
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/0 via-white/25 to-white/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:translate-x-full translate-x-[-100%]" />
      <motion.span
        animate={{ rotate: [0, -8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 4 }}
      >
        <Search className={cn('relative z-10 text-white', compact ? 'h-4 w-4' : 'h-[18px] w-[18px]')} />
      </motion.span>
      <span className="relative z-10 tracking-wide">Search</span>
    </motion.button>
  )

  const DesktopBar = (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      className={cn(
        'group/bar relative mx-auto hidden max-w-5xl overflow-visible md:block',
        className,
      )}
    >
      <div
        ref={containerRef}
        className={cn(
          'relative flex flex-row items-stretch overflow-visible rounded-full border border-white/50 bg-white/[0.72] shadow-[0_8px_42px_rgba(0,0,0,0.12),0_2px_12px_rgba(0,0,0,0.06)] backdrop-blur-2xl transition-[box-shadow,transform,border-color] duration-300',
          'hover:border-white/70 hover:shadow-[0_16px_56px_rgba(0,0,0,0.14)]',
        )}
      >
        {/* Location */}
        <div className="relative min-w-0 flex-[1.35]">
          <div className="flex h-full items-center gap-3 px-6 py-3 md:py-4">
            <motion.span
              animate={locationOpen ? { scale: [1, 1.12, 1] } : {}}
              transition={{ duration: 0.45 }}
            >
              <MapPin className="h-5 w-5 shrink-0 text-rose-500" />
            </motion.span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">Where</p>
              <input
                ref={locationInputRef}
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value)
                  setLocationOpen(true)
                }}
                onFocus={() => setLocationOpen(true)}
                onKeyDown={onLocationKeyDown}
                placeholder="Search destinations in Tanzania…"
                className="mt-0.5 w-full truncate bg-transparent text-[15px] font-medium text-gray-900 outline-none placeholder:text-gray-400"
                autoComplete="off"
              />
            </div>
          </div>
          <AnimatePresence>
            {locationOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-4 right-4 top-[calc(100%+10px)] z-[80] overflow-hidden rounded-2xl border border-black/[0.06] bg-white/95 shadow-[0_24px_80px_rgba(0,0,0,0.14)] backdrop-blur-xl"
              >
                <LocationPanel
                  sections={locationSections}
                  highlightedIndex={highlightedIndex}
                  setHighlightedIndex={setHighlightedIndex}
                  onPick={(item) => {
                    setLocation(item)
                    setLocationOpen(false)
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="hidden w-px shrink-0 bg-gradient-to-b from-transparent via-black/10 to-transparent md:block" />

        {/* Dates */}
        <Popover open={datesOpen} onOpenChange={setDatesOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex min-w-0 flex-1 items-center gap-3 px-6 py-3 text-left transition-colors hover:bg-black/[0.02] md:py-4"
            >
              <CalendarDays className="h-5 w-5 shrink-0 text-rose-500" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">When</p>
                <p className="mt-0.5 truncate text-[15px] font-medium text-gray-900">{dateSummary}</p>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="center"
            sideOffset={14}
            className="z-[90] w-auto border-black/[0.07] p-0 shadow-2xl"
          >
            <div className="p-3">
              <Calendar
                mode="range"
                numberOfMonths={calendarMonths}
                selected={dateRange}
                onSelect={setDateRange}
                disabled={(d) => startOfDay(d) < startOfDay(new Date())}
                className="rounded-xl [--cell-size:2.35rem]"
              />
              <div className="flex justify-end gap-2 border-t border-black/[0.06] px-3 py-3">
                <button
                  type="button"
                  className="rounded-full px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-100"
                  onClick={() => {
                    setDateRange({ from: undefined, to: undefined })
                  }}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className="rounded-full bg-gray-900 px-5 py-2 text-xs font-semibold text-white hover:bg-gray-800"
                  onClick={() => setDatesOpen(false)}
                >
                  Apply
                </button>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        <div className="hidden w-px shrink-0 bg-gradient-to-b from-transparent via-black/10 to-transparent md:block" />

        {/* Guests */}
        <Popover open={guestsOpen} onOpenChange={setGuestsOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="flex min-w-0 flex-[0.95] items-center gap-3 px-6 py-3 text-left transition-colors hover:bg-black/[0.02] md:py-4"
            >
              <Users className="h-5 w-5 shrink-0 text-rose-500" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">Who</p>
                <p className="mt-0.5 truncate text-[15px] font-medium text-gray-900">{guestSummary}</p>
              </div>
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" sideOffset={14} className="z-[90] w-[320px] border-black/[0.07] p-0 shadow-2xl">
            <div className="p-4">
              <CounterRow label="Adults" sub="Ages 13+" value={adults} min={1} max={30} onChange={setAdults} />
              <CounterRow label="Children" sub="Ages 0–12" value={children} min={0} max={12} onChange={setChildren} />
              <CounterRow label="Rooms" sub="Bedrooms needed" value={rooms} min={1} max={10} onChange={setRooms} />
              <button
                type="button"
                className="mt-4 w-full rounded-full bg-gray-900 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
                onClick={() => setGuestsOpen(false)}
              >
                Done
              </button>
            </div>
          </PopoverContent>
        </Popover>

        <div className="flex items-center pr-2 md:pr-3">
          <SearchButton />
        </div>
      </div>
    </motion.div>
  )

  const MobilePill = (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      onClick={() => setMobileOpen(true)}
      className={cn(
        'relative mx-auto flex w-full max-w-lg items-center gap-3 overflow-hidden rounded-full border border-white/45 bg-white/[0.78] px-4 py-3.5 shadow-[0_12px_48px_rgba(0,0,0,0.18)] backdrop-blur-2xl transition hover:border-white/60 hover:shadow-[0_16px_56px_rgba(0,0,0,0.22)] md:hidden',
        className,
      )}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-md">
        <Search className="h-[18px] w-[18px]" />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-sm font-semibold text-gray-900">
          {location.trim() || 'Where to in Tanzania?'}
        </p>
        <p className="truncate text-xs text-gray-500">{dateSummary} · {guestSummary}</p>
      </div>
      <Sparkles className="h-4 w-4 shrink-0 text-rose-400/90" />
    </motion.button>
  )

  const StickyBar = (
    <AnimatePresence>
      {stickyVisible && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed left-0 right-0 z-40 px-3 pt-2 md:px-6 pointer-events-none"
          style={{ top: '3.5rem' }}
        >
          <div className="pointer-events-auto mx-auto flex max-w-4xl items-center gap-2 rounded-full border border-black/[0.07] bg-white/85 py-1.5 pl-4 pr-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.12)] backdrop-blur-2xl md:gap-3 md:pl-5">
            <MapPin className="hidden h-4 w-4 shrink-0 text-rose-500 sm:block" />
            <button
              type="button"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' })
                setTimeout(() => locationInputRef.current?.focus(), 400)
              }}
              className="min-w-0 flex-1 truncate text-left text-sm font-medium text-gray-800"
            >
              <span className="text-gray-500">Where · </span>
              {location.trim() || 'Anywhere'}
              <span className="text-gray-400"> · </span>
              <span className="font-normal text-gray-600">{dateSummary}</span>
            </button>
            <SearchButton compact />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  return (
    <>
      {DesktopBar}
      {MobilePill}
      {StickyBar}

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent
          className={cn(
            'fixed inset-0 left-0 top-0 z-[100] flex h-[100dvh] max-h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-[#fafafa] p-0 shadow-none duration-300',
          )}
        >
          <DialogHeader className="border-b border-black/[0.06] bg-white px-4 py-4 text-left">
            <DialogTitle className="font-playfair text-xl font-semibold tracking-tight">
              Plan your stay
            </DialogTitle>
          </DialogHeader>

          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="border-b border-black/[0.06] bg-white px-4 py-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Destination</p>
              <div className="relative mt-2 flex items-center gap-2 rounded-2xl border border-black/[0.08] bg-gray-50 px-3 py-2 focus-within:border-rose-300 focus-within:bg-white focus-within:ring-2 focus-within:ring-rose-500/20">
                <MapPin className="h-5 w-5 text-rose-500" />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onFocus={() => setLocationOpen(true)}
                  placeholder="City, area, or landmark"
                  className="flex-1 bg-transparent py-2 text-[15px] font-medium outline-none"
                />
              </div>
              {locationOpen && (
                <div className="mt-3 max-h-[38vh] overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-lg">
                  <LocationPanel
                    sections={locationSections}
                    highlightedIndex={highlightedIndex}
                    setHighlightedIndex={setHighlightedIndex}
                    onPick={(item) => {
                      setLocation(item)
                      setLocationOpen(false)
                    }}
                  />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Dates</p>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-black/[0.06] bg-white p-3 shadow-sm">
                <Calendar
                  mode="range"
                  numberOfMonths={1}
                  selected={dateRange}
                  onSelect={setDateRange}
                  disabled={(d) => startOfDay(d) < startOfDay(new Date())}
                  className="mx-auto [--cell-size:2.5rem]"
                />
              </div>

              <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Guests</p>
              <div className="mt-3 rounded-2xl border border-black/[0.06] bg-white px-4 shadow-sm">
                <CounterRow label="Adults" sub="Ages 13+" value={adults} min={1} max={30} onChange={setAdults} />
                <CounterRow label="Children" sub="Ages 0–12" value={children} min={0} max={12} onChange={setChildren} />
                <CounterRow label="Rooms" sub="Bedrooms needed" value={rooms} min={1} max={10} onChange={setRooms} />
              </div>
            </div>

            <div className="border-t border-black/[0.06] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <motion.button
                type="button"
                whileTap={{ scale: 0.99 }}
                onClick={submitSearch}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-rose-500 to-rose-700 py-4 text-base font-semibold text-white shadow-lg shadow-rose-500/25"
              >
                <Search className="h-5 w-5" />
                Search stays
              </motion.button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
