"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useForm } from "react-hook-form"
import axios from "axios"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Plane,
  Hotel,
  Car,
  Map,
  Calendar,
  Users,
  Search,
  Loader2,
  Star,
  MapPin,
  Route,
  Building,
  Bus,
  Package,
  AlertCircle,
  Globe,
} from "lucide-react"
import Link from "next/link"

// Base API URL - adjust as needed
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

export default function TravelServices() {
  const [activeTab, setActiveTab] = useState("flights")
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [searchResults, setSearchResults] = useState<any[]>([])

  // Reusable form hooks for different services
  const flightForm = useForm()
  const routesForm = useForm()
  const airlinesForm = useForm()
  const amadeusFlightForm = useForm()
  const locationSearchForm = useForm()
  const hotelSearchForm = useForm()
  const activitiesForm = useForm()
  const poiForm = useForm()
  const checkinLinksForm = useForm()
  const tripPurposeForm = useForm()
  const carRentalForm = useForm()
  const transferForm = useForm()
  const connectionPackageForm = useForm()

  // Airport search results for autocomplete functionality
  const [airports, setAirports] = useState<any[]>([])
  const [searchingAirport, setSearchingAirport] = useState(false)

  const searchAirports = async (keyword: string) => {
    if (!keyword || keyword.length < 2) return

    setSearchingAirport(true)
    try {
      const response = await axios.get(`${API_BASE_URL}/amadeus_location_search`, {
        params: { keyword },
      })
      setAirports(response.data)
    } catch (err) {
      console.error("Error searching airports:", err)
    } finally {
      setSearchingAirport(false)
    }
  }

  // Handle API requests
  const fetchData = async (endpoint: string, params: any) => {
    setLoading(true)
    setError(null)

    try {
      const response = await axios.get(`${API_BASE_URL}/${endpoint}`, { params })
      setResults(response.data)
      return response.data
    } catch (err: any) {
      setError(err.response?.data?.error || "An error occurred")
      console.error(`Error fetching ${endpoint}:`, err)
      return null
    } finally {
      setLoading(false)
    }
  }

  // Flight search
  const handleFlightSearch = flightForm.handleSubmit(async (data) => {
    await fetchData("flights", {
      dep_iata: data.depIata,
      arr_iata: data.arrIata,
      limit: data.limit || 10,
      offset: data.offset || 0,
    })
  })

  // Routes search
  const handleRoutesSearch = routesForm.handleSubmit(async (data) => {
    await fetchData("routes", {
      dep_iata: data.depIata,
      arr_iata: data.arrIata,
      limit: data.limit || 10,
      offset: data.offset || 0,
    })
  })

  // Airlines search
  const handleAirlinesSearch = airlinesForm.handleSubmit(async (data) => {
    await fetchData("airlines", {
      airline_name: data.airlineName,
      limit: data.limit || 10,
      offset: data.offset || 0,
    })
  })

  // Amadeus flight search
  const handleAmadeusFlightSearch = amadeusFlightForm.handleSubmit(async (data) => {
    await fetchData("amadeus_flight_search", {
      origin: data.origin,
      destination: data.destination,
      departure_date: data.departureDate,
      adults: data.adults || 1,
    })
  })

  // Location search
  const handleLocationSearch = locationSearchForm.handleSubmit(async (data) => {
    await fetchData("amadeus_location_search", {
      keyword: data.keyword,
    })
  })

  // Hotel search
  const handleHotelSearch = hotelSearchForm.handleSubmit(async (data) => {
    await fetchData("serpapi_hotel_search", {
      query: data.query,
      check_in_date: data.checkInDate,
      check_out_date: data.checkOutDate,
      adults: data.adults || 2,
      currency: data.currency || "USD",
    })
  })

  // Activities search
  const handleActivitiesSearch = activitiesForm.handleSubmit(async (data) => {
    await fetchData("amadeus_activities", {
      latitude: data.latitude,
      longitude: data.longitude,
      radius: data.radius || 20,
    })
  })

  // Points of interest search
  const handlePOISearch = poiForm.handleSubmit(async (data) => {
    await fetchData("amadeus_points_of_interest", {
      latitude: data.latitude,
      longitude: data.longitude,
    })
  })

  // Check-in links search
  const handleCheckinLinksSearch = checkinLinksForm.handleSubmit(async (data) => {
    await fetchData("amadeus_checkin_links", {
      airline_code: data.airlineCode,
    })
  })

  // Trip purpose prediction
  const handleTripPurposeSearch = tripPurposeForm.handleSubmit(async (data) => {
    await fetchData("amadeus_trip_purpose", {
      origin: data.origin,
      destination: data.destination,
      departure_date: data.departureDate,
      return_date: data.returnDate,
    })
  })

  // Car rental search
  const handleCarRentalSearch = carRentalForm.handleSubmit(async (data) => {
    await fetchData("amadeus_car_rental_search", {
      pickup_location: data.pickupLocation,
      drop_off_location: data.dropOffLocation || data.pickupLocation,
      pickup_date: data.pickupDate,
      pickup_time: data.pickupTime,
      drop_off_date: data.dropOffDate,
      drop_off_time: data.dropOffTime,
      currency_code: data.currencyCode || "USD",
    })
  })

  // Transfer search
  const handleTransferSearch = transferForm.handleSubmit(async (data) => {
    await fetchData("amadeus_transfer_search", {
      pickup_location: data.pickupLocation,
      drop_off_location: data.dropOffLocation,
      date: data.date,
      time: data.time,
      currency_code: data.currencyCode || "USD",
    })
  })

  // Connection package search
  const handleConnectionPackageSearch = connectionPackageForm.handleSubmit(async (data) => {
    await fetchData("amadeus_connection_package", {
      origin: data.origin,
      destination: data.destination,
      departure_date: data.departureDate,
      adults: data.adults || 1,
      currency_code: data.currencyCode || "USD",
    })
  })

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
      },
    },
  }

  // Service categories with icons
  const serviceCategories = [
    { id: "flights", label: "Flights", icon: <Plane className="h-5 w-5" /> },
    { id: "routes", label: "Routes", icon: <Route className="h-5 w-5" /> },
    { id: "airlines", label: "Airlines", icon: <Building className="h-5 w-5" /> },
    { id: "amadeus-flights", label: "Amadeus Flights", icon: <Plane className="h-5 w-5" /> },
    { id: "locations", label: "Locations", icon: <MapPin className="h-5 w-5" /> },
    { id: "hotels", label: "Hotels", icon: <Hotel className="h-5 w-5" /> },
    { id: "activities", label: "Activities", icon: <Map className="h-5 w-5" /> },
    { id: "poi", label: "Points of Interest", icon: <MapPin className="h-5 w-5" /> },
    { id: "checkin", label: "Check-in Links", icon: <Calendar className="h-5 w-5" /> },
    { id: "purpose", label: "Trip Purpose", icon: <Users className="h-5 w-5" /> },
    { id: "car-rental", label: "Car Rental", icon: <Car className="h-5 w-5" /> },
    { id: "transfers", label: "Transfers", icon: <Bus className="h-5 w-5" /> },
    { id: "packages", label: "Connection Packages", icon: <Package className="h-5 w-5" /> },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-amber-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-amber-100 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-amber-700" />
            <span className="font-semibold text-amber-900">HeritEdge</span>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/destinations" className="text-amber-800 hover:text-amber-600 text-sm font-medium">
              Destinations
            </Link>
            <Link href="/experiences" className="text-amber-800 hover:text-amber-600 text-sm font-medium">
              Experiences
            </Link>
            <Link href="/dashboard" className="text-amber-800 hover:text-amber-600 text-sm font-medium">
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-3xl font-bold mb-6 text-stone-800">Travel Services Platform</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Navigation */}
          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Card className="sticky top-20 border border-amber-200">
              <CardHeader className="bg-gradient-to-r from-amber-600 to-amber-700 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Services
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="flex flex-col">
                  {serviceCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setActiveTab(category.id)}
                      className={`flex items-center gap-3 p-3 text-left transition-colors ${
                        activeTab === category.id
                          ? "bg-amber-50 text-amber-800 border-l-4 border-amber-600"
                          : "hover:bg-stone-100 border-l-4 border-transparent"
                      }`}
                    >
                      <div
                        className={`p-2 rounded-full ${activeTab === category.id ? "bg-amber-100" : "bg-stone-100"}`}
                      >
                        {category.icon}
                      </div>
                      <span>{category.label}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Content */}
          <motion.div
            className="lg:col-span-9"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Card className="shadow-md border border-amber-200">
              <CardHeader className="border-b border-amber-100">
                <CardTitle className="text-amber-900">
                  {serviceCategories.find((cat) => cat.id === activeTab)?.label || "Travel Services"}
                </CardTitle>
                <CardDescription className="text-stone-600">Search for travel information and services</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Flight Search (Aviation Stack) */}
                    {activeTab === "flights" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Flight Search</h2>
                        <form onSubmit={handleFlightSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Departure Airport (IATA Code)</Label>
                              <Input
                                {...flightForm.register("depIata")}
                                placeholder="e.g. JFK"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Arrival Airport (IATA Code)</Label>
                              <Input
                                {...flightForm.register("arrIata")}
                                placeholder="e.g. LAX"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Limit</Label>
                              <Input
                                type="number"
                                {...flightForm.register("limit")}
                                placeholder="10"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Offset</Label>
                              <Input
                                type="number"
                                {...flightForm.register("offset")}
                                placeholder="0"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Flights
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Routes Search */}
                    {activeTab === "routes" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Route Search</h2>
                        <form onSubmit={handleRoutesSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Departure Airport (IATA Code)</Label>
                              <Input
                                {...routesForm.register("depIata")}
                                placeholder="e.g. JFK"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Arrival Airport (IATA Code)</Label>
                              <Input
                                {...routesForm.register("arrIata")}
                                placeholder="e.g. LAX"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Limit</Label>
                              <Input
                                type="number"
                                {...routesForm.register("limit")}
                                placeholder="10"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Offset</Label>
                              <Input
                                type="number"
                                {...routesForm.register("offset")}
                                placeholder="0"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Routes
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Airlines Search */}
                    {activeTab === "airlines" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Airline Search</h2>
                        <form onSubmit={handleAirlinesSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Airline Name</Label>
                              <Input
                                {...airlinesForm.register("airlineName")}
                                placeholder="e.g. American Airlines"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Limit</Label>
                              <Input
                                type="number"
                                {...airlinesForm.register("limit")}
                                placeholder="10"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Offset</Label>
                              <Input
                                type="number"
                                {...airlinesForm.register("offset")}
                                placeholder="0"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Airlines
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Amadeus Flight Search */}
                    {activeTab === "amadeus-flights" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Amadeus Flight Search</h2>
                        <form onSubmit={handleAmadeusFlightSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Origin (IATA Code)</Label>
                              <Input
                                {...amadeusFlightForm.register("origin")}
                                placeholder="e.g. JFK"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Destination (IATA Code)</Label>
                              <Input
                                {...amadeusFlightForm.register("destination")}
                                placeholder="e.g. LAX"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Departure Date</Label>
                              <Input
                                type="date"
                                {...amadeusFlightForm.register("departureDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Number of Adults</Label>
                              <Input
                                type="number"
                                {...amadeusFlightForm.register("adults")}
                                placeholder="1"
                                defaultValue={1}
                                min={1}
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Flights
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Location Search */}
                    {activeTab === "locations" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Airport & City Search</h2>
                        <form onSubmit={handleLocationSearch} className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-stone-700">Keyword</Label>
                            <Input
                              {...locationSearchForm.register("keyword")}
                              placeholder="e.g. Paris, New York, JFK"
                              required
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Locations
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Hotel Search */}
                    {activeTab === "hotels" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Hotel Search</h2>
                        <form onSubmit={handleHotelSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Search Query (e.g. "Paris Hotels")</Label>
                              <Input
                                {...hotelSearchForm.register("query")}
                                placeholder="Paris Hotels"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Number of Adults</Label>
                              <Input
                                type="number"
                                {...hotelSearchForm.register("adults")}
                                placeholder="2"
                                defaultValue="2"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Check-in Date</Label>
                              <Input
                                type="date"
                                {...hotelSearchForm.register("checkInDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Check-out Date</Label>
                              <Input
                                type="date"
                                {...hotelSearchForm.register("checkOutDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Currency</Label>
                              <Select
                                defaultValue="USD"
                                onValueChange={(value) => hotelSearchForm.setValue("currency", value)}
                              >
                                <SelectTrigger className="border-amber-200 focus:ring-amber-500">
                                  <SelectValue placeholder="Select currency" />
                                </SelectTrigger>
                                <SelectContent className="border-amber-200">
                                  <SelectItem value="USD">USD</SelectItem>
                                  <SelectItem value="EUR">EUR</SelectItem>
                                  <SelectItem value="GBP">GBP</SelectItem>
                                  <SelectItem value="INR">INR</SelectItem>
                                  <SelectItem value="JPY">JPY</SelectItem>
                                  <SelectItem value="AUD">AUD</SelectItem>
                                  <SelectItem value="CAD">CAD</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Hotels
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Activities Search */}
                    {activeTab === "activities" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Activities Search</h2>
                        <form onSubmit={handleActivitiesSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Latitude</Label>
                              <Input
                                {...activitiesForm.register("latitude")}
                                placeholder="e.g. 48.8566"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Longitude</Label>
                              <Input
                                {...activitiesForm.register("longitude")}
                                placeholder="e.g. 2.3522"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Radius (km)</Label>
                              <Input
                                type="number"
                                {...activitiesForm.register("radius")}
                                placeholder="20"
                                defaultValue={20}
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Activities
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Points of Interest Search */}
                    {activeTab === "poi" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Points of Interest</h2>
                        <form onSubmit={handlePOISearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Latitude</Label>
                              <Input
                                {...poiForm.register("latitude")}
                                placeholder="e.g. 48.8566"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Longitude</Label>
                              <Input
                                {...poiForm.register("longitude")}
                                placeholder="e.g. 2.3522"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Points of Interest
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Check-in Links Search */}
                    {activeTab === "checkin" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Airline Check-in Links</h2>
                        <form onSubmit={handleCheckinLinksSearch} className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-stone-700">Airline Code</Label>
                            <Input
                              {...checkinLinksForm.register("airlineCode")}
                              placeholder="e.g. AA"
                              required
                              className="border-amber-200 focus-visible:ring-amber-500"
                            />
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Get Check-in Links
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Trip Purpose Prediction */}
                    {activeTab === "purpose" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Trip Purpose Prediction</h2>
                        <form onSubmit={handleTripPurposeSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Origin (IATA Code)</Label>
                              <Input
                                {...tripPurposeForm.register("origin")}
                                placeholder="e.g. JFK"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Destination (IATA Code)</Label>
                              <Input
                                {...tripPurposeForm.register("destination")}
                                placeholder="e.g. LAX"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Departure Date</Label>
                              <Input
                                type="date"
                                {...tripPurposeForm.register("departureDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Return Date</Label>
                              <Input
                                type="date"
                                {...tripPurposeForm.register("returnDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Predicting...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Predict Trip Purpose
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Car Rental Search */}
                    {activeTab === "car-rental" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Car Rental Search</h2>
                        <form onSubmit={handleCarRentalSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Pickup Location</Label>
                              <Input
                                {...carRentalForm.register("pickupLocation")}
                                placeholder="e.g. JFK"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Drop-off Location (optional)</Label>
                              <Input
                                {...carRentalForm.register("dropOffLocation")}
                                placeholder="Same as pickup if empty"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Pickup Date</Label>
                              <Input
                                type="date"
                                {...carRentalForm.register("pickupDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Pickup Time</Label>
                              <Input
                                type="time"
                                {...carRentalForm.register("pickupTime")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Drop-off Date</Label>
                              <Input
                                type="date"
                                {...carRentalForm.register("dropOffDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Drop-off Time</Label>
                              <Input
                                type="time"
                                {...carRentalForm.register("dropOffTime")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Currency Code</Label>
                              <Input
                                {...carRentalForm.register("currencyCode")}
                                placeholder="USD"
                                defaultValue="USD"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Car Rentals
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Transfer Search */}
                    {activeTab === "transfers" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">Transfer Search</h2>
                        <form onSubmit={handleTransferSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Pickup Location</Label>
                              <Input
                                {...transferForm.register("pickupLocation")}
                                placeholder="e.g. JFK"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Drop-off Location</Label>
                              <Input
                                {...transferForm.register("dropOffLocation")}
                                placeholder="e.g. Manhattan"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Date</Label>
                              <Input
                                type="date"
                                {...transferForm.register("date")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Time</Label>
                              <Input
                                type="time"
                                {...transferForm.register("time")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Currency Code</Label>
                              <Input
                                {...transferForm.register("currencyCode")}
                                placeholder="USD"
                                defaultValue="USD"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Transfers
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}

                    {/* Connection Packages */}
                    {activeTab === "packages" && (
                      <div>
                        <h2 className="text-2xl font-semibold mb-4 text-amber-900">
                          Connection Packages (Flight + Transfer)
                        </h2>
                        <form onSubmit={handleConnectionPackageSearch} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-stone-700">Origin (IATA Code)</Label>
                              <Input
                                {...connectionPackageForm.register("origin")}
                                placeholder="e.g. JFK"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Destination (IATA Code)</Label>
                              <Input
                                {...connectionPackageForm.register("destination")}
                                placeholder="e.g. LAX"
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Departure Date</Label>
                              <Input
                                type="date"
                                {...connectionPackageForm.register("departureDate")}
                                required
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Number of Adults</Label>
                              <Input
                                type="number"
                                {...connectionPackageForm.register("adults")}
                                placeholder="1"
                                defaultValue={1}
                                min={1}
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-stone-700">Currency Code</Label>
                              <Input
                                {...connectionPackageForm.register("currencyCode")}
                                placeholder="USD"
                                defaultValue="USD"
                                className="border-amber-200 focus-visible:ring-amber-500"
                              />
                            </div>
                          </div>
                          <Button
                            type="submit"
                            className="bg-amber-700 hover:bg-amber-800 text-white"
                            disabled={loading}
                          >
                            {loading ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Searching...
                              </>
                            ) : (
                              <>
                                <Search className="mr-2 h-4 w-4" />
                                Search Connection Packages
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Results Section */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.3 }}
                      className="mt-8 p-4 bg-red-50 border border-red-200 text-red-700 rounded"
                    >
                      <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 mr-2 text-red-500" />
                        <p>{error}</p>
                      </div>
                    </motion.div>
                  )}

                  {loading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mt-8 flex justify-center"
                    >
                      <div className="flex flex-col items-center">
                        <Loader2 className="h-12 w-12 animate-spin text-amber-600" />
                        <p className="mt-4 text-stone-600">Searching for results...</p>
                      </div>
                    </motion.div>
                  )}

                  {results && !loading && !error && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                      className="mt-8"
                    >
                      <h3 className="text-xl font-semibold mb-4 text-amber-900">Results</h3>
                      <div className="bg-white p-4 rounded-lg border border-amber-200 shadow-sm overflow-auto max-h-[600px]">
                        {/* Display Results based on active tab */}
                        {activeTab === "flights" && (
                          <div>
                            {results.data ? (
                              <motion.div variants={containerVariants} initial="hidden" animate="visible">
                                <p className="mb-4">Total flights: {results.pagination?.total || 0}</p>
                                <div className="overflow-x-auto">
                                  <table className="w-full border-collapse">
                                    <thead>
                                      <tr className="bg-amber-50">
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">Flight</th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Departure
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Arrival
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">Status</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {results.data.map((flight: any, index: number) => (
                                        <motion.tr
                                          key={index}
                                          variants={itemVariants}
                                          className="border-b border-amber-100 hover:bg-amber-50"
                                        >
                                          <td className="border border-amber-200 p-2">
                                            {flight.airline?.name || "N/A"} {flight.flight?.iata || "N/A"}
                                          </td>
                                          <td className="border border-amber-200 p-2">
                                            {flight.departure?.airport || "N/A"} ({flight.departure?.iata || "N/A"})
                                            <br />
                                            {flight.departure?.scheduled || "N/A"}
                                          </td>
                                          <td className="border border-amber-200 p-2">
                                            {flight.arrival?.airport || "N/A"} ({flight.arrival?.iata || "N/A"})<br />
                                            {flight.arrival?.scheduled || "N/A"}
                                          </td>
                                          <td className="border border-amber-200 p-2">
                                            <span
                                              className={`px-2 py-1 rounded-full text-xs ${
                                                flight.flight_status === "scheduled"
                                                  ? "bg-blue-100 text-blue-800"
                                                  : flight.flight_status === "active"
                                                    ? "bg-green-100 text-green-800"
                                                    : flight.flight_status === "landed"
                                                      ? "bg-amber-100 text-amber-800"
                                                      : flight.flight_status === "cancelled"
                                                        ? "bg-red-100 text-red-800"
                                                        : "bg-stone-100 text-stone-800"
                                              }`}
                                            >
                                              {flight.flight_status || "N/A"}
                                            </span>
                                          </td>
                                        </motion.tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </motion.div>
                            ) : (
                              <p className="text-stone-600">No flight data available</p>
                            )}
                          </div>
                        )}

                        {activeTab === "routes" && (
                          <div>
                            {results.data ? (
                              <motion.div variants={containerVariants} initial="hidden" animate="visible">
                                <p className="mb-4">Total routes: {results.pagination?.total || 0}</p>
                                <div className="overflow-x-auto">
                                  <table className="w-full border-collapse">
                                    <thead>
                                      <tr className="bg-amber-50">
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Airline
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Flight Number
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Departure
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Arrival
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {results.data.map((route: any, index: number) => (
                                        <motion.tr
                                          key={index}
                                          variants={itemVariants}
                                          className="border-b border-amber-100 hover:bg-amber-50"
                                        >
                                          <td className="border border-amber-200 p-2">
                                            {route.airline?.name || "N/A"}
                                          </td>
                                          <td className="border border-amber-200 p-2">
                                            {route.flight_number || "N/A"}
                                          </td>
                                          <td className="border border-amber-200 p-2">
                                            {route.departure?.airport || "N/A"} ({route.departure?.iata || "N/A"})
                                          </td>
                                          <td className="border border-amber-200 p-2">
                                            {route.arrival?.airport || "N/A"} ({route.arrival?.iata || "N/A"})
                                          </td>
                                        </motion.tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </motion.div>
                            ) : (
                              <p className="text-stone-600">No route data available</p>
                            )}
                          </div>
                        )}

                        {activeTab === "airlines" && (
                          <div>
                            {results.data ? (
                              <motion.div variants={containerVariants} initial="hidden" animate="visible">
                                <p className="mb-4">Total airlines: {results.pagination?.total || 0}</p>
                                <div className="overflow-x-auto">
                                  <table className="w-full border-collapse">
                                    <thead>
                                      <tr className="bg-amber-50">
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Airline Name
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          IATA Code
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          ICAO Code
                                        </th>
                                        <th className="border border-amber-200 p-2 text-left text-amber-900">
                                          Country
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {results.data.map((airline: any, index: number) => (
                                        <motion.tr
                                          key={index}
                                          variants={itemVariants}
                                          className="border-b border-amber-100 hover:bg-amber-50"
                                        >
                                          <td className="border border-amber-200 p-2">
                                            {airline.airline_name || "N/A"}
                                          </td>
                                          <td className="border border-amber-200 p-2">{airline.iata_code || "N/A"}</td>
                                          <td className="border border-amber-200 p-2">{airline.icao_code || "N/A"}</td>
                                          <td className="border border-amber-200 p-2">
                                            {airline.country_name || "N/A"}
                                          </td>
                                        </motion.tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </motion.div>
                            ) : (
                              <p className="text-stone-600">No airline data available</p>
                            )}
                          </div>
                        )}

                        {/* Hotel Search Results */}
                        {activeTab === "hotels" && (
                          <div>
                            {results && results.data && results.data.length > 0 ? (
                              <motion.div variants={containerVariants} initial="hidden" animate="visible">
                                <p className="mb-4">Found {results.data.length} hotels</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                  {results.data.map((hotel: any, index: number) => (
                                    <motion.div
                                      key={index}
                                      variants={itemVariants}
                                      className="bg-white rounded-lg overflow-hidden shadow-md border border-amber-200"
                                    >
                                      {hotel.thumbnail && (
                                        <div className="h-48 overflow-hidden">
                                          <img
                                            src={hotel.thumbnail || "/placeholder.svg"}
                                            alt={hotel.name || "Hotel image"}
                                            className="w-full h-full object-cover"
                                          />
                                        </div>
                                      )}
                                      <div className="p-4">
                                        <h4 className="font-bold text-lg mb-2 text-amber-900">
                                          {hotel.name || "Unknown Hotel"}
                                        </h4>
                                        {hotel.rating && (
                                          <div className="flex items-center mb-2">
                                            <Star className="h-4 w-4 text-amber-500 mr-1" />
                                            <span>{hotel.rating}</span>
                                          </div>
                                        )}
                                        {hotel.price && (
                                          <p className="text-amber-600 font-semibold mb-2">{hotel.price}</p>
                                        )}
                                        {hotel.address && (
                                          <p className="text-stone-600 text-sm mb-2">{hotel.address}</p>
                                        )}
                                        {hotel.description && (
                                          <p className="text-stone-700 text-sm mb-3">
                                            {hotel.description.substring(0, 100)}...
                                          </p>
                                        )}
                                        {hotel.link && (
                                          <a
                                            href={hotel.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center px-3 py-1 bg-amber-600 text-white text-sm rounded hover:bg-amber-700"
                                          >
                                            View Details
                                          </a>
                                        )}
                                      </div>
                                    </motion.div>
                                  ))}
                                </div>
                              </motion.div>
                            ) : (
                              <p className="text-stone-600">No hotel results available</p>
                            )}
                          </div>
                        )}

                        {/* For other result types, add more display logic here */}
                        {!["flights", "routes", "airlines", "hotels"].includes(activeTab) && (
                          <pre className="whitespace-pre-wrap bg-amber-50 p-4 rounded-md overflow-auto border border-amber-200 text-stone-700">
                            {JSON.stringify(results, null, 2)}
                          </pre>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-amber-200 py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center mb-4">
            <Globe className="h-5 w-5 text-amber-700 mr-2" />
            <span className="text-lg font-semibold text-stone-800">HeritEdge</span>
          </div>
          <p className="text-stone-600 text-sm">© {new Date().getFullYear()} HeritEdge. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
