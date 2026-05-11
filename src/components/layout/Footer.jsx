import React from 'react'
import { Link } from 'react-router-dom'
import { Home, Facebook, Twitter, Instagram } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center">
                <Home className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl">DEMOBOOK</span>
            </Link>
            <p className="text-gray-400 text-sm">
              Find unique stays in Tanzania's most beautiful destinations. From beach villas to mountain retreats.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Explore</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/search?location=Zanzibar" className="text-gray-400 hover:text-white">Zanzibar</Link></li>
              <li><Link to="/search?location=Dar+es+Salaam" className="text-gray-400 hover:text-white">Dar es Salaam</Link></li>
              <li><Link to="/search?location=Arusha" className="text-gray-400 hover:text-white">Arusha</Link></li>
              <li><Link to="/search?location=Moshi" className="text-gray-400 hover:text-white">Moshi</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Host</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/host" className="text-gray-400 hover:text-white">Become a host</Link></li>
              <li><Link to="/host/dashboard" className="text-gray-400 hover:text-white">Host dashboard</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Host resources</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-gray-400 hover:text-white">Help center</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Contact us</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Privacy policy</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm">© 2025 DEMOBOOK. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="text-gray-400 hover:text-white"><Facebook className="w-5 h-5" /></a>
            <a href="#" className="text-gray-400 hover:text-white"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="text-gray-400 hover:text-white"><Instagram className="w-5 h-5" /></a>
          </div>
        </div>
      </div>
    </footer>
  )
}