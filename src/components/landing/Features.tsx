import { Link2, Shield, Globe, Smartphone, Download, LineChart } from 'lucide-react'

export function Features() {
  const features = [
    {
      icon: Link2,
      title: 'Branded Short Links',
      description: 'Custom subdomain for all your QR codes with professional short URLs',
      color: 'blue'
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with 99.9% uptime guarantee',
      color: 'green'
    },
    {
      icon: Globe,
      title: 'Global CDN',
      description: 'Lightning-fast redirects powered by Cloudflare edge network',
      color: 'purple'
    },
    {
      icon: Smartphone,
      title: 'Mobile Optimized',
      description: 'Perfect scanning experience on all devices and QR readers',
      color: 'orange'
    },
    {
      icon: Download,
      title: 'Multiple Formats',
      description: 'Download QR codes in PNG, SVG, or PDF for any use case',
      color: 'pink'
    },
    {
      icon: LineChart,
      title: 'Advanced Analytics',
      description: 'Track scan locations, devices, and time-based trends',
      color: 'indigo'
    }
  ]

  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    pink: 'bg-pink-100 text-pink-600',
    indigo: 'bg-indigo-100 text-indigo-600'
  }

  return (
    <div id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-gray-900 mb-4">Everything You Need</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Powerful features designed for businesses of all sizes
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="p-6 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
                <div className={`w-12 h-12 ${colorClasses[feature.color as keyof typeof colorClasses]} rounded-lg flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
