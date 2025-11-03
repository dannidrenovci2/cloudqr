import { useState, useEffect } from 'react'
import { useLocation } from 'wouter'
import { supabase, QRCode as QRCodeType, Tenant, Campaign } from '../lib/supabase'
import { QRCodeList } from '../components/dashboard/QRCodeList'
import { CreateQRModal } from '../components/dashboard/CreateQRModal'
import { CreateCampaignModal } from '../components/dashboard/CreateCampaignModal'
import { EditCampaignModal } from '../components/dashboard/EditCampaignModal'
import { ProfileSettingsModal } from '../components/dashboard/ProfileSettingsModal'
import { DashboardHeader } from '../components/dashboard/DashboardHeader'
import { StatsCards } from '../components/dashboard/StatsCards'
import { CampaignSection } from '../components/dashboard/CampaignSection'
import { Plus, Folder } from 'lucide-react'
import { toast } from 'sonner@2.0.3'

export function Dashboard() {
  const [, setLocation] = useLocation()
  const [qrCodes, setQRCodes] = useState<QRCodeType[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [tenant, setTenant] = useState<Tenant | null>(null)
  const [userEmail, setUserEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [activeView, setActiveView] = useState<'campaigns' | 'qrcodes'>('campaigns')
  
  // Modals
  const [showCreateQRModal, setShowCreateQRModal] = useState(false)
  const [showCreateCampaignModal, setShowCreateCampaignModal] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      setLocation('/signin')
      return
    }

    setUserEmail(user.email || '')
    await loadTenant(user.id)
    await loadCampaigns(user.id)
    await loadQRCodes(user.id)
    setLoading(false)
  }

  const loadTenant = async (userId: string) => {
    const { data } = await supabase
      .from('tenants')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (data) {
      setTenant(data)
    }
  }

  const loadCampaigns = async (userId: string) => {
    // Get tenant first
    const { data: tenantData } = await supabase
      .from('tenants')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!tenantData) return

    const { data } = await supabase
      .from('campaigns')
      .select('*')
      .eq('tenant_id', tenantData.id)
      .order('created_at', { ascending: false })

    if (data) {
      setCampaigns(data)
    }
  }

  const loadQRCodes = async (userId: string) => {
    // Get tenant first
    const { data: tenantData } = await supabase
      .from('tenants')
      .select('id')
      .eq('user_id', userId)
      .single()

    if (!tenantData) return

    const { data } = await supabase
      .from('qr_codes')
      .select('*')
      .eq('tenant_id', tenantData.id)
      .order('created_at', { ascending: false })

    if (data) {
      setQRCodes(data)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setLocation('/signin')
  }

  const handleUpdateQRCode = async (id: string, updates: Partial<QRCodeType>) => {
    const { error } = await supabase
      .from('qr_codes')
      .update(updates)
      .eq('id', id)

    if (error) {
      console.error('Error updating QR code:', error)
      throw error
    }
  }

  const handleDeleteQRCode = async (id: string) => {
    const { error } = await supabase
      .from('qr_codes')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting QR code:', error)
      throw error
    }
  }

  const handleDeleteCampaign = async (campaignId: string) => {
    if (!confirm('Are you sure you want to delete this campaign? QR codes in this campaign will not be deleted, but will be moved to "All QR Codes".')) {
      return
    }

    try {
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', campaignId)

      if (error) throw error

      toast.success('Campaign deleted successfully')
      checkAuth()
    } catch (error) {
      console.error('Error deleting campaign:', error)
      toast.error('Failed to delete campaign')
    }
  }

  const handleCreateQRInCampaign = (campaignId: string) => {
    setSelectedCampaignId(campaignId)
    setShowCreateQRModal(true)
  }

  const getUncategorizedQRCodes = () => {
    return qrCodes.filter(qr => !qr.campaign_id)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader 
        tenant={tenant} 
        userEmail={userEmail}
        onSignOut={handleSignOut}
        onOpenSettings={() => setShowProfileModal(true)}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <StatsCards qrCodes={qrCodes} />

        {/* View Tabs */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveView('campaigns')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeView === 'campaigns'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Campaigns
            </button>
            <button
              onClick={() => setActiveView('qrcodes')}
              className={`px-4 py-2 rounded-lg transition-colors ${
                activeView === 'qrcodes'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              QR Codes
            </button>
          </div>

          <div className="flex gap-3">
            {activeView === 'campaigns' && (
              <button
                onClick={() => setShowCreateCampaignModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Folder className="w-5 h-5" />
                New Campaign
              </button>
            )}
            <button
              onClick={() => {
                setSelectedCampaignId(null)
                setShowCreateQRModal(true)
              }}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Create QR Code
            </button>
          </div>
        </div>

        {/* Content */}
        {activeView === 'campaigns' ? (
          <>
            {campaigns.length > 0 ? (
              <CampaignSection
                campaigns={campaigns}
                qrCodes={qrCodes}
                subdomain={tenant?.subdomain || ''}
                onCreateQR={handleCreateQRInCampaign}
                onEditCampaign={setEditingCampaign}
                onDeleteCampaign={handleDeleteCampaign}
                onRefresh={checkAuth}
                onUpdateQRCode={handleUpdateQRCode}
                onDeleteQRCode={handleDeleteQRCode}
              />
            ) : (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Folder className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-gray-900 mb-2">No campaigns yet</h3>
                <p className="text-gray-600 mb-6">
                  Organize your QR codes into campaigns for better management
                </p>
                <button
                  onClick={() => setShowCreateCampaignModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Folder className="w-5 h-5" />
                  Create First Campaign
                </button>
              </div>
            )}

            {/* Uncategorized QR Codes */}
            {getUncategorizedQRCodes().length > 0 && (
              <div className="mt-6">
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                  <div className="p-6 bg-gray-50 border-b border-gray-200">
                    <h3 className="text-gray-900">All QR Codes (Uncategorized)</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      QR codes not assigned to any campaign
                    </p>
                  </div>
                  <div className="p-6">
                    <QRCodeList
                      qrCodes={getUncategorizedQRCodes()}
                      subdomain={tenant?.subdomain || ''}
                      onRefresh={checkAuth}
                      onUpdateQRCode={handleUpdateQRCode}
                      onDeleteQRCode={handleDeleteQRCode}
                    />
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-6 bg-gray-50 border-b border-gray-200">
              <h3 className="text-gray-900">QR Codes</h3>
              <p className="text-sm text-gray-600 mt-1">
                Manage and track your dynamic QR codes
              </p>
            </div>
            <div className="p-6">
              {qrCodes.length > 0 ? (
                <QRCodeList
                  qrCodes={qrCodes}
                  subdomain={tenant?.subdomain || ''}
                  onRefresh={checkAuth}
                  onUpdateQRCode={handleUpdateQRCode}
                  onDeleteQRCode={handleDeleteQRCode}
                />
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">No QR codes yet</p>
                  <button
                    onClick={() => {
                      setSelectedCampaignId(null)
                      setShowCreateQRModal(true)
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Create First QR Code
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {showCreateQRModal && (
        <CreateQRModal
          tenantId={tenant?.id || ''}
          subdomain={tenant?.subdomain || ''}
          campaignId={selectedCampaignId}
          onClose={() => {
            setShowCreateQRModal(false)
            setSelectedCampaignId(null)
          }}
          onSuccess={() => {
            setShowCreateQRModal(false)
            setSelectedCampaignId(null)
            checkAuth()
          }}
        />
      )}

      {showCreateCampaignModal && (
        <CreateCampaignModal
          tenantId={tenant?.id || ''}
          onClose={() => setShowCreateCampaignModal(false)}
          onSuccess={() => {
            setShowCreateCampaignModal(false)
            checkAuth()
          }}
        />
      )}

      {editingCampaign && (
        <EditCampaignModal
          campaign={editingCampaign}
          onClose={() => setEditingCampaign(null)}
          onSuccess={() => {
            setEditingCampaign(null)
            checkAuth()
          }}
        />
      )}

      {showProfileModal && tenant && (
        <ProfileSettingsModal
          tenant={tenant}
          userEmail={userEmail}
          onClose={() => setShowProfileModal(false)}
          onSuccess={() => {
            setShowProfileModal(false)
            checkAuth()
          }}
        />
      )}
    </div>
  )
}
