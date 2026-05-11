import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from "@/components/ui/button"
import { Home, Search, Heart, Plus, Moon, Sun, LogOut, LayoutDashboard } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '@/lib/AuthContext'
import NotificationDropdown from '@/components/ui/NotificationDropdown'

export default function Navbar() {
  const [darkMode, setDarkMode] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { user, isAuthenticated, logout } = useAuth()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  const isHome = location.pathname === '/'
  const compactHomeHeader = isHome && scrolled

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled || !isHome
          ? 'bg-card/80 backdrop-blur-xl shadow-lg border-b border-border/50'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div
          className={`flex items-center justify-between transition-[height] duration-300 ease-out ${
            compactHomeHeader ? 'h-14' : 'h-16 md:h-20'
          }`}
        >
          <Link to="/" className="flex items-center gap-3">
            <motion.div whileHover={{ rotate: 5, scale: 1.05 }} className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 flex items-center justify-center shadow-lg">
              <Home className="w-5 h-5 text-white" />
            </motion.div>
            <span className={`text-xl font-bold hidden sm:block ${scrolled || !isHome ? 'text-foreground' : 'text-white'}`}>
              DEMOBOOK
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <Link to="/search">
              <Button variant="ghost" size="sm" className={`gap-2 ${!scrolled && isHome ? 'text-white hover:bg-white/10' : ''}`}>
                <Search className="w-4 h-4" /> Explore
              </Button>
            </Link>
            <Link to="/host">
              <Button variant="ghost" size="sm" className={`gap-2 ${!scrolled && isHome ? 'text-white hover:bg-white/10' : ''}`}>
                <Plus className="w-4 h-4" /> Host
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleDarkMode} className={!scrolled && isHome ? 'text-white hover:bg-white/10' : ''}>
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            {isAuthenticated && (
              <>
                <Link to="/favorites" className="hidden sm:block">
                  <Button variant="ghost" size="icon" className={!scrolled && isHome ? 'text-white hover:bg-white/10' : ''}>
                    <Heart className="w-4 h-4" />
                  </Button>
                </Link>
                <NotificationDropdown />
              </>
            )}

            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Link to="/dashboard">
                  <Button variant="ghost" size="icon" className={!scrolled && isHome ? 'text-white hover:bg-white/10' : ''}>
                    <LayoutDashboard className="w-4 h-4" />
                  </Button>
                </Link>
                <Button variant="ghost" size="icon" onClick={logout} className={!scrolled && isHome ? 'text-white hover:bg-white/10' : ''}>
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm" className={!scrolled && isHome ? 'text-white hover:bg-white/10' : ''}>
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="bg-rose-500 hover:bg-rose-600">Sign up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  )
}