import { useState } from 'react'
import { X, Loader2, User, Building2, Globe } from 'lucide-react'
import { supabase, Tenant } from '../../lib/supabase'
import { toast } from 'sonner@2.0.3'

interface ProfileSettingsModalProps {
  tenant: Tenant
  userEmail: string
  onClose: () => void
  onSuccess: () => void
}

export function ProfileSettingsModal({ tenant, userEmail, onClose, onSuccess }: ProfileSettingsModalProps) {
  const [companyName, setCompanyName] = useState(tenant.company_name || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Update tenant
      const { error: updateError } = await supabase
        .from('tenants')
        .update({
          company_name: companyName || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', tenant.id)

      if (updateError) throw updateError

      toast.success('Profile updated successfully!')
      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to update profile')
      toast.error(err.message || 'Failed to update profile')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <h2 className="text-gray-900">Profile Settings</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="space-y-6">
            {/* Account Info */}
            <div>
              <h3 className="text-gray-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-gray-600" />
                Account Information
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Email Address</div>
                <div className="text-gray-900">{userEmail}</div>
                <p className="text-xs text-gray-500 mt-2">
                  Your email address cannot be changed from this page
                </p>
              </div>
            </div>

            {/* Company Info */}
            <div>
              <h3 className="text-gray-900 mb-4 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-gray-600" />
                Company Information
              </h3>
              <div>
                <label className="block text-sm text-gray-700 mb-2">Company Name (Optional)</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Your Company Inc."
                />
              </div>
            </div>

            {/* Domain Settings - Read Only */}
            <div>
              <h3 className="text-gray-900 mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-gray-600" />
                Domain Settings
              </h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Your Subdomain</div>
                <div className="text-gray-900">{tenant.subdomain}.cloudqr.app</div>
                <p className="text-xs text-gray-500 mt-2">
                  Your subdomain cannot be changed
                </p>
              </div>
            </div>

            {/* Account Created */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm text-gray-600 mb-2">Account Created</div>
              <div className="text-gray-900">
                {new Date(tenant.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-center gap-3 pt-6 mt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-3 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
        </form>
      </div>
    </div>
  )
}
