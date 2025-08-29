'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Clock, MapPin, User, Mail, Phone, CreditCard, Download, Eye, X, Plane, Train, Bus, Search, Home as HomeIcon, Ticket } from 'lucide-react'

// Memoized icons to prevent re-creation on each render
const TravelIcons = {
  flight: <Plane className="h-5 w-5" />,
  train: <Train className="h-5 w-5" />,
  bus: <Bus className="h-5 w-5" />,
  default: <Ticket className="h-5 w-5" />
}

interface TravelOption {
  id: string
  type: 'flight' | 'train' | 'bus'
  source: string
  destination: string
  departureTime: string
  arrivalTime: string
  price: number
  availableSeats: number
  operator: string
  date: string
}

interface Booking {
  id: string
  bookingId: string
  travelOption: TravelOption
  passengerName: string
  email: string
  phone: string
  seats: number
  totalPrice: number
  bookingDate: string
  status: 'confirmed' | 'cancelled'
  specialRequests?: string
}

interface User {
  id: string
  name: string
  email: string
}

export default function Home() {
  const [isMounted, setIsMounted] = useState(false)
  const [currentPage, setCurrentPage] = useState<'home' | 'bookings'>('home')
  const [user, setUser] = useState<User | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [isSignInOpen, setIsSignInOpen] = useState(false)
  const [isSignUpOpen, setIsSignUpOpen] = useState(false)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [selectedTravel, setSelectedTravel] = useState<TravelOption | null>(null)
  const [bookingFilter, setBookingFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all')
  const [isBookingLoading, setIsBookingLoading] = useState(false)
  const [isBookingSuccess, setIsBookingSuccess] = useState(false)

  // Form states
  const [signInForm, setSignInForm] = useState({ email: '', password: '' })
  const [signUpForm, setSignUpForm] = useState({ name: '', email: '', password: '' })
  const [bookingForm, setBookingForm] = useState({ 
    passengerName: '', 
    email: '', 
    phone: '', 
    seats: 1,
    specialRequests: '' 
  })

  // Search filters
  const [searchFilters, setSearchFilters] = useState({
    source: '',
    destination: '',
    type: 'all',
    date: ''
  })

  // Sample travel data - memoized to prevent re-creation
  const travelOptions = useMemo(() => [
    {
      id: '1',
      type: 'flight' as const,
      source: 'Delhi',
      destination: 'Mumbai',
      departureTime: '08:00',
      arrivalTime: '10:30',
      price: 4999,
      availableSeats: 45,
      operator: 'Air India',
      date: '2024-06-15'
    },
    {
      id: '2',
      type: 'train' as const,
      source: 'Bangalore',
      destination: 'Chennai',
      departureTime: '14:00',
      arrivalTime: '20:00',
      price: 899,
      availableSeats: 120,
      operator: 'Shatabdi Express',
      date: '2024-06-16'
    },
    {
      id: '3',
      type: 'bus' as const,
      source: 'Pune',
      destination: 'Goa',
      departureTime: '22:00',
      arrivalTime: '06:00',
      price: 1299,
      availableSeats: 35,
      operator: 'VRL Travels',
      date: '2024-06-17'
    },
    {
      id: '4',
      type: 'flight' as const,
      source: 'Kolkata',
      destination: 'Hyderabad',
      departureTime: '11:30',
      arrivalTime: '13:45',
      price: 3499,
      availableSeats: 28,
      operator: 'IndiGo',
      date: '2024-06-18'
    }
  ], [])

  // Filter travel options based on search filters - memoized
  const filteredTravelOptions = useMemo(() => {
    return travelOptions.filter(option => {
      return (
        (searchFilters.source === '' || option.source.toLowerCase().includes(searchFilters.source.toLowerCase())) &&
        (searchFilters.destination === '' || option.destination.toLowerCase().includes(searchFilters.destination.toLowerCase())) &&
        (searchFilters.type === 'all' || option.type === searchFilters.type) &&
        (searchFilters.date === '' || option.date === searchFilters.date)
      )
    })
  }, [travelOptions, searchFilters])

  // Filter bookings based on selected filter - memoized
  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      if (bookingFilter === 'all') return true
      return booking.status === bookingFilter
    })
  }, [bookings, bookingFilter])

  // Get travel icon - memoized
  const getTravelIcon = useMemo(() => {
    return (type: string) => {
      switch (type) {
        case 'flight': return TravelIcons.flight
        case 'train': return TravelIcons.train
        case 'bus': return TravelIcons.bus
        default: return TravelIcons.default
      }
    }
  }, [])

  // Generate booking ID - memoized
  const generateBookingId = useMemo(() => {
    return () => 'PNR' + Math.random().toString(36).substr(2, 9).toUpperCase()
  }, [])

  // Handle sign in - useCallback to prevent re-creation
  const handleSignIn = useCallback(() => {
    if (signInForm.email && signInForm.password) {
      const newUser = {
        id: 'user-' + Date.now(),
        name: signInForm.email.split('@')[0],
        email: signInForm.email
      }
      setUser(newUser)
      setBookings([]) // Initialize with empty bookings
      setIsSignInOpen(false)
      setSignInForm({ email: '', password: '' })
    }
  }, [signInForm])

  // Handle sign up - useCallback to prevent re-creation
  const handleSignUp = useCallback(() => {
    if (signUpForm.name && signUpForm.email && signUpForm.password) {
      const newUser = {
        id: 'user-' + Date.now(),
        name: signUpForm.name,
        email: signUpForm.email
      }
      setUser(newUser)
      setBookings([]) // Initialize with empty bookings
      setIsSignUpOpen(false)
      setSignUpForm({ name: '', email: '', password: '' })
    }
  }, [signUpForm])

  // Handle sign out - useCallback to prevent re-creation
  const handleSignOut = useCallback(() => {
    setUser(null)
    setBookings([])
    setCurrentPage('home')
  }, [])

  // Handle booking submission - useCallback to prevent re-creation
  const handleBookingSubmit = useCallback(async () => {
    if (!selectedTravel || !bookingForm.passengerName || !bookingForm.email || !bookingForm.phone) {
      return
    }

    setIsBookingLoading(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    const newBooking: Booking = {
      id: 'booking-' + Date.now(),
      bookingId: generateBookingId(),
      travelOption: selectedTravel,
      passengerName: bookingForm.passengerName,
      email: bookingForm.email,
      phone: bookingForm.phone,
      seats: bookingForm.seats,
      totalPrice: selectedTravel.price * bookingForm.seats,
      bookingDate: new Date().toISOString().split('T')[0],
      status: 'confirmed',
      specialRequests: bookingForm.specialRequests
    }

    setBookings(prev => [...prev, newBooking])
    setIsBookingLoading(false)
    setIsBookingSuccess(true)
    setIsBookingOpen(false)
    
    // Reset form
    setBookingForm({ 
      passengerName: '', 
      email: '', 
      phone: '', 
      seats: 1,
      specialRequests: '' 
    })
    
    // Hide success message after 3 seconds
    setTimeout(() => setIsBookingSuccess(false), 3000)
  }, [selectedTravel, bookingForm, generateBookingId])

  // Handle cancel booking - useCallback to prevent re-creation
  const handleCancelBooking = useCallback(() => {
    if (!selectedBooking) return
    
    setBookings(prev => 
      prev.map(booking => 
        booking.id === selectedBooking.id 
          ? { ...booking, status: 'cancelled' } 
          : booking
      )
    )
    setIsCancelDialogOpen(false)
    setSelectedBooking(null)
  }, [selectedBooking])

  // Handle download ticket - useCallback to prevent re-creation
  const handleDownloadTicket = useCallback((booking: Booking) => {
    // Create ticket content
    const ticketContent = `
      BHARATYATRA - E-TICKET
      ======================
      
      Booking ID: ${booking.bookingId}
      Status: ${booking.status.toUpperCase()}
      
      PASSENGER INFORMATION
      ---------------------
      Name: ${booking.passengerName}
      Email: ${booking.email}
      Phone: ${booking.phone}
      Seats: ${booking.seats}
      
      TRAVEL DETAILS
      --------------
      ${booking.travelOption.type.toUpperCase()}: ${booking.travelOption.operator}
      From: ${booking.travelOption.source}
      To: ${booking.travelOption.destination}
      Date: ${booking.travelOption.date}
      Departure: ${booking.travelOption.departureTime}
      Arrival: ${booking.travelOption.arrivalTime}
      
      PAYMENT INFORMATION
      --------------------
      Total Amount: ₹${booking.totalPrice.toLocaleString('en-IN')}
      Booking Date: ${booking.bookingDate}
      
      Thank you for choosing BharatYatra!
    `
    
    // Create and download file
    const blob = new Blob([ticketContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `BharatYatra-Ticket-${booking.bookingId}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  // Handle view details - useCallback to prevent re-creation
  const handleViewDetails = useCallback((booking: Booking) => {
    setSelectedBooking(booking)
    setIsDetailsDialogOpen(true)
  }, [])

  // Get total price - useCallback to prevent re-creation
  const getTotalPrice = useCallback((price: number, seats: number) => {
    return price * seats
  }, [])

  // Navigation handlers - useCallback to prevent re-creation
  const handleMyBookingsClick = useCallback(() => {
    if (!user) {
      setIsSignInOpen(true)
      return
    }
    setCurrentPage('bookings')
  }, [user])

  // Prevent hydration mismatch
  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-2xl font-bold text-orange-600">BharatYatra</span>
                <span className="ml-2 text-sm text-gray-600">🇮🇳</span>
              </div>
              <nav className="ml-6 flex space-x-4">
                <div
                  onClick={() => setCurrentPage('home')}
                  className={`px-3 py-2 rounded-md text-sm font-medium cursor-pointer ${
                    currentPage === 'home'
                      ? 'bg-orange-100 text-orange-700'
                      : 'text-gray-700 hover:text-orange-600 hover:bg-orange-50'
                  }`}
                >
                  <HomeIcon className="h-4 w-4 inline mr-1" />
                  Home
                </div>
                <div
                  onClick={handleMyBookingsClick}
                  className={`px-3 py-2 rounded-md text-sm font-medium cursor-pointer ${
                    currentPage === 'bookings'
                      ? 'bg-orange-100 text-orange-700'
                      : 'text-gray-700 hover:text-orange-600 hover:bg-orange-50'
                  }`}
                >
                  <Ticket className="h-4 w-4 inline mr-1" />
                  My Bookings
                </div>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-700">Hello, {user.name}</span>
                  <Button variant="outline" size="sm" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" onClick={() => setIsSignInOpen(true)}>
                    Sign In
                  </Button>
                  <Button size="sm" onClick={() => setIsSignUpOpen(true)}>
                    Sign Up
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isBookingSuccess && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">Booking Confirmed! Your travel has been successfully booked.</p>
            </div>
          </div>
        )}

        {currentPage === 'home' ? (
          <div className="space-y-8">
            {/* Hero Section */}
            <div className="text-center py-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">BharatYatra</h1>
              <p className="text-xl text-gray-600 mb-8">India's Travel Partner</p>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Book flights, trains, and buses across India with ease. Discover the best deals and travel comfortably.
              </p>
            </div>

            {/* Search Filters */}
            <Card className="p-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Search className="h-5 w-5 mr-2" />
                  Search Travel Options
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  <div>
                    <Label htmlFor="source">From</Label>
                    <Input
                      id="source"
                      placeholder="Source city"
                      value={searchFilters.source}
                      onChange={(e) => setSearchFilters({...searchFilters, source: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="destination">To</Label>
                    <Input
                      id="destination"
                      placeholder="Destination city"
                      value={searchFilters.destination}
                      onChange={(e) => setSearchFilters({...searchFilters, destination: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select value={searchFilters.type} onValueChange={(value) => setSearchFilters({...searchFilters, type: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All types</SelectItem>
                        <SelectItem value="flight">Flight</SelectItem>
                        <SelectItem value="train">Train</SelectItem>
                        <SelectItem value="bus">Bus</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={searchFilters.date}
                      onChange={(e) => setSearchFilters({...searchFilters, date: e.target.value})}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full" onClick={() => {}}>
                      Search
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Travel Options */}
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Available Travel Options</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTravelOptions.map((option) => (
                  <Card key={option.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          {getTravelIcon(option.type)}
                          <CardTitle className="capitalize">{option.type}</CardTitle>
                        </div>
                        <Badge variant="outline">{option.operator}</Badge>
                      </div>
                      <CardDescription>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4" />
                          <span>{option.source} → {option.destination}</span>
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4" />
                            <span className="text-sm">{option.date}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-4 w-4" />
                            <span className="text-sm">{option.departureTime} - {option.arrivalTime}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4" />
                            <span className="text-sm">{option.availableSeats} seats available</span>
                          </div>
                          <div className="text-lg font-bold text-blue-600">
                            ₹{option.price.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        className="w-full" 
                        onClick={() => {
                          setSelectedTravel(option)
                          setIsBookingOpen(true)
                        }}
                      >
                        Book Now
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* My Bookings Header */}
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
              <Select value={bookingFilter} onValueChange={(value: any) => setBookingFilter(value)}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Bookings</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                  <Ticket className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{bookings.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Confirmed Bookings</CardTitle>
                  <div className="h-4 w-4 rounded-full bg-green-500"></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {bookings.filter(b => b.status === 'confirmed').length}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Cancelled Bookings</CardTitle>
                  <div className="h-4 w-4 rounded-full bg-red-500"></div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {bookings.filter(b => b.status === 'cancelled').length}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <Ticket className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings found</h3>
                  <p className="text-gray-500 mb-4">
                    {bookingFilter === 'all' 
                      ? "You haven't made any bookings yet." 
                      : `You don't have any ${bookingFilter} bookings.`}
                  </p>
                  <Button onClick={() => setCurrentPage('home')}>
                    Browse Travel Options
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredBookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2 mb-2">
                            {getTravelIcon(booking.travelOption.type)}
                            <CardTitle className="capitalize">{booking.travelOption.type}</CardTitle>
                            <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                              {booking.status}
                            </Badge>
                          </div>
                          <CardDescription>
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4" />
                              <span>{booking.travelOption.source} → {booking.travelOption.destination}</span>
                            </div>
                          </CardDescription>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Booking ID</div>
                          <div className="font-mono font-medium">{booking.bookingId}</div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium mb-2">Travel Details</h4>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4" />
                              <span>{booking.travelOption.date}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4" />
                              <span>{booking.travelOption.departureTime} - {booking.travelOption.arrivalTime}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4" />
                              <span>{booking.travelOption.operator}</span>
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Passenger Information</h4>
                          <div className="space-y-1 text-sm">
                            <div>{booking.passengerName}</div>
                            <div>{booking.email}</div>
                            <div>{booking.phone}</div>
                            <div>{booking.seats} seat(s)</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                      <div className="text-lg font-bold text-blue-600">
                        ₹{booking.totalPrice.toLocaleString('en-IN')}
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(booking)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadTicket(booking)}
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Download Ticket
                        </Button>
                        {booking.status === 'confirmed' && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedBooking(booking)
                              setIsCancelDialogOpen(true)
                            }}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Cancel
                          </Button>
                        )}
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">BharatYatra</h3>
              <p className="text-gray-600">India's Premier Travel Booking Platform</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>Flights</li>
                <li>Trains</li>
                <li>Buses</li>
                <li>Hotels</li>
                <li>Holiday Packages</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-4">Connect</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li>Facebook</li>
                <li>Twitter</li>
                <li>Instagram</li>
                <li>WhatsApp</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
            © 2024 BharatYatra. All rights reserved. Made with ❤️ for India
          </div>
        </div>
      </footer>

      {/* Sign In Dialog */}
      <Dialog open={isSignInOpen} onOpenChange={setIsSignInOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Sign In</DialogTitle>
            <DialogDescription>
              Enter your credentials to access your account
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                className="col-span-3"
                value={signInForm.email}
                onChange={(e) => setSignInForm({...signInForm, email: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="password" className="text-right">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                className="col-span-3"
                value={signInForm.password}
                onChange={(e) => setSignInForm({...signInForm, password: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleSignIn}>
              Sign In
            </Button>
            <div 
              className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
              onClick={() => {
                setIsSignInOpen(false)
                setIsSignUpOpen(true)
              }}
            >
              Sign Up
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sign Up Dialog */}
      <Dialog open={isSignUpOpen} onOpenChange={setIsSignUpOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Sign Up</DialogTitle>
            <DialogDescription>
              Create a new account to get started
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="name" className="text-right">
                Name
              </Label>
              <Input
                id="name"
                className="col-span-3"
                value={signUpForm.name}
                onChange={(e) => setSignUpForm({...signUpForm, name: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                className="col-span-3"
                value={signUpForm.email}
                onChange={(e) => setSignUpForm({...signUpForm, email: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="password" className="text-right">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                className="col-span-3"
                value={signUpForm.password}
                onChange={(e) => setSignUpForm({...signUpForm, password: e.target.value})}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleSignUp}>
              Sign Up
            </Button>
            <div 
              className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer"
              onClick={() => {
                setIsSignUpOpen(false)
                setIsSignInOpen(true)
              }}
            >
              Sign In
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Booking Dialog */}
      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Book Your Travel</DialogTitle>
            <DialogDescription>
              Complete your booking by filling in the passenger details
            </DialogDescription>
          </DialogHeader>
          {selectedTravel && (
            <div className="space-y-6 overflow-y-auto flex-1">
              {/* Travel Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    {getTravelIcon(selectedTravel.type)}
                    <span className="capitalize">{selectedTravel.type}</span>
                  </CardTitle>
                  <CardDescription>
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4" />
                      <span>{selectedTravel.source} → {selectedTravel.destination}</span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-gray-500">Date</div>
                      <div>{selectedTravel.date}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Time</div>
                      <div>{selectedTravel.departureTime} - {selectedTravel.arrivalTime}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Operator</div>
                      <div>{selectedTravel.operator}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Price per seat</div>
                      <div className="font-bold">₹{selectedTravel.price.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Booking Form */}
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="passengerName">Passenger Name</Label>
                    <Input
                      id="passengerName"
                      value={bookingForm.passengerName}
                      onChange={(e) => setBookingForm({...bookingForm, passengerName: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={bookingForm.email}
                      onChange={(e) => setBookingForm({...bookingForm, email: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={bookingForm.phone}
                      onChange={(e) => setBookingForm({...bookingForm, phone: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="seats">Number of Seats</Label>
                    <Select 
                      value={bookingForm.seats.toString()} 
                      onValueChange={(value) => setBookingForm({...bookingForm, seats: parseInt(value)})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({length: Math.min(selectedTravel.availableSeats, 10)}, (_, i) => i + 1).map(num => (
                          <SelectItem key={num} value={num.toString()}>{num} seat{num > 1 ? 's' : ''}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="specialRequests">Special Requests (Optional)</Label>
                  <Input
                    id="specialRequests"
                    value={bookingForm.specialRequests}
                    onChange={(e) => setBookingForm({...bookingForm, specialRequests: e.target.value})}
                    placeholder="Any special requirements or requests"
                  />
                </div>
              </div>

              {/* Price Summary */}
              <Card>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm text-gray-500">Total Amount</div>
                      <div className="text-2xl font-bold text-blue-600">
                        ₹{getTotalPrice(selectedTravel.price, bookingForm.seats).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      {bookingForm.seats} seat × ₹{selectedTravel.price.toLocaleString('en-IN')}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBookingOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleBookingSubmit}
              disabled={isBookingLoading || !bookingForm.passengerName || !bookingForm.email || !bookingForm.phone}
            >
              {isBookingLoading ? 'Booking...' : `Pay ₹${selectedTravel ? getTotalPrice(selectedTravel.price, bookingForm.seats).toLocaleString('en-IN') : '0'}`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Booking Dialog */}
      <Dialog open={isCancelDialogOpen} onOpenChange={setIsCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-2">
              <div><strong>Booking ID:</strong> {selectedBooking.bookingId}</div>
              <div><strong>Route:</strong> {selectedBooking.travelOption.source} → {selectedBooking.travelOption.destination}</div>
              <div><strong>Date:</strong> {selectedBooking.travelOption.date}</div>
              <div><strong>Amount:</strong> ₹{selectedBooking.totalPrice.toLocaleString('en-IN')}</div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCancelDialogOpen(false)}>
              No, Keep Booking
            </Button>
            <Button variant="destructive" onClick={handleCancelBooking}>
              Yes, Cancel Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Booking Details</DialogTitle>
            <DialogDescription>
              Complete information about your booking
            </DialogDescription>
          </DialogHeader>
          {selectedBooking && (
            <div className="space-y-6 overflow-y-auto flex-1">
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="passenger">Passenger</TabsTrigger>
                  <TabsTrigger value="payment">Payment</TabsTrigger>
                </TabsList>
                <TabsContent value="details" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        {getTravelIcon(selectedBooking.travelOption.type)}
                        <span className="capitalize">{selectedBooking.travelOption.type}</span>
                        <Badge variant={selectedBooking.status === 'confirmed' ? 'default' : 'secondary'}>
                          {selectedBooking.status}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4" />
                          <span>{selectedBooking.travelOption.source} → {selectedBooking.travelOption.destination}</span>
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-gray-500">Booking ID</div>
                          <div className="font-mono">{selectedBooking.bookingId}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Booking Date</div>
                          <div>{selectedBooking.bookingDate}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Travel Date</div>
                          <div>{selectedBooking.travelOption.date}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Travel Time</div>
                          <div>{selectedBooking.travelOption.departureTime} - {selectedBooking.travelOption.arrivalTime}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Operator</div>
                          <div>{selectedBooking.travelOption.operator}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Seats</div>
                          <div>{selectedBooking.seats}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="passenger" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Passenger Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <div className="text-gray-500">Full Name</div>
                          <div className="font-medium">{selectedBooking.passengerName}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Email Address</div>
                          <div>{selectedBooking.email}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Phone Number</div>
                          <div>{selectedBooking.phone}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Number of Seats</div>
                          <div>{selectedBooking.seats}</div>
                        </div>
                        {selectedBooking.specialRequests && (
                          <div>
                            <div className="text-gray-500">Special Requests</div>
                            <div>{selectedBooking.specialRequests}</div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="payment" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Payment Information</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <div className="text-gray-500">Price per Seat</div>
                          <div>₹{selectedBooking.travelOption.price.toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Number of Seats</div>
                          <div>{selectedBooking.seats}</div>
                        </div>
                        <div className="pt-3 border-t">
                          <div className="text-gray-500">Total Amount</div>
                          <div className="text-xl font-bold text-blue-600">
                            ₹{selectedBooking.totalPrice.toLocaleString('en-IN')}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-500">Payment Status</div>
                          <Badge>Confirmed</Badge>
                        </div>
                        <div>
                          <div className="text-gray-500">Payment Method</div>
                          <div>Credit Card</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
              Close
            </Button>
            <Button onClick={() => {
              setIsDetailsDialogOpen(false)
              handleDownloadTicket(selectedBooking!)
            }}>
              <Download className="h-4 w-4 mr-1" />
              Download Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}