import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  Star,
  MapPin,
  Award,
  Users,
  ShieldCheck,
  Lock,
  BadgePercent,
  Headphones,
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { propertyAPI } from '@/lib/api-client'
import PropertyCard from '../components/properties/PropertyCard'
import PropertyCardSkeleton from '../components/properties/PropertyCardSkeleton'
import HeroSearchExperience from '@/components/home/HeroSearchExperience'

const HERO_IMAGES = [
  'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=1920&h=1080&fit=crop',
  'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1920&h=1080&fit=crop',
  'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=1920&h=1080&fit=crop',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1920&h=1080&fit=crop',
]

const DESTINATIONS = [
  { name: 'Zanzibar', img: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&h=800&fit=crop', properties: 120 },
  { name: 'Dar es Salaam', img: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=600&h=800&fit=crop', properties: 200 },
  { name: 'Arusha', img: 'https://images.unsplash.com/photo-1609198093766-b1c3c4c04b96?w=600&h=800&fit=crop', properties: 85 },
  { name: 'Moshi', img: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600&h=800&fit=crop', properties: 45 },
]

const STATS = [
  { value: '10,000+', label: 'Happy Guests', icon: Users },
  { value: '500+', label: 'Verified Properties', icon: Award },
  { value: '25+', label: 'Tanzania Regions', icon: MapPin },
  { value: '4.9', label: 'Average Rating', icon: Star },
]

const TRUST_POINTS = [
  { icon: ShieldCheck, label: 'Verified hosts' },
  { icon: Lock, label: 'Secure booking' },
  { icon: BadgePercent, label: 'Best price guarantee' },
  { icon: Headphones, label: '24/7 support' },
]

function CountUp({ target }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) setStarted(true)
    }, { threshold: 0.5 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [started])

  useEffect(() => {
    if (!started) return
    const num = parseInt(target.replace(/\D/g, ''))
    const step = Math.ceil(num / 50)
    let current = 0
    const timer = setInterval(() => {
      current = Math.min(current + step, num)
      setCount(current)
      if (current >= num) clearInterval(timer)
    }, 30)
    return () => clearInterval(timer)
  }, [started, target])

  const suffix = target.replace(/[\d,]+/, '')
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>
}

export default function Home() {
  const [heroIndex, setHeroIndex] = useState(0)
  const { scrollY } = useScroll()
  const heroY = useTransform(scrollY, [0, 600], [0, 200])
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0.3])

  const { data: featuredProperties = [], isLoading } = useQuery({
    queryKey: ['featured-properties'],
    queryFn: () => propertyAPI.getAll({ featured: true }).then(res => res.data),
  })

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="font-sans antialiased">
      {/* Hero Section */}
      <section className="relative flex min-h-[100svh] items-center justify-center overflow-visible">
        <motion.div style={{ y: heroY }} className="absolute inset-0 scale-105">
          <AnimatePresence mode="sync">
            {HERO_IMAGES.map((img, i) => (
              i === heroIndex && (
                <motion.div
                  key={img}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 overflow-hidden"
                >
                  <motion.div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${img})` }}
                    initial={{ scale: 1.1 }}
                    animate={{ scale: [1.1, 1.04, 1.1] }}
                    transition={{ duration: 16, ease: 'easeInOut', repeat: Infinity }}
                  />
                </motion.div>
              )
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Cinematic overlays */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-black/80" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_50%_-15%,rgba(255,255,255,0.14),transparent_55%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_75%,rgba(244,63,94,0.18),transparent_45%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_60%,rgba(59,130,246,0.08),transparent_40%)]" />

        {/* Ambient floating accents */}
        <motion.div
          aria-hidden
          animate={{ y: [0, -14, 0], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-rose-500/20 blur-[100px]"
        />
        <motion.div
          aria-hidden
          animate={{ y: [0, 18, 0], opacity: [0.25, 0.45, 0.25] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="pointer-events-none absolute -right-16 bottom-1/3 h-64 w-64 rounded-full bg-amber-200/15 blur-[90px]"
        />

        <motion.div
          style={{ opacity: heroOpacity }}
          className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-28 pt-24 text-center md:pb-32 md:pt-28"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.08] px-5 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl"
          >
            <MapPin className="h-4 w-4 shrink-0 text-rose-300" />
            <span className="text-sm font-medium tracking-wide text-white/95">
              Discover Tanzania&apos;s finest stays
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 36 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mb-6 max-w-5xl font-playfair text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-[1.08] tracking-tight text-white md:leading-[1.06]"
          >
            <span className="block text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.35)]">
              Find your next
            </span>
            <span className="relative mt-1 inline-block">
              <span className="relative z-10 bg-gradient-to-r from-white via-rose-100 to-rose-400 bg-clip-text italic text-transparent drop-shadow-[0_0_32px_rgba(251,113,133,0.5)]">
                Perfect Stay
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[120%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-rose-500/35 via-fuchsia-400/25 to-transparent opacity-70 blur-3xl"
              />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.22, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-white/75 md:text-xl md:leading-relaxed"
          >
            From Zanzibar&apos;s turquoise shores to Serengeti&apos;s golden plains — curated stays with clarity, calm, and confidence.
          </motion.p>

          <HeroSearchExperience className="mb-10" />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.55 }}
            className="mx-auto mb-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-2 text-white/85"
          >
            {TRUST_POINTS.map(({ icon: Icon, label }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 + i * 0.06 }}
                whileHover={{ scale: 1.03, y: -2 }}
                className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] backdrop-blur-md md:text-[11px]"
              >
                <Icon className="h-3.5 w-3.5 text-rose-300/95" strokeWidth={2} />
                {label}
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75 }}
            className="flex flex-wrap justify-center gap-3"
          >
            {['Zanzibar', 'Dar es Salaam', 'Arusha', 'Moshi'].map((dest, i) => (
              <motion.div
                key={dest}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.82 + i * 0.06 }}
              >
                <Link
                  to={`/search?location=${encodeURIComponent(dest)}`}
                  className="inline-block rounded-full border border-white/25 bg-white/[0.07] px-4 py-2 text-sm font-medium text-white/85 shadow-sm backdrop-blur-md transition hover:border-white/40 hover:bg-white/[0.14] hover:text-white"
                >
                  {dest}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2"
        >
          <div className="flex h-10 w-6 justify-center rounded-full border-2 border-white/35 pt-2">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.8 }}
              className="h-1.5 w-1.5 rounded-full bg-white/90"
            />
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map(({ value, label, icon: Icon }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-rose-50 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-rose-500" />
                </div>
                <p className="text-3xl font-bold text-gray-900 mb-1"><CountUp target={value} /></p>
                <p className="text-sm text-gray-500">{label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Explore Tanzania</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Find unique stays in Tanzania's most beautiful destinations</p>
          </motion.div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {DESTINATIONS.map((dest, i) => (
              <motion.div key={dest.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} whileHover={{ y: -5 }}>
                <Link to={`/search?location=${dest.name}`} className="group block rounded-2xl overflow-hidden shadow-lg relative aspect-[3/4]">
                  <img src={dest.img} alt={dest.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-white font-bold text-lg">{dest.name}</h3>
                    <p className="text-white/70 text-sm">{dest.properties} properties</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-4xl md:text-5xl font-bold">Featured Properties</h2>
              <p className="text-gray-600 mt-2">Hand-picked homes for your next adventure</p>
            </motion.div>
            <Link to="/search">
              <Button variant="outline" className="rounded-full gap-2">
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoading ? Array(4).fill(0).map((_, i) => <PropertyCardSkeleton key={i} />) :
              featuredProperties.slice(0, 4).map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                  <PropertyCard property={p} />
                </motion.div>
              ))
            }
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-rose-500 to-rose-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Become a Host</h2>
            <p className="text-white/80 mb-8 max-w-2xl mx-auto">
              Share your space with travelers from across the globe and earn extra income. Tanzania's tourism is booming — get started today.
            </p>
            <Link to="/host">
              <Button size="lg" className="rounded-full px-10 bg-white text-rose-500 hover:bg-gray-100 font-semibold">
                Start Hosting
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}