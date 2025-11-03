import { useState } from 'react'
import { QRCode } from '../../lib/supabase'
import { ExternalLink, BarChart3, Copy, QrCode } from 'lucide-react'
import { EditQRModal } from './EditQRModal'
import { toast } from 'sonner@2.0.3'

interface QRCodeListProps {
  qrCodes: QRCode[]
  subdomain: string
  onRefresh: () => void
  onUpdateQRCode: (id: string, updates: Partial<QRCode>) => Promise<void>
  onDeleteQRCode: (id: string) => Promise<void>
}

export function QRCodeList({ qrCodes, subdomain, onRefresh, onUpdateQRCode, onDeleteQRCode }: QRCodeListProps) {
  const [editingQR, setEditingQR] = useState<QRCode | null>(null)

  const copyShortLink = (shortCode: string) => {
    const url = `https://${subdomain}.cloudqr.app/${shortCode}`
    navigator.clipboard.writeText(url)
    toast.success('Short link copied!')
  }

  const handleUpdate = async (id: string, updates: Partial<QRCode>) => {
    await onUpdateQRCode(id, updates)
    onRefresh()
  }

  const handleDelete = async (id: string) => {
    await onDeleteQRCode(id)
    onRefresh()
  }

  if (qrCodes.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
        <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-gray-900 mb-2">No QR Codes Yet</h3>
        <p className="text-gray-600 mb-6">
          Create your first dynamic QR code to get started
        </p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
              Name
            </th>
            <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
              Short Link
            </th>
            <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
              Target URL
            </th>
            <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
              Scans
            </th>
            <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {qrCodes.map((qr) => (
            <tr 
              key={qr.id} 
              className="hover:bg-gray-50 cursor-pointer"
              onClick={() => setEditingQR(qr)}
            >
              <td className="px-6 py-4">
                <div className="text-gray-900">{qr.name}</div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    {subdomain}.cloudqr.app/{qr.short_code}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      copyShortLink(qr.short_code)
                    }}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Copy link"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </td>
              <td className="px-6 py-4">
                <a
                  href={qr.target_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                >
                  <span className="truncate max-w-xs">{qr.target_url}</span>
                  <ExternalLink className="w-3 h-3 flex-shrink-0" />
                </a>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2 text-gray-900">
                  <BarChart3 className="w-4 h-4 text-gray-400" />
                  {qr.scan_count || 0}
                </div>
              </td>
              <td className="px-6 py-4">
                <span
                  className={`inline-flex px-2 py-1 text-xs rounded-full ${
                    qr.is_active
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {qr.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-6 py-4">
                <button 
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditingQR(qr)
                  }}
                  className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700 text-center"
                >
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Edit Modal */}
      {editingQR && (
        <EditQRModal
          qrCode={editingQR}
          subdomain={subdomain}
          onClose={() => setEditingQR(null)}
          onSave={(updates) => handleUpdate(editingQR.id, updates)}
          onDelete={() => handleDelete(editingQR.id)}
        />
      )}
    </div>
  )
}
