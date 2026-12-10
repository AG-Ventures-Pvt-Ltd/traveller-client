'use client';

import type { City } from './MobileLanding/components/LocationSelector';

interface CityOptionsProps {
    cities: City[];
    loading: boolean;
    currentCity: string;
    currentState?: string;
    onSelect: (city: City) => void;
}

/** Departure-city dropdown card shared by the mobile and desktop location selectors. */
export default function CityOptions({ cities, loading, currentCity, currentState, onSelect }: CityOptionsProps) {
    const others = cities.filter((c) => c.city !== currentCity);
    // Skip the state when it repeats the city (e.g. Delhi, Delhi).
    const withState = (city: string, state?: string) => (state && state !== city ? `, ${state}` : '');

    return (
        <div className="w-72 overflow-hidden rounded-3xl bg-white text-left shadow-[0_12px_32px_-8px_rgba(0,0,0,0.18)]">
            <div className="bg-[#EEA0FF] px-6 py-5">
                <p className="text-sm text-neutral-900">Current Location</p>
                <p className="mt-1 text-xl font-bold text-neutral-900">
                    {currentCity}
                    <span className="font-medium">{withState(currentCity, currentState)}</span>
                </p>
            </div>

            <div className="p-4">
                <p className="px-2 pb-3 text-sm text-neutral-900">Other Locations</p>
                {loading ? (
                    <div className="flex flex-col gap-2">
                        {[1, 2, 3].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-neutral-100" />)}
                    </div>
                ) : others.length > 0 ? (
                    <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
                        {others.map((city) => (
                            <button
                                key={`${city.city}-${city.state}`}
                                type="button"
                                onClick={() => onSelect(city)}
                                className="w-full rounded-xl bg-[#FFD976] px-4 py-3 text-center text-base font-bold text-neutral-900 transition-opacity hover:opacity-85"
                            >
                                {city.city}
                                <span className="font-medium">{withState(city.city, city.state)}</span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p className="py-3 text-center text-sm text-neutral-500">No other locations available</p>
                )}
            </div>
        </div>
    );
}
