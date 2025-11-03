import { useState, useEffect } from 'react'
import { X, ExternalLink, Download, Loader2 } from 'lucide-react'
import { QRCode } from '../../lib/supabase'
import QRCodeStyling from 'qr-code-styling'
import { toast } from 'sonner@2.0.3'

interface EditQRModalProps {
  qrCode: QRCode
  subdomain: string
  onClose: () => void
  onSave: (updates: Partial<QRCode>) => Promise<void>
  onDelete: () => Promise<void>
}

export function EditQRModal({ qrCode, subdomain, onClose, onSave, onDelete }: EditQRModalProps) {
  const [name, setName] = useState(qrCode.name)
  const [targetUrl, setTargetUrl] = useState(qrCode.target_url)
  const [isActive, setIsActive] = useState(qrCode.is_active)
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [qrCodeInstance, setQrCodeInstance] = useState<QRCodeStyling | null>(null)

  const shortLink = `https://${subdomain}.cloudqr.app/${qrCode.short_code}`

  // Generate QR Code with saved styles (read-only)
  useEffect(() => {
    const qrCodeStyling = new QRCodeStyling({
      width: 300,
      height: 300,
      data: shortLink,
      dotsOptions: {
        color: qrCode.qr_color || '#2563eb',
        type: (qrCode.qr_dot_style as any) || 'rounded',
      },
      cornersSquareOptions: {
        color: qrCode.qr_color || '#2563eb',
        type: (qrCode.qr_corner_style as any) || 'extra-rounded',
      },
      cornersDotOptions: {
        color: qrCode.qr_color || '#2563eb',
      },
      backgroundOptions: {
        color: '#ffffff',
      },
      imageOptions: {
        crossOrigin: 'anonymous',
        margin: 4,
      },
    })

    setQrCodeInstance(qrCodeStyling)

    // Append QR code to container
    const container = document.getElementById('qr-code-container')
    if (container) {
      container.innerHTML = ''
      qrCodeStyling.append(container)
    }
  }, [shortLink, qrCode.qr_color, qrCode.qr_dot_style, qrCode.qr_corner_style])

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

  const handleSave = async () => {
    setLoading(true)
    try {
      // Normalize URL before saving
      const normalizedUrl = normalizeUrl(targetUrl)

      await onSave({
        name,
        target_url: normalizedUrl,
        is_active: isActive,
      })
      toast.success('QR code updated successfully!')
      onClose()
    } catch (error) {
      console.error('Error updating QR code:', error)
      toast.error('Failed to update QR code')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this QR code? This action cannot be undone.')) {
      return
    }

    setDeleting(true)
    try {
      await onDelete()
      toast.success('QR code deleted successfully')
      onClose()
    } catch (error) {
      console.error('Error deleting QR code:', error)
      toast.error('Failed to delete QR code')
    } finally {
      setDeleting(false)
    }
  }

  const handleDownloadPNG = () => {
    if (qrCodeInstance) {
      qrCodeInstance.download({
        name: `${qrCode.short_code}-qr-code`,
        extension: 'png',
      })
    }
  }

  const handleDownloadSVG = () => {
    if (qrCodeInstance) {
      qrCodeInstance.download({
        name: `${qrCode.short_code}-qr-code`,
        extension: 'svg',
      })
    }
  }

  const copyShortLink = () => {
    navigator.clipboard.writeText(shortLink)
    toast.success('Short link copied to clipboard!')
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h2 className="text-gray-900">Edit QR Code</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left: QR Code Preview */}
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-xl p-8 flex items-center justify-center">
                <div id="qr-code-container" className="w-[300px] h-[300px]"></div>
              </div>

              {/* Download Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleDownloadPNG}
                  type="button"
                  className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download PNG
                </button>
                <button
                  onClick={handleDownloadSVG}
                  type="button"
                  className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download SVG
                </button>
              </div>

              {/* Short Link */}
              <div className="bg-blue-50 rounded-lg p-4">
                <label className="block text-sm text-gray-700 mb-2">Short Link</label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 text-sm text-blue-600 bg-white px-3 py-2 rounded border border-blue-200 break-all">
                    {shortLink}
                  </code>
                  <button
                    onClick={copyShortLink}
                    type="button"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm whitespace-nowrap"
                  >
                    Copy
                  </button>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Total Scans</div>
                  <div className="text-2xl text-gray-900">{qrCode.scan_count || 0}</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-1">Status</div>
                  <div className="text-2xl">
                    {isActive ? (
                      <span className="text-green-600">Active</span>
                    ) : (
                      <span className="text-gray-600">Inactive</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Style Info (Read-only) */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-900">
                  💡 <strong>Note:</strong> QR code style cannot be changed after creation. The style you chose when creating this QR code is permanent.
                </p>
              </div>
            </div>

            {/* Right: Edit Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">QR Code Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g., Homepage, Product Page"
                  required
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">Target URL</label>
                <input
                  type="text"
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  onBlur={handleUrlBlur}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="example.com"
                  required
                />
                <p className="text-sm text-gray-500 mt-2">
                  https:// will be added automatically if not included
                </p>
              </div>

              {/* Test Target URL */}
              {targetUrl && (
                <a
                  href={targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
                >
                  <ExternalLink className="w-4 h-4" />
                  Test this URL
                </a>
              )}

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  id="is-active"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <label htmlFor="is-active" className="text-gray-900 cursor-pointer">
                    Active QR Code
                  </label>
                  <p className="text-sm text-gray-600">
                    {isActive
                      ? 'This QR code will redirect to the target URL'
                      : 'This QR code is disabled and will not redirect'}
                  </p>
                </div>
              </div>

              {/* Short Code (Read-only) */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">Short Code</label>
                <input
                  type="text"
                  value={qrCode.short_code}
                  disabled
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Short codes cannot be changed after creation
                </p>
              </div>

              {/* Created Date */}
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-2">Created</div>
                <div className="text-gray-900">
                  {new Date(qrCode.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>

              {/* Last Updated */}
              {qrCode.updated_at !== qrCode.created_at && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="text-sm text-gray-600 mb-2">Last Updated</div>
                  <div className="text-gray-900">
                    {new Date(qrCode.updated_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50 sticky bottom-0">
          <button
            onClick={handleDelete}
            type="button"
            disabled={deleting}
            className="px-4 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {deleting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete QR Code'
            )}
          </button>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              type="button"
              disabled={loading || deleting}
              className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              type="button"
              disabled={loading || deleting || !name || !targetUrl}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
