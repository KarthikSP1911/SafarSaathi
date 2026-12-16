"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DestinationGrid } from "@/components/destination-grid"
import { DESTINATIONS, isGoodIn } from "@/lib/data/destinations"
import {
  MessageSquare,
  MapPin,
  Shield,
  Ticket,
  Users,
  ArrowRight,
  Camera,
  Compass,
  Menu,
  Globe,
} from "lucide-react"

export default function HomePage() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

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

  const chatMessages = [
    {
      sender: "assistant",
      message: "Hi there! I'm your travel assistant. Where would you like to explore today?",
    },
    {
      sender: "user",
      message: "I want to visit Rajasthan next month. What should I see?",
    },
    {
      sender: "assistant",
      message:
        "Great choice! Start in Jaipur with Amber Palace and Hawa Mahal, then head to Udaipur's lakes and the dunes of Jaisalmer. Would you like hotel suggestions?",
    },
  ]

  // Feature cards data
  const featureCards = [
    {
      title: "AI Travel Assistant",
      description: "Get personalized recommendations and instant answers",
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
      link: "/destinations",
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
      link: "/memories",
    },
    {
      title: "Travel Passport",
      description: "Stamp the places you visit and climb from First Steps to Bharat Yatri",
      icon: <Compass className="h-8 w-8 text-emerald-700" />,
      color: "bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200",
      textColor: "text-emerald-800",
      link: "/destinations",
      badge: "New",
    },
    {
      title: "Monument Camera",
      description: "Point your camera at a monument to hear its story",
      icon: <Camera className="h-8 w-8 text-teal-700" />,
      color: "bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200",
      textColor: "text-teal-800",
      link: "/ar",
    },
    {
      title: "Greener Travel",
      description: "See the carbon footprint of your trip and choose a lighter way",
      icon: <Compass className="h-8 w-8 text-lime-700" />,
      color: "bg-gradient-to-br from-lime-50 to-lime-100 border-lime-200",
      textColor: "text-lime-800",
      link: "/carbon-offset",
    },
    {
      title: "Crowd Analyzer",
      description: "Check real-time crowd density at locations",
      icon: <Users className="h-8 w-8 text-teal-700" />,
      color: "bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200",
      textColor: "text-teal-800",
      link: "/crowd-analyzer",
      badge: "Live Data",
    },
  ]

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 to-emerald-50">

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="mb-16 pt-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="min-w-0"
            >
              <Badge className="mb-4 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-none">Discover India</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-stone-800 mb-4 leading-tight">
                Travel India, <span className="text-emerald-700">Your Way</span>
              </h1>
              <p className="text-lg text-stone-600 mb-6 max-w-xl">
                Royal palaces, sacred temples, mountain valleys and quiet backwaters. Plan your trip with a travel
                companion that helps you book, stay safe and tread lightly.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  size="lg"
                  onClick={() => router.push("/destinations")}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-full px-8"
                >
                  Start Exploring
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => router.push("/preferences")}
                  className="border-emerald-300 text-emerald-700 hover:bg-emerald-100 rounded-full px-8"
                >
                  Set Preferences
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg border border-emerald-200 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-3 border-b border-emerald-200 flex items-center">
                <div className="flex space-x-1.5 ml-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-lime-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400"></div>
                </div>
                <div className="text-emerald-800 mx-auto pr-6 text-sm font-medium">Travel Companion</div>
              </div>

              <div className="p-4 space-y-4">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`${
                      msg.sender === "assistant" ? "bg-emerald-50 text-stone-800" : "bg-emerald-600 text-white"
                    } p-3 rounded-2xl max-w-[80%] ${msg.sender === "assistant" ? "mr-auto" : "ml-auto"}`}
                  >
                    {msg.message}
                  </div>
                ))}
              </div>

              <div className="flex gap-2 p-4 border-t border-emerald-100">
                <Button onClick={() => router.push("/chatbot")} className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1 h-auto rounded-full">
                  Hotel recommendations
                </Button>
                <Button onClick={() => router.push("/chatbot")} className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1 h-auto rounded-full">
                  Things to do
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <Badge className="mb-2 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-none">Features</Badge>
            <h2 className="text-3xl font-bold text-stone-800 mb-3">Discover Your Perfect Adventure</h2>
            <p className="text-stone-600 max-w-2xl mx-auto">
              Our intelligent travel companion helps you create unforgettable journeys with these thoughtfully designed
              features
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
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
          </motion.div>
        </section>

        {/* Popular Destinations Section */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <Badge className="mb-2 bg-lime-100 text-lime-800 hover:bg-lime-200 border-none">Incredible Places</Badge>
            <h2 className="text-3xl font-bold text-stone-800 mb-3">Great to Visit This Month</h2>
            <p className="text-stone-600 max-w-2xl mx-auto">
              Picked by season, so you arrive when each place is at its best
            </p>
          </div>

          <DestinationGrid
            destinations={DESTINATIONS.filter((d) => !d.city && isGoodIn(d, new Date().getMonth())).slice(0, 6)}
           />
          <div className="text-center mt-8">
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push("/destinations")}
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-100 rounded-full px-8"
            >
              See all destinations
            </Button>
          </div>
        </section>

        {/* Bengaluru */}
        <section className="mb-16">
          <div className="text-center mb-10">
            <Badge className="mb-2 bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-none">Namma Bengaluru</Badge>
            <h2 className="text-3xl font-bold text-stone-800 mb-3">Explore Bengaluru</h2>
            <p className="text-stone-600 max-w-2xl mx-auto">Gardens, palaces and sunrise hills in the Garden City</p>
          </div>
          <DestinationGrid destinations={DESTINATIONS.filter((destination) => destination.city === "Bengaluru")} />
        </section>

        {/* Call to Action */}
        <section className="mb-16">
          <Card className="bg-gradient-to-r from-emerald-600 to-emerald-700 border-none shadow-lg overflow-hidden rounded-2xl">
            <CardContent className="p-8 md:p-12">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="text-center"
              >
                <h2 className="text-3xl font-bold mb-4 text-white">Ready for your next adventure?</h2>
                <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
                  Our AI travel companion is available 24/7 to help you discover new destinations, find hidden gems, and
                  create unforgettable memories.
                </p>
                <Button
                  size="lg"
                  onClick={() => router.push("/dashboard")}
                  className="bg-white text-emerald-700 hover:bg-white/90 rounded-full px-8"
                >
                  Start Your Journey
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        </section>

      </div>

    </div>
  )
}
