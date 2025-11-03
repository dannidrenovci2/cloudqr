import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { X, Link as LinkIcon } from 'lucide-react'
import QRCodeStyling from 'qr-code-styling'
import { toast } from 'sonner@2.0.3'

interface CreateQRModalProps {
  tenantId: string
  subdomain: string
  campaignId?: string | null
  onClose: () => void
  onSuccess: () => void
}

type DotStyle = 'rounded' | 'square' | 'dots' | 'classy' | 'classy-rounded'
type CornerStyle = 'square' | 'extra-rounded' | 'dot'

const colorPresets = [
  { name: 'Blue', value: '#2563eb' },
  { name: 'Purple', value: '#7c3aed' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Green', value: '#059669' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Red', value: '#dc2626' },
  { name: 'Black', value: '#000000' },
  { name: 'Gray', value: '#6b7280' },
]

const dotStyles: { value: DotStyle; label: string }[] = [
  { value: 'rounded', label: 'Rounded' },
  { value: 'square', label: 'Square' },
  { value: 'dots', label: 'Dots' },
  { value: 'classy', label: 'Classy' },
  { value: 'classy-rounded', label: 'Classy Rounded' },
]

const cornerStyles: { value: CornerStyle; label: string }[] = [
  { value: 'extra-rounded', label: 'Rounded' },
  { value: 'square', label: 'Square' },
  { value: 'dot', label: 'Dot' },
]

export function CreateQRModal({ tenantId, subdomain, campaignId, onClose, onSuccess }: CreateQRModalProps) {
  const [name, setName] = useState('')
  const [targetUrl, setTargetUrl] = useState('')
  const [qrColor, setQrColor] = useState('#2563eb')
  const [customColor, setCustomColor] = useState('#2563eb')
  const [dotStyle, setDotStyle] = useState<DotStyle>('rounded')
  const [cornerStyle, setCornerStyle] = useState<CornerStyle>('extra-rounded')
  const [activeTab, setActiveTab] = useState<'color' | 'dots' | 'corners'>('color')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [qrCodeInstance, setQrCodeInstance] = useState<QRCodeStyling | null>(null)
  const [shortCode, setShortCode] = useState('')

  const generateShortCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase()
  }

  // Generate short code on mount
  useEffect(() => {
    setShortCode(generateShortCode())
  }, [])

  const previewUrl = `https://${subdomain}.cloudqr.app/${shortCode || 'PREVIEW'}`

  // Generate/Update QR Code
  useEffect(() => {
    const qrCode = new QRCodeStyling({
      width: 280,
      height: 280,
      data: previewUrl,
      dotsOptions: {
        color: qrColor,
        type: dotStyle,
      },
      cornersSquareOptions: {
        color: qrColor,
        type: cornerStyle,
      },
      cornersDotOptions: {
        color: qrColor,
      },
      backgroundOptions: {
        color: '#ffffff',
      },
      imageOptions: {
        crossOrigin: 'anonymous',
        margin: 4,
      },
    })

    setQrCodeInstance(qrCode)

    // Append QR code to container
    const container = document.getElementById('qr-preview-container')
    if (container) {
      container.innerHTML = ''
      qrCode.append(container)
    }
  }, [previewUrl, qrColor, dotStyle, cornerStyle])

  const normalizeUrl = (url: string): string => {
    // Trim whitespace
    const trimmed = url.trim()
    
    // If empty, return as is
    if (!trimmed) return trimmed
    
    // If it already has a protocol, return as is
    if (trimmed.match(/^https?:\/\//i)) {
      return trimmed
    }
    
    // Otherwise, add https://
    return `https://${trimmed}`
  }

  const handleUrlBlur = () => {
    setTargetUrl(normalizeUrl(targetUrl))
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Normalize URL before saving
      const normalizedUrl = normalizeUrl(targetUrl)

      const { error: insertError } = await supabase
        .from('qr_codes')
        .insert({
          tenant_id: tenantId,
          campaign_id: campaignId || null,
          short_code: shortCode,
          name,
          target_url: normalizedUrl,
          is_active: true,
          qr_color: qrColor,
          qr_dot_style: dotStyle,
          qr_corner_style: cornerStyle,
        })

      if (insertError) throw insertError

      toast.success('QR code created successfully!')
      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to create QR code')
      toast.error('Failed to create QR code')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-gray-900">Create QR Code</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate}>
          <div className="p-6">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Left: QR Code Preview & Styling */}
              <div className="space-y-4">
                {/* QR Code Preview */}
                <div className="bg-gray-50 rounded-xl p-8 flex items-center justify-center">
                  <div id="qr-preview-container" className="w-[280px] h-[280px]"></div>
                </div>

                {/* Preview URL */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-xs text-gray-600 mb-1">Preview URL</p>
                  <code className="text-sm text-blue-600 break-all">{previewUrl}</code>
                </div>

                {/* Style Tabs */}
                <div>
                  <div className="flex gap-2 mb-4 border-b border-gray-200">
                    <button
                      type="button"
                      onClick={() => setActiveTab('color')}
                      className={`px-4 py-2 transition-colors ${
                        activeTab === 'color'
                          ? 'text-blue-600 border-b-2 border-blue-600'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Color
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('dots')}
                      className={`px-4 py-2 transition-colors ${
                        activeTab === 'dots'
                          ? 'text-blue-600 border-b-2 border-blue-600'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Dots
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('corners')}
                      className={`px-4 py-2 transition-colors ${
                        activeTab === 'corners'
                          ? 'text-blue-600 border-b-2 border-blue-600'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      Corners
                    </button>
                  </div>

                  {/* Color Tab */}
                  {activeTab === 'color' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-4 gap-2">
                        {colorPresets.map((preset) => (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => setQrColor(preset.value)}
                            className={`h-12 rounded-lg border-2 transition-all ${
                              qrColor === preset.value
                                ? 'border-blue-600 scale-105 shadow-md'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            style={{ backgroundColor: preset.value }}
                            title={preset.name}
                          />
                        ))}
                      </div>

                      {/* Custom Color Picker */}
                      <div>
                        <label className="block text-sm text-gray-700 mb-2">Custom Color</label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={customColor}
                            onChange={(e) => setCustomColor(e.target.value)}
                            className="h-12 w-20 rounded-lg border border-gray-300 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => setQrColor(customColor)}
                            className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                          >
                            Apply Custom Color
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Dots Tab */}
                  {activeTab === 'dots' && (
                    <div className="space-y-2">
                      {dotStyles.map((style) => (
                        <button
                          key={style.value}
                          type="button"
                          onClick={() => setDotStyle(style.value)}
                          className={`w-full px-4 py-3 rounded-lg border-2 transition-all text-left ${
                            dotStyle === style.value
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Corners Tab */}
                  {activeTab === 'corners' && (
                    <div className="space-y-2">
                      {cornerStyles.map((style) => (
                        <button
                          key={style.value}
                          type="button"
                          onClick={() => setCornerStyle(style.value)}
                          className={`w-full px-4 py-3 rounded-lg border-2 transition-all text-left ${
                            cornerStyle === style.value
                              ? 'border-blue-600 bg-blue-50 text-blue-700'
                              : 'border-gray-200 hover:border-gray-300 text-gray-700'
                          }`}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Form Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-2">QR Code Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Summer Campaign 2024"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-700 mb-2">Target URL</label>
                  <div className="relative">
                    <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      onBlur={handleUrlBlur}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="example.com/landing-page"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    https:// will be added automatically if not included
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">
                    Your QR code will be accessible at:
                    <br />
                    <span className="font-mono">{subdomain}.cloudqr.app/{shortCode}</span>
                  </p>
                </div>

                {/* Style Summary */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                  <p className="text-sm text-gray-700">Current Style:</p>
                  <div className="flex items-center gap-2 text-xs text-gray-600">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-6 h-6 rounded border border-gray-300"
                        style={{ backgroundColor: qrColor }}
                      />
                      <span>Color</span>
                    </div>
                    <span className="text-gray-400">•</span>
                    <span>{dotStyles.find(s => s.value === dotStyle)?.label} dots</span>
                    <span className="text-gray-400">•</span>
                    <span>{cornerStyles.find(s => s.value === cornerStyle)?.label} corners</span>
                  </div>
                </div>

                {/* Help Text */}
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-900">
                    💡 <strong>Tip:</strong> You can customize your QR code style using the tabs on the left. Changes are reflected in real-time!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50 sticky bottom-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition-colors text-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name || !targetUrl}
              className="flex-1 px-4 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-center"
            >
              {loading ? 'Creating...' : 'Create QR Code'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
