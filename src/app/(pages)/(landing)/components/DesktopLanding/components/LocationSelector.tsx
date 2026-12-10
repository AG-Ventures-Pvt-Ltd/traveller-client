'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MapPinAreaIcon, CaretDownIcon } from '@phosphor-icons/react';
import { useLocation } from '@/common/hooks/useLocation';
import { useGetData } from '@/services/useGetData';
import { API_ENDPOINTS } from '@/common/constants/apiEndpoints';
import { CitiesResponse } from '../../MobileLanding/components/LocationSelector';
import CityOptions from '../../CityOptions';
import { useDepartureCity } from '@/common/hooks/useTripLocation';

const LocationSelector: React.FC = () => {
  const { setCityLocation, isLoading } = useLocation();
  const { data: cities, isLoading: cityLoading } = useGetData<CitiesResponse>(
    API_ENDPOINTS.LANDING_PAGE.CITIES
  );
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const cityList = cities?.cities ?? [];
  const { city: displayCity, state: displayState } = useDepartureCity(cityList, cities?.departureCity);

  if (isLoading) {
    return <div className="h-9 w-32 animate-pulse rounded-full bg-neutral-200" />;
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Trips near ${displayCity}. Change location`}
        className="flex items-center gap-2.5 text-left"
      >
        <MapPinAreaIcon size={34} weight="light" className="shrink-0 text-neutral-900" />
        <span className="flex flex-col items-start">
          <span className="text-xs font-medium text-neutral-700">Currently viewing for</span>
          <span className="flex items-center gap-1.5 text-lg font-bold leading-tight text-neutral-900">
            {displayCity}
            <CaretDownIcon
              size={16}
              weight="regular"
              className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            />
          </span>
        </span>
      </button>
      {open && (
        <div className="absolute left-11 top-full z-50 mt-3">
          <div>
            <CityOptions
              cities={cityList}
              loading={cityLoading}
              currentCity={displayCity}
                            currentState={displayState}
              onSelect={(city) => {
                setCityLocation(city.latitude, city.longitude, {
                  city: city.city,
                  state: city.state,
                  country: city.country,
                  address: `${city.city}, ${city.state}`,
                  postalCode: '',
                });
                setOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationSelector;
