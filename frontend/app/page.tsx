"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DestinationGrid } from "@/components/destination-grid"
import { DESTINATIONS } from "@/lib/data/destinations"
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
      link: "/memory",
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
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-emerald-700" />
            <span className="font-semibold text-emerald-900">SafarSaathi</span>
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
            <Button
              size="sm"
              onClick={() => router.push("/dashboard")}
              className="bg-emerald-700 hover:bg-emerald-800 text-white"
            >
              Dashboard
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
                    router.push("/dashboard")
                    setMobileMenuOpen(false)
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white flex-1"
                >
                  Dashboard
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="mb-16 pt-4">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="order-2 md:order-1"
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
              className="bg-white rounded-2xl shadow-lg border border-emerald-200 overflow-hidden order-1 md:order-2"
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
                <Button className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1 h-auto rounded-full">
                  Hotel recommendations
                </Button>
                <Button className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs px-3 py-1 h-auto rounded-full">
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
            <h2 className="text-3xl font-bold text-stone-800 mb-3">Where in India Will You Go Next?</h2>
            <p className="text-stone-600 max-w-2xl mx-auto">
              From the Himalaya to the backwaters, start with these favourites
            </p>
          </div>

          <DestinationGrid destinations={DESTINATIONS.slice(0, 6)} />
          <div className="text-center mt-8">
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push("/destinations")}
              className="border-emerald-300 text-emerald-700 hover:bg-emerald-100 rounded-full px-8"
            >
              See all {DESTINATIONS.length} destinations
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

      {/* Footer */}
      <footer className="bg-white border-t border-emerald-200 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <Link href="/" className="flex items-center mb-4">
                <Globe className="h-6 w-6 text-emerald-700 mr-2" />
                <span className="text-xl font-bold text-stone-800">SafarSaathi</span>
              </Link>
              <p className="text-stone-600 text-sm mb-4">
                Discover the world with our AI-powered travel companion that makes every journey unforgettable.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-emerald-700 hover:text-emerald-600">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a href="#" className="text-emerald-700 hover:text-emerald-600">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-emerald-700 hover:text-emerald-600">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 01-1.153 1.772c-.247.636-.416 1.363-.465 2.427-.048 1.067-.06 1.407-.06 4.123v.08c0 2.643.012 2.987.06 4.043.049 1.064.218 1.791.465 2.427a4.902 4.902 0 011.153 1.772 4.902 4.902 0 011.772 1.153c.636.247 1.363.416 2.427.465 1.067.048 1.407.06 4.123.06h.08c2.643 0 2.987-.012 4.043-.06 1.064-.049 1.791-.218 2.427-.465a4.902 4.902 0 011.772-1.153 4.902 4.902 0 011.153-1.772c.247-.636.416-1.363.465-2.427.048-1.067.06-1.407.06-4.123v-.08c0-2.643-.012-2.987-.06-4.043-.049-1.064-.218-1.791-.465-2.427a4.902 4.902 0 01-1.153-1.772 4.902 4.902 0 01-1.772-1.153c-.636-.247-1.363-.416-2.427-.465-1.067-.048-1.407-.06-4.123-.06h-.08c-2.643 0-2.987.012-4.043.06-1.064.049-1.791.218-2.427.465a4.902 4.902 0 01-1.772 1.153 4.902 4.902 0 01-1.153 1.772c-.247.636-.416 1.363-.465 2.427-.048 1.067-.06 1.407-.06 4.123v.08c0 2.643.012 2.987.06 4.043.049 1.064.218 1.791.465 2.427a4.902 4.902 0 011.153 1.772 4.902 4.902 0 011.772 1.153c.636.247 1.363.416 2.427.465 1.067.048 1.407.06 4.123.06h.08c2.643 0 2.987-.012 4.043-.06 1.064-.049 1.791-.218 2.427-.465a4.902 4.902 0 011.772-1.153 4.902 4.902 0 011.153-1.772c.247-.636.416-1.363.465-2.427.048-1.067.06-1.407.06-4.123v-.08c0-2.643-.012-2.987-.06-4.043-.049-1.064-.218-1.791-.465-2.427a4.902 4.902 0 01-1.153-1.772 4.902 4.902 0 01-1.772-1.153c-.636-.247-1.363-.416-2.427-.465-1.067-.048-1.407-.06-4.123-.06h-.08c-2.643 0-2.987.012-4.043.06-1.064.049-1.791.218-2.427.465a4.902 4.902 0 01-1.772 1.153 4.902 4.902 0 01-1.153 1.772c-.247.636-.416 1.363-.465 2.427-.048 1.067-.06 1.407-.06 4.123v.08c0 2.643.012 2.987.06 4.043.049 1.064.218 1.791.465 2.427a4.902 4.902 0 011.153 1.772 4.902 4.902 0 011.772 1.153c.636.247 1.363.416 2.427.465 1.067.048 1.407.06 4.123.06h.08c2.643 0 2.987-.012 4.043-.06 1.064-.049 1.791-.218 2.427-.465a4.902 4.902 0 011.772-1.153 4.902 4.902 0 011.153-1.772c.247-.636.416-1.363.465-2.427.048-1.067.06-1.407.06-4.123v-.08c0-2.643-.012-2.987-.06-4.043-.049-1.064-.218-1.791-.465-2.427a4.902 4.902 0 01-1.153-1.772 4.902 4.902 0 01-1.772-1.153c-.636-.247-1.363-.416-2.427-.465-1.024-.047-1.379-.06-3.808-.06v-.63z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-stone-800 uppercase tracking-wider mb-4">Explore</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/destinations" className="text-stone-600 hover:text-emerald-700">
                    Destinations
                  </Link>
                </li>
                <li>
                  <Link href="/experiences" className="text-stone-600 hover:text-emerald-700">
                    Experiences
                  </Link>
                </li>
                <li>
                  <Link href="/tickets" className="text-stone-600 hover:text-emerald-700">
                    Tickets
                  </Link>
                </li>
                <li>
                  <Link href="/safety" className="text-stone-600 hover:text-emerald-700">
                    Safety Maps
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-stone-800 uppercase tracking-wider mb-4">Company</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/about" className="text-stone-600 hover:text-emerald-700">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="text-stone-600 hover:text-emerald-700">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-stone-600 hover:text-emerald-700">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-stone-600 hover:text-emerald-700">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-stone-800 uppercase tracking-wider mb-4">Legal</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/privacy" className="text-stone-600 hover:text-emerald-700">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-stone-600 hover:text-emerald-700">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/cookies" className="text-stone-600 hover:text-emerald-700">
                    Cookie Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-emerald-100 text-center text-stone-600 text-sm">
            © {new Date().getFullYear()} SafarSaathi. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
