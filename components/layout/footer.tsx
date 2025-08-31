import Link from "next/link"
import { Film, Mail, Phone, MapPin } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-card border-t mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <Film className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">CinemaBook</span>
            </Link>
            <p className="text-sm text-muted-foreground text-pretty">
              Your premier destination for booking movie tickets online. Experience cinema like never before.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold">Quick Links</h3>
            <div className="space-y-2 text-sm">
              <Link href="/" className="block hover:text-primary transition-colors">
                Browse Movies
              </Link>
              <Link href="/bookings" className="block hover:text-primary transition-colors">
                My Bookings
              </Link>
              <Link href="/profile" className="block hover:text-primary transition-colors">
                Profile
              </Link>
            </div>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="font-semibold">Support</h3>
            <div className="space-y-2 text-sm">
              <Link href="#" className="block hover:text-primary transition-colors">
                Help Center
              </Link>
              <Link href="#" className="block hover:text-primary transition-colors">
                Terms of Service
              </Link>
              <Link href="#" className="block hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link href="#" className="block hover:text-primary transition-colors">
                Refund Policy
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold">Contact</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>support@cinemabook.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>123 Cinema Street, Movie City</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 CinemaBook. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
