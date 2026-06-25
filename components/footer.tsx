import Link from "next/link"
import { Mail, Phone, MapPin, Linkedin, Twitter, Facebook } from "lucide-react"
import Image from "next/image"

export default function Footer() {
  return (
    <footer className="bg-accent text-accent-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Image src="/logo.png" alt="SEON Logo" width={320} height={240} className="h-10 w-auto sacel-150 " />
            <p className="text-sm opacity-90">Grow With Power</p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-mono font-bold mb-4">Products</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>
                <Link
                  href="/products?category=solar"
                  className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer"
                >
                  Solar Products
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=ups"
                  className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer"
                >
                  UPS Systems
                </Link>
              </li>
              <li>
                <Link
                  href="/products?category=industrial"
                  className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer"
                >
                  Industrial UPS
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-mono font-bold mb-4">Company</h4>
            <ul className="space-y-2 text-sm opacity-80">
              <li>
                <Link href="/about" className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/support"
                  className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer"
                >
                  Support
                </Link>
              </li>
              <li>
                <Link
                  href="/partner"
                  className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer"
                >
                  Become Partner
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono font-bold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm opacity-80">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <a
                  href="tel:+911140505050"
                  className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer"
                >
                  +91 (11) 4050-5050
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <a
                  href="mailto:hello@seon.in"
                  className="hover:opacity-100 transition-opacity pointer-events-auto cursor-pointer"
                >
                  hello@seon.in
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>New Delhi, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Social & Copyright */}
        <div className="border-t border-accent-foreground/20 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-sm opacity-80">© 2025 SEON Energy Systems. Grow With Power.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            {[Linkedin, Twitter, Facebook].map((Icon, i) => (
              <button
                key={i}
                className="p-2 hover:bg-accent-foreground/10 rounded-lg transition-all duration-300 pointer-events-auto cursor-pointer"
              >
                <Icon className="w-5 h-5" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
