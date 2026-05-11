import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { SlidersHorizontal, Home, Building2, Castle, TreePine, Waves, Mountain, Tent, Warehouse } from 'lucide-react';

const PROPERTY_TYPES = [
  { value: 'house', label: 'House', icon: Home },
  { value: 'apartment', label: 'Apartment', icon: Building2 },
  { value: 'villa', label: 'Villa', icon: Castle },
  { value: 'cabin', label: 'Cabin', icon: TreePine },
  { value: 'cottage', label: 'Cottage', icon: Mountain },
  { value: 'loft', label: 'Loft', icon: Warehouse },
  { value: 'studio', label: 'Studio', icon: Tent },
  { value: 'penthouse', label: 'Penthouse', icon: Waves },
];

const AMENITIES = [
  'WiFi', 'Kitchen', 'Washer', 'Dryer', 'Air conditioning', 'Heating',
  'Pool', 'Hot tub', 'Free parking', 'EV charger', 'Gym', 'BBQ grill',
  'Indoor fireplace', 'Smoking allowed', 'Pets allowed', 'Workspace',
  'TV', 'Piano', 'Lake access', 'Beach access', 'Ski-in/Ski-out',
];

export default function FilterBar({ filters, onFiltersChange }) {
  const [priceRange, setPriceRange] = useState(filters.priceRange || [0, 1000]);
  const [selectedTypes, setSelectedTypes] = useState(filters.propertyTypes || []);
  const [selectedAmenities, setSelectedAmenities] = useState(filters.amenities || []);
  const [bedrooms, setBedrooms] = useState(filters.bedrooms || 0);

  const toggleType = (type) => {
    const updated = selectedTypes.includes(type)
      ? selectedTypes.filter(t => t !== type)
      : [...selectedTypes, type];
    setSelectedTypes(updated);
  };

  const toggleAmenity = (amenity) => {
    const updated = selectedAmenities.includes(amenity)
      ? selectedAmenities.filter(a => a !== amenity)
      : [...selectedAmenities, amenity];
    setSelectedAmenities(updated);
  };

  const applyFilters = () => {
    onFiltersChange({
      priceRange,
      propertyTypes: selectedTypes,
      amenities: selectedAmenities,
      bedrooms,
    });
  };

  const clearAll = () => {
    setPriceRange([0, 1000]);
    setSelectedTypes([]);
    setSelectedAmenities([]);
    setBedrooms(0);
    onFiltersChange({
      priceRange: [0, 1000],
      propertyTypes: [],
      amenities: [],
      bedrooms: 0,
    });
  };

  const activeCount = (selectedTypes.length > 0 ? 1 : 0)
    + (selectedAmenities.length > 0 ? 1 : 0)
    + (priceRange[0] > 0 || priceRange[1] < 1000 ? 1 : 0)
    + (bedrooms > 0 ? 1 : 0);

  return (
    <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
      <div className="flex gap-2 shrink-0">
        {PROPERTY_TYPES.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => {
              toggleType(value);
              applyFilters();
            }}
            className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl border transition-all text-xs whitespace-nowrap ${
              selectedTypes.includes(value)
                ? 'border-primary bg-accent text-accent-foreground'
                : 'border-border hover:border-foreground/20'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </div>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline" className="rounded-xl gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeCount > 0 && (
              <Badge className="ml-1 h-5 w-5 p-0 flex items-center justify-center">{activeCount}</Badge>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Filters</SheetTitle>
          </SheetHeader>

          <div className="space-y-8 mt-6">
            <div>
              <h3 className="font-semibold mb-4">Price range</h3>
              <Slider
                value={priceRange}
                onValueChange={setPriceRange}
                max={1000}
                step={10}
                className="mb-2"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>${priceRange[0]}</span>
                <span>${priceRange[1]}+</span>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Bedrooms</h3>
              <div className="flex gap-2">
                {[0, 1, 2, 3, 4, 5].map(n => (
                  <Button
                    key={n}
                    variant={bedrooms === n ? "default" : "outline"}
                    size="sm"
                    className="rounded-full"
                    onClick={() => setBedrooms(n)}
                  >
                    {n === 0 ? 'Any' : `${n}+`}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Amenities</h3>
              <div className="flex flex-wrap gap-2">
                {AMENITIES.map(amenity => (
                  <Badge
                    key={amenity}
                    variant={selectedAmenities.includes(amenity) ? "default" : "outline"}
                    className="cursor-pointer py-1.5 px-3"
                    onClick={() => toggleAmenity(amenity)}
                  >
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t">
              <Button variant="outline" className="flex-1" onClick={clearAll}>Clear all</Button>
              <Button className="flex-1" onClick={applyFilters}>Show results</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}