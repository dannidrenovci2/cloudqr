import { QrCode, LogOut, Settings, User } from 'lucide-react'
import { Tenant } from '../../lib/supabase'

interface DashboardHeaderProps {
  tenant: Tenant | null
  userEmail: string
  onSignOut: () => void
  onOpenSettings: () => void
}

export function DashboardHeader({ tenant, userEmail, onSignOut, onOpenSettings }: DashboardHeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <QrCode className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-gray-900">Interactive QR</div>
              {tenant && (
                <div className="text-xs text-gray-500">
                  {tenant.subdomain}.cloudqr.app
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 mr-4">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">{userEmail}</span>
            </div>
            <button 
              onClick={onOpenSettings}
              className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
            <button
              onClick={onSignOut}
              className="flex items-center justify-center gap-2 px-5 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
