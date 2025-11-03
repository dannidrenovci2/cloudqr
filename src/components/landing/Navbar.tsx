import { Link } from 'wouter'
import { QrCode } from 'lucide-react'

export function Navbar() {
  return (
    <nav className="border-b border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <QrCode className="w-8 h-8 text-blue-600" />
            <span className="text-gray-900">CloudQR</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-gray-900 transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-gray-600 hover:text-gray-900 transition-colors">
              Pricing
            </a>
            <a href="#contact" className="text-gray-600 hover:text-gray-900 transition-colors">
              Contact
            </a>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/signin" className="px-4 py-3 text-gray-600 hover:text-gray-900 transition-colors text-center">
              Sign In
            </Link>
            <Link href="/signup" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center">
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}
