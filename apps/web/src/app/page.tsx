'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

const API_URL = 'http://localhost:4012/api/v1';

export default function Home() {
  const [city, setCity] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['properties', searchQuery],
    queryFn: async () => {
      if (!searchQuery) return { properties: [] };
      const res = await axios.get(`${API_URL}/search/properties?city=${searchQuery}`);
      return res.data;
    },
    enabled: !!searchQuery,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      setSearchQuery(city);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-blue-600 p-6 shadow-md">
        <h1 className="text-3xl font-bold text-white text-center">TripSphere</h1>
        <p className="text-center text-blue-100 mt-2">Find your perfect stay</p>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex justify-center gap-4 mb-12">
          <input
            type="text"
            placeholder="Where are you going? (e.g., Mumbai)"
            className="px-4 py-3 border border-gray-300 rounded-lg w-full max-w-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button
            type="submit"
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Search
          </button>
        </form>

        {/* Results */}
        <div>
          {isLoading && <p className="text-center text-gray-600">Searching...</p>}
          {error && <p className="text-center text-red-600">Error fetching data</p>}

          {data?.properties && data.properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {data.properties.map((property: any) => (
                <div key={property.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-xl transition">
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800">{property.name}</h3>
                    <p className="text-gray-500 text-sm mt-1">{property.city}, {property.country}</p>
                    <p className="text-gray-600 mt-2">{property.description}</p>
                    
                    <div className="mt-4 border-t pt-4">
                      <p className="font-semibold text-sm text-gray-700 mb-2">Available Rooms:</p>
                      {property.roomTypes && property.roomTypes.length > 0 ? (
                        property.roomTypes.map((room: any) => (
                          <div key={room.id} className="flex justify-between items-center bg-gray-50 p-2 rounded mb-2">
                            <span className="text-sm">{room.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-blue-600">₹{room.basePrice}</span>
                              <a 
                                href={`/book/${room.id}`} 
                                className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                              >
                                Book
                              </a>
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-400">No rooms added</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            searchQuery && !isLoading && <p className="text-center text-gray-500">No properties found in {searchQuery}.</p>
          )}
        </div>
      </main>
    </div>
  );
}