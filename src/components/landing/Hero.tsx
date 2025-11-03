import { Link } from 'wouter'
import { QrCode, Zap, BarChart3 } from 'lucide-react'

export function Hero() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="text-center">
          <h1 className="text-gray-900 mb-6">
            Dynamic QR Codes for Modern Businesses
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Create, manage, and track QR codes with your own branded subdomain. 
            Perfect for marketing campaigns, product packaging, and event management.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/signup" className="px-8 py-5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors text-center">
              Start Free Trial
            </Link>
            <a href="#features" className="px-8 py-5 border-2 border-gray-300 text-gray-700 rounded-xl hover:border-gray-400 transition-colors text-center">
              Learn More
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="p-6 bg-white rounded-xl border border-gray-200">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <QrCode className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Custom Subdomains</h3>
              <p className="text-gray-600">
                Get your own branded short links like yourcompany.cloudqr.app
              </p>
            </div>

            <div className="p-6 bg-white rounded-xl border border-gray-200">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Dynamic Updates</h3>
              <p className="text-gray-600">
                Change destination URLs anytime without reprinting QR codes
              </p>
            </div>

            <div className="p-6 bg-white rounded-xl border border-gray-200">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-gray-900 mb-2">Real-Time Analytics</h3>
              <p className="text-gray-600">
                Track scans, locations, and engagement metrics in real-time
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
