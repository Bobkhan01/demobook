import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/lib/AuthContext'
import { propertyAPI } from '@/lib/api-client'
import { toast } from 'sonner'
import { Home, Users, DollarSign, Image, CheckCircle } from 'lucide-react'

const steps = [
  { id: 1, title: 'Basic Info', icon: Home },
  { id: 2, title: 'Details', icon: Users },
  { id: 3, title: 'Pricing', icon: DollarSign },
  { id: 4, title: 'Photos', icon: Image },
]

const AMENITIES = ['WiFi', 'Kitchen', 'Washer', 'Dryer', 'Air conditioning', 'Pool', 'Free parking', 'Gym', 'TV', 'Workspace']

export default function HostOnboarding() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    property_type: '',
    city: '',
    region: '',
    price_per_night: '',
    max_guests: '',
    bedrooms: '',
    bathrooms: '',
    amenities: [],
    images: []
  })
  const { user } = useAuth()
  const navigate = useNavigate()

  const updateForm = (key, value) => setFormData(prev => ({ ...prev, [key]: value }))

  const toggleAmenity = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleSubmit = async () => {
    try {
      await propertyAPI.create({
        ...formData,
        price_per_night: parseFloat(formData.price_per_night),
        max_guests: parseInt(formData.max_guests),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms)
      })
      toast.success('Property listed successfully!')
      navigate('/host/dashboard')
    } catch (error) {
      toast.error('Failed to create listing')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Become a Host</h1>
          <p className="text-gray-600">Create your listing in just a few steps</p>
        </div>

        {/* Progress */}
        <div className="flex justify-between mb-8">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                currentStep >= step.id ? 'bg-rose-500 text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className="ml-2 text-sm font-medium hidden sm:block">{step.title}</span>
              {i < steps.length - 1 && <div className="w-12 sm:w-24 h-0.5 bg-gray-200 mx-4" />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <AnimatePresence mode="wait">
            {currentStep === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-semibold mb-4">Property Details</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Property Title</Label>
                    <Input placeholder="Beautiful apartment in Masaki" value={formData.title} onChange={(e) => updateForm('title', e.target.value)} />
                  </div>
                  <div>
                    <Label>Property Type</Label>
                    <Select value={formData.property_type} onValueChange={(v) => updateForm('property_type', v)}>
                      <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="apartment">Apartment</SelectItem>
                        <SelectItem value="house">House</SelectItem>
                        <SelectItem value="villa">Villa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>City</Label>
                      <Input placeholder="Dar es Salaam" value={formData.city} onChange={(e) => updateForm('city', e.target.value)} />
                    </div>
                    <div>
                      <Label>Region</Label>
                      <Input placeholder="Kinondoni" value={formData.region} onChange={(e) => updateForm('region', e.target.value)} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-semibold mb-4">Property Details</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Description</Label>
                    <Textarea placeholder="Describe your place..." value={formData.description} onChange={(e) => updateForm('description', e.target.value)} rows={4} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Max Guests</Label>
                      <Input type="number" value={formData.max_guests} onChange={(e) => updateForm('max_guests', e.target.value)} />
                    </div>
                    <div>
                      <Label>Bedrooms</Label>
                      <Input type="number" value={formData.bedrooms} onChange={(e) => updateForm('bedrooms', e.target.value)} />
                    </div>
                    <div>
                      <Label>Bathrooms</Label>
                      <Input type="number" value={formData.bathrooms} onChange={(e) => updateForm('bathrooms', e.target.value)} />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-semibold mb-4">Pricing</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Price per night (USD)</Label>
                    <Input type="number" placeholder="150" value={formData.price_per_night} onChange={(e) => updateForm('price_per_night', e.target.value)} />
                  </div>
                  <div>
                    <Label>Amenities</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {AMENITIES.map(a => (
                        <Badge key={a} variant={formData.amenities.includes(a) ? 'default' : 'outline'} className="cursor-pointer" onClick={() => toggleAmenity(a)}>
                          {a}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 4 && (
              <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-xl font-semibold mb-4">Photos</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Image URLs (one per line)</Label>
                    <Textarea placeholder="https://..." value={formData.images.join('\n')} onChange={(e) => updateForm('images', e.target.value.split('\n').filter(Boolean))} rows={4} />
                  </div>
                  <Button onClick={handleSubmit} className="w-full">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Publish Listing
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-between mt-6">
            {currentStep > 1 && (
              <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)}>
                Back
              </Button>
            )}
            {currentStep < 4 && (
              <Button onClick={() => setCurrentStep(currentStep + 1)} className="ml-auto">
                Next
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}