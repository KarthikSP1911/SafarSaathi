"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Landmark,
  MapPin,
  Camera,
  Shield,
  MessageSquare,
  Ticket,
  Users,
  Plane,
  Clock,
  Calendar,
  ArrowRight,
  Globe,
  BarChart2,
  Star,
  Trophy,
  Users2,
  Menu,
  Compass,
  Leaf,
} from "lucide-react"
import { getCookie, deleteCookie } from "cookies-next"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { apiUrl as getApiUrl } from "@/lib/api-client"

interface UserProfile {
  username?: string
  budget: string
  group_size: string
  group_type: string
  interests: string
  travel_dates: string
  default_location: string
  currency: string
  home_location: string
}

export default function DashboardPage() {
  const router = useRouter()
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [points, setPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [recentDestinations, setRecentDestinations] = useState<string[]>([])
  const [upcomingTrips, setUpcomingTrips] = useState<any[]>([])
  const [userLevel, setUserLevel] = useState({ level: 1, title: "Novice Explorer" })
  const [nextLevelPoints, setNextLevelPoints] = useState(50)
  const [progressToNextLevel, setProgressToNextLevel] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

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
    hidden: { y: 15, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 120,
        damping: 15,
      },
    },
  }

  // Calculate user level based on points
  const calculateUserLevel = (currentPoints: number) => {
    let levelInfo = { level: 1, title: "Novice Explorer", nextLevel: 50 }
    if (currentPoints >= 500) levelInfo = { level: 5, title: "Heritage Master", nextLevel: currentPoints + 100 }
    else if (currentPoints >= 200) levelInfo = { level: 4, title: "Cultural Ambassador", nextLevel: 500 }
    else if (currentPoints >= 100) levelInfo = { level: 3, title: "Heritage Enthusiast", nextLevel: 200 }
    else if (currentPoints >= 50) levelInfo = { level: 2, title: "Cultural Tourist", nextLevel: 100 }

    setUserLevel({ level: levelInfo.level, title: levelInfo.title })
    setNextLevelPoints(levelInfo.nextLevel)
    const progress = levelInfo.nextLevel > 0 ? Math.min(100, (currentPoints / levelInfo.nextLevel) * 100) : 100
    setProgressToNextLevel(progress)
  }

  // Load user profile and data
  useEffect(() => {
    let preferences: UserProfile | null = null
    let needsRedirect = false

    const preferencesFromCookie = getCookie("travelPreferences")
    if (preferencesFromCookie) {
      try {
        preferences = JSON.parse(preferencesFromCookie as string)
        if (!preferences || !preferences.username) {
          needsRedirect = true
        }
      } catch (e) {
        console.error("Error parsing preferences from cookie:", e)
        needsRedirect = true
      }
    } else {
      const storedPreferences = localStorage.getItem("travelPreferences")
      if (storedPreferences) {
        try {
          preferences = JSON.parse(storedPreferences)
          if (!preferences || !preferences.username) {
            needsRedirect = true
          }
        } catch (e) {
          console.error("Error parsing preferences from localStorage:", e)
          needsRedirect = true
        }
      } else {
        needsRedirect = true
      }
    }

    if (needsRedirect || !preferences) {
      router.push("/preferences?from=/dashboard")
      return // Stop execution if redirecting
    }

    // Preferences are valid
    setUserProfile(preferences)
    fetchUserPoints(preferences.username!) // Fetch points using the username

    // Mock data (replace with actual API calls later)
    setRecentDestinations(["Bengaluru, Karnataka", "Mysuru, Karnataka", "Hampi, Karnataka"])
    setUpcomingTrips([
      { destination: "Jaipur, Rajasthan", dates: "Jan 15-20, 2027", status: "Confirmed" },
      { destination: "Munnar, Kerala", dates: "Feb 10-15, 2027", status: "Planning" },
    ])

    setLoading(false)
  }, [router])

  const fetchUserPoints = async (username: string) => {
    try {
      const response = await fetch(getApiUrl(`users/${username}`))
      if (response.ok) {
        const userData = await response.json()
        const fetchedPoints = userData.points || 0
        setPoints(fetchedPoints)
        calculateUserLevel(fetchedPoints) // Calculate level after fetching points
      } else {
        // Handle API error - maybe set default points or show error
        console.error("Failed to fetch user points, status:", response.status)
        setPoints(0) // Default to 0 on error
        calculateUserLevel(0)
      }
    } catch (error) {
      console.error("Error fetching user points:", error)
      setPoints(0) // Default to 0 on network error
      calculateUserLevel(0)
    }
  }

  const handleLogout = () => {
    // Clear user data from storage and cookies
    localStorage.removeItem("travelPreferences")
    deleteCookie("travelPreferences", { path: "/" })
    setUserProfile(null)
    setPoints(0)
    // Redirect to login or home page
    router.push("/") // Or your login page route
  }

  // Feature cards data
  const featureCards = [
    {
      title: "AI Travel Assistant",
      description: "Personalized travel planning and recommendations",
      icon: <MessageSquare className="h-8 w-8 text-emerald-700" />,
      color: "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200",
      textColor: "text-emerald-800",
      link: "/chatbot",
    },
    {
      title: "Destination Explorer",
      description: "Discover new places with cultural insights",
      icon: <Compass className="h-8 w-8 text-emerald-700" />,
      color: "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200",
      textColor: "text-emerald-800",
      link: "/travel-services",
      badge: "New",
    },
    {
      title: "Safety Map",
      description: "View community safety reports and heatmaps",
      icon: <Shield className="h-8 w-8 text-stone-700" />,
      color: "bg-gradient-to-br from-stone-50 to-stone-100 border-stone-200",
      textColor: "text-stone-800",
      link: "/safety",
    },
    {
      title: "Ticket Booking",
      description: "Book attraction tickets with dynamic pricing",
      icon: <Ticket className="h-8 w-8 text-green-700" />,
      color: "bg-gradient-to-br from-green-50 to-green-100 border-green-200",
      textColor: "text-green-800",
      link: "/tickets",
    },
    {
      title: "Cultural Memories",
      description: "Upload photos, earn points, track visits",
      icon: <Camera className="h-8 w-8 text-lime-700" />,
      color: "bg-gradient-to-br from-lime-50 to-lime-100 border-lime-200",
      textColor: "text-lime-800",
      link: "/memory",
    },
    {
      title: "Crowd Analyzer",
      description: "Check real-time crowd density at locations",
      icon: <Users className="h-8 w-8 text-emerald-700" />,
      color: "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200",
      textColor: "text-emerald-800",
      link: "/crowd-analyzer",
      badge: "Live Data",
    },
    {
      title: "Group Expense Splitter",
      description: "Manage shared travel expenses with your group",
      icon: <Users2 className="h-8 w-8 text-emerald-700" />,
      color: "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200",
      textColor: "text-emerald-800",
      link: "/split",
      badge: "New",
    },
    {
      title: "Native Chat",
      description: "Chat with locals and fellow travelers",
      icon: <MessageSquare className="h-8 w-8 text-emerald-700" />,
      color: "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200",
      textColor: "text-emerald-900",
      link: "/native",
    }
  ]

  if (loading || !userProfile) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-stone-50 to-emerald-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    )
  }

  const username = userProfile?.username ?? "Guest" // Use Guest as fallback

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-emerald-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-emerald-700" />
            <span className="font-semibold text-emerald-900">
              SafarSaathi
            </span>
          </Link>

          {/* Mobile menu button */}
          <button className="md:hidden text-emerald-800" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            <Menu className="h-6 w-6" />
          </button>

          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/destinations" className="text-emerald-800 hover:text-emerald-600 text-sm font-medium">
              Destinations
            </Link>
            <Link href="/experiences" className="text-emerald-800 hover:text-emerald-600 text-sm font-medium">
              Experiences
            </Link>
            <Link href="/about" className="text-emerald-800 hover:text-emerald-600 text-sm font-medium">
              About
            </Link>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push("/preferences")}
              className="text-emerald-700 border-emerald-200 hover:bg-emerald-50"
            >
              Preferences
            </Button>
            <Button size="sm" onClick={handleLogout} className="bg-emerald-700 hover:bg-emerald-800 text-white">
              Logout
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden bg-white border-b border-emerald-100 py-3"
          >
            <div className="container mx-auto px-4 flex flex-col space-y-3">
              <Link
                href="/destinations"
                className="text-emerald-800 hover:text-emerald-600 text-sm font-medium py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Destinations
              </Link>
              <Link
                href="/experiences"
                className="text-emerald-800 hover:text-emerald-600 text-sm font-medium py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Experiences
              </Link>
              <Link
                href="/about"
                className="text-emerald-800 hover:text-emerald-600 text-sm font-medium py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </Link>
              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    router.push("/preferences")
                    setMobileMenuOpen(false)
                  }}
                  className="text-emerald-700 border-emerald-200 hover:bg-emerald-50 flex-1"
                >
                  Preferences
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    handleLogout()
                    setMobileMenuOpen(false)
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white flex-1"
                >
                  Logout
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </header>

      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto"
        >
          {/* Welcome Section */}
          <Card className="shadow-lg overflow-hidden bg-white border border-emerald-200 mb-8">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {/* Left Side: User Info */}
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16 border-2 border-emerald-200">
                    <AvatarImage src={`https://api.dicebear.com/8.x/initials/svg?seed=${username}`} alt={username} />
                    <AvatarFallback>{username.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h1 className="text-2xl font-semibold text-stone-900">Welcome, {username}!</h1>
                    <p className="text-stone-700">Ready for your next cultural adventure?</p>
                  </div>
                </div>

                {/* Right Side: Points & Level */}
                <div className="w-full sm:w-auto mt-4 sm:mt-0">
                  <div className="bg-emerald-50 rounded-lg p-4 border border-emerald-100 text-center">
                    <div className="text-sm text-emerald-700 mb-1 font-medium">Your Points</div>
                    <div className="text-3xl font-bold text-emerald-800 mb-2 flex items-center justify-center gap-1">
                      <Star className="h-6 w-6 text-emerald-500 fill-emerald-500" />
                      {points}
                    </div>
                    <div className="text-xs text-emerald-700 mb-1">
                      {userLevel.title} (Level {userLevel.level})
                    </div>
                    <Progress value={progressToNextLevel} className="h-1.5 bg-emerald-200" />
                    {userLevel.level < 5 && (
                      <div className="text-xs text-emerald-600 mt-1">
                        {Math.max(0, nextLevelPoints - points)} points to Level {userLevel.level + 1}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for different views */}
          <Tabs defaultValue="features" className="mb-8">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 bg-white shadow-sm border border-emerald-200 rounded-lg">
              <TabsTrigger
                value="features"
                className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
              >
                <Landmark className="h-4 w-4 mr-2" /> Features
              </TabsTrigger>
              <TabsTrigger
                value="trips"
                className="data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
              >
                <Plane className="h-4 w-4 mr-2" /> Your Trips
              </TabsTrigger>
              <TabsTrigger
                value="stats"
                className="hidden md:flex data-[state=active]:bg-emerald-100 data-[state=active]:text-emerald-900"
              >
                <BarChart2 className="h-4 w-4 mr-2" /> Stats
              </TabsTrigger>
            </TabsList>

            {/* Features Tab */}
            <TabsContent value="features" className="mt-6">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {featureCards.map((feature, index) => (
                  <motion.div key={index} variants={itemVariants}>
                    <Link href={feature.link} legacyBehavior>
                      <a className="block h-full">
                        <Card
                          className={`shadow-sm hover:shadow-md transition-all duration-300 h-full flex flex-col border rounded-xl ${feature.color}`}
                        >
                          <CardHeader className="flex-shrink-0 pb-2">
                            <div className="flex justify-between items-start">
                              {feature.icon}
                              {feature.badge && (
                                <Badge variant="secondary" className="text-xs bg-white/70 rounded-full">
                                  {feature.badge}
                                </Badge>
                              )}
                            </div>
                          </CardHeader>
                          <CardContent className="flex-grow pt-2">
                            <CardTitle className={`text-lg font-semibold mb-1 ${feature.textColor}`}>
                              {feature.title}
                            </CardTitle>
                            <p className={`text-sm ${feature.textColor}/80`}>{feature.description}</p>
                          </CardContent>
                          <CardFooter className="pt-0">
                            <Button
                              variant="ghost"
                              size="sm"
                              className={`text-xs p-0 h-auto ${feature.textColor} hover:bg-black/5`}
                            >
                              Explore <ArrowRight className="h-3 w-3 ml-1" />
                            </Button>
                          </CardFooter>
                        </Card>
                      </a>
                    </Link>
                  </motion.div>
                ))}
                <motion.div variants={itemVariants}>
                  <Link href="/carbon-offset" legacyBehavior>
                    <a className="block h-full">
                      <Card className="hover:bg-muted/50">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                          <CardTitle className="text-sm font-medium">Carbon Offset</CardTitle>
                          <Leaf className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                          <div className="text-2xl font-bold">Track & Reduce</div>
                          <p className="text-xs text-muted-foreground">
                            Calculate and offset your travel carbon footprint
                          </p>
                        </CardContent>
                      </Card>
                    </a>
                  </Link>
                </motion.div>
              </motion.div>
            </TabsContent>

            <TabsContent value="trips" className="mt-6">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {/* Upcoming Trips */}
                <motion.div variants={itemVariants}>
                  <Card className="shadow-sm bg-white border border-emerald-200 overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-1"></div>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-lg text-emerald-800">
                        <Calendar className="h-5 w-5 text-emerald-600" /> Upcoming Trips
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {upcomingTrips.length > 0 ? (
                        <ul className="space-y-3">
                          {upcomingTrips.map((trip, index) => (
                            <li
                              key={index}
                              className="flex items-center justify-between p-3 bg-emerald-50 rounded-md border border-emerald-100 hover:bg-emerald-100 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <div className="bg-white p-2 rounded-full shadow-sm">
                                  <MapPin className="h-4 w-4 text-emerald-500" />
                                </div>
                                <div>
                                  <div className="font-medium text-emerald-800">{trip.destination}</div>
                                  <div className="text-xs text-emerald-600">{trip.dates}</div>
                                </div>
                              </div>
                              <Badge
                                variant={trip.status === "Confirmed" ? "default" : "outline"}
                                className={
                                  trip.status === "Confirmed"
                                    ? "bg-green-100 text-green-800 border-green-200"
                                    : "bg-emerald-100 text-emerald-800 border-emerald-200"
                                }
                              >
                                {trip.status}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-center py-6 bg-emerald-50 rounded-lg">
                          <Plane className="h-10 w-10 text-emerald-300 mx-auto mb-2" />
                          <p className="text-emerald-700 text-sm">No upcoming trips planned yet.</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Button
                        size="sm"
                        className="bg-emerald-700 hover:bg-emerald-800 text-white w-full"
                        onClick={() => router.push("/chatbot")}
                      >
                        <Plane className="h-4 w-4 mr-2" /> Plan a New Trip
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>

                {/* Recent Destinations */}
                <motion.div variants={itemVariants}>
                  <Card className="shadow-sm bg-white border border-emerald-200 overflow-hidden">
                    <div className="bg-gradient-to-r from-stone-500 to-stone-600 h-1"></div>
                    <CardHeader className="pb-2">
                      <CardTitle className="flex items-center gap-2 text-lg text-stone-800">
                        <Clock className="h-5 w-5 text-stone-600" /> Recent Destinations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {recentDestinations.length > 0 ? (
                        <ul className="space-y-2">
                          {recentDestinations.map((dest, index) => (
                            <li
                              key={index}
                              className="flex items-center gap-3 p-3 bg-stone-50 rounded-md border border-stone-100 hover:bg-stone-100 transition-colors"
                            >
                              <div className="bg-white p-2 rounded-full shadow-sm">
                                <MapPin className="h-4 w-4 text-stone-500" />
                              </div>
                              <span className="text-sm text-stone-800 font-medium">{dest}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-center py-6 bg-stone-50 rounded-lg">
                          <MapPin className="h-10 w-10 text-stone-300 mx-auto mb-2" />
                          <p className="text-stone-600 text-sm">No recent destinations logged.</p>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-stone-200 text-stone-700 hover:bg-stone-50"
                        onClick={() => router.push("/memory")}
                      >
                        <Camera className="h-4 w-4 mr-2" /> View Memories
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              </motion.div>
            </TabsContent>

            {/* Stats Tab */}
            <TabsContent value="stats" className="mt-6">
              <motion.div variants={containerVariants} initial="hidden" animate="visible">
                <Card className="shadow-sm bg-white border border-emerald-200 overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-1"></div>
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-lg text-emerald-800">
                      <Trophy className="h-5 w-5 text-emerald-600" /> Your Achievements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <motion.div
                        variants={itemVariants}
                        className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4 rounded-lg border border-emerald-200 shadow-sm text-center"
                      >
                        <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                          <Star className="h-6 w-6 text-emerald-500 fill-emerald-500" />
                        </div>
                        <div className="text-sm text-emerald-700 mb-1">Total Points</div>
                        <div className="text-2xl font-bold text-emerald-800">{points}</div>
                      </motion.div>

                      <motion.div
                        variants={itemVariants}
                        className="bg-gradient-to-br from-stone-50 to-stone-100 p-4 rounded-lg border border-stone-200 shadow-sm text-center"
                      >
                        <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                          <Trophy className="h-6 w-6 text-stone-500" />
                        </div>
                        <div className="text-sm text-stone-700 mb-1">Current Level</div>
                        <div className="text-xl font-bold text-stone-800">{userLevel.level}</div>
                        <div className="text-xs text-stone-600">{userLevel.title}</div>
                      </motion.div>

                      <motion.div
                        variants={itemVariants}
                        className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200 shadow-sm text-center"
                      >
                        <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                          <Camera className="h-6 w-6 text-green-500" />
                        </div>
                        <div className="text-sm text-green-700 mb-1">Memories</div>
                        <div className="text-2xl font-bold text-green-800">0</div>
                      </motion.div>

                      <motion.div
                        variants={itemVariants}
                        className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4 rounded-lg border border-emerald-200 shadow-sm text-center"
                      >
                        <div className="bg-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2 shadow-sm">
                          <Shield className="h-6 w-6 text-emerald-500" />
                        </div>
                        <div className="text-sm text-emerald-700 mb-1">Safety Reports</div>
                        <div className="text-2xl font-bold text-emerald-800">0</div>
                      </motion.div>
                    </div>

                    {/* Level Progress */}
                    <div className="mt-6 p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                      <h3 className="text-sm font-medium text-emerald-800 mb-3">Level Progress</h3>
                      <div className="relative pt-1">
                        <div className="flex mb-2 items-center justify-between">
                          <div>
                            <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-emerald-700 bg-emerald-200">
                              Level {userLevel.level}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-semibold inline-block text-emerald-700">
                              {progressToNextLevel}%
                            </span>
                          </div>
                        </div>
                        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-emerald-200">
                          <div
                            style={{ width: `${progressToNextLevel}%` }}
                            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-emerald-500 to-emerald-600"
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-emerald-700">
                          <span>0 pts</span>
                          <span>{nextLevelPoints} pts</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-emerald-200 py-8 mt-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <Link href="/" className="flex items-center mb-4 md:mb-0">
              <Globe className="h-5 w-5 text-emerald-700 mr-2" />
              <span className="text-lg font-semibold text-stone-800">SafarSaathi</span>
            </Link>
            <div className="text-stone-600 text-sm">© {new Date().getFullYear()} SafarSaathi. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
