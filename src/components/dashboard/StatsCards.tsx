import { QrCode, TrendingUp, Zap, BarChart3 } from 'lucide-react'
import { QRCode } from '../../lib/supabase'

interface StatsCardsProps {
  qrCodes: QRCode[]
}

export function StatsCards({ qrCodes }: StatsCardsProps) {
  // Calculate stats
  const totalQRCodes = qrCodes.length
  const totalScans = qrCodes.reduce((sum, qr) => sum + (qr.scan_count || 0), 0)
  
  // Find most scanned QR code
  const mostScanned = qrCodes.reduce((max, qr) => 
    (qr.scan_count || 0) > (max?.scan_count || 0) ? qr : max
  , qrCodes[0])
  
  const avgScansPerQR = totalQRCodes > 0 ? Math.round(totalScans / totalQRCodes) : 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {/* Total QR Codes */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm text-gray-600 mb-2">Total QR Codes</div>
            <div className="text-3xl text-gray-900">{totalQRCodes}</div>
          </div>
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <QrCode className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Total Scans */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm text-gray-600 mb-2">Total Scans</div>
            <div className="text-3xl text-gray-900">{totalScans}</div>
          </div>
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>

      {/* Most Scanned */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="text-sm text-gray-600 mb-2">Most Scanned</div>
            {mostScanned ? (
              <>
                <div className="text-lg text-gray-900 truncate">{mostScanned.name}</div>
                <div className="text-sm text-gray-500">{mostScanned.scan_count || 0} scans</div>
              </>
            ) : (
              <div className="text-lg text-gray-400">No scans yet</div>
            )}
          </div>
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0 ml-4">
            <Zap className="w-6 h-6 text-purple-600" />
          </div>
        </div>
      </div>

      {/* Avg Scans/QR */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm text-gray-600 mb-2">Avg Scans/QR</div>
            <div className="text-3xl text-gray-900">{avgScansPerQR}</div>
          </div>
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-orange-600" />
          </div>
        </div>
      </div>
    </div>
  )
}
