import { Check } from 'lucide-react'

export function Pricing() {
  const plans = [
    {
      name: 'Starter',
      price: '$9',
      period: '/month',
      description: 'Perfect for individuals and small projects',
      features: [
        '100 QR codes',
        '10,000 scans/month',
        'Custom subdomain',
        'Basic analytics',
        'PNG & SVG export',
        'Email support'
      ],
      cta: 'Start Free Trial',
      highlighted: false
    },
    {
      name: 'Professional',
      price: '$29',
      period: '/month',
      description: 'Best for growing businesses',
      features: [
        'Unlimited QR codes',
        'Unlimited scans',
        'Custom subdomain',
        'Advanced analytics',
        'All export formats',
        'Priority support',
        'Team collaboration',
        'API access'
      ],
      cta: 'Start Free Trial',
      highlighted: true
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      period: '',
      description: 'For large organizations',
      features: [
        'Everything in Professional',
        'Multiple subdomains',
        'White-label solution',
        'Dedicated account manager',
        'Custom integrations',
        'SLA guarantee',
        '24/7 phone support'
      ],
      cta: 'Contact Sales',
      highlighted: false
    }
  ]

  return (
    <div id="pricing" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-gray-900 mb-4">Simple, Transparent Pricing</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Start free, upgrade when you're ready. No hidden fees.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`p-8 rounded-2xl ${
                plan.highlighted
                  ? 'bg-blue-600 text-white border-2 border-blue-600 shadow-xl scale-105'
                  : 'bg-white border border-gray-200'
              }`}
            >
              <h3 className={plan.highlighted ? 'text-white' : 'text-gray-900'}>
                {plan.name}
              </h3>
              <div className="mt-4 mb-2">
                <span className="text-4xl">{plan.price}</span>
                <span className={plan.highlighted ? 'text-blue-100' : 'text-gray-600'}>
                  {plan.period}
                </span>
              </div>
              <p className={`mb-6 ${plan.highlighted ? 'text-blue-100' : 'text-gray-600'}`}>
                {plan.description}
              </p>

              <button
                className={`w-full py-4 rounded-lg mb-8 transition-colors text-center ${
                  plan.highlighted
                    ? 'bg-white text-blue-600 hover:bg-gray-100'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {plan.cta}
              </button>

              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 flex-shrink-0 ${plan.highlighted ? 'text-white' : 'text-blue-600'}`} />
                    <span className={plan.highlighted ? 'text-blue-50' : 'text-gray-600'}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="text-center text-gray-600 mt-12">
          All plans include a 14-day free trial. No credit card required.
        </p>
      </div>
    </div>
  )
}
