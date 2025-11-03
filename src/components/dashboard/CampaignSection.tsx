import { useState } from 'react'
import { Folder, Plus, MoreVertical, Edit2, Trash2, ChevronDown, ChevronRight } from 'lucide-react'
import { Campaign, QRCode } from '../../lib/supabase'
import { QRCodeList } from './QRCodeList'

interface CampaignSectionProps {
  campaigns: Campaign[]
  qrCodes: QRCode[]
  subdomain: string
  onCreateQR: (campaignId: string) => void
  onEditCampaign: (campaign: Campaign) => void
  onDeleteCampaign: (campaignId: string) => void
  onRefresh: () => void
  onUpdateQRCode: (id: string, updates: Partial<QRCode>) => Promise<void>
  onDeleteQRCode: (id: string) => Promise<void>
}

export function CampaignSection({
  campaigns,
  qrCodes,
  subdomain,
  onCreateQR,
  onEditCampaign,
  onDeleteCampaign,
  onRefresh,
  onUpdateQRCode,
  onDeleteQRCode,
}: CampaignSectionProps) {
  const [expandedCampaigns, setExpandedCampaigns] = useState<Set<string>>(new Set())
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  const toggleCampaign = (campaignId: string) => {
    const newExpanded = new Set(expandedCampaigns)
    if (newExpanded.has(campaignId)) {
      newExpanded.delete(campaignId)
    } else {
      newExpanded.add(campaignId)
    }
    setExpandedCampaigns(newExpanded)
  }

  const getCampaignQRCodes = (campaignId: string) => {
    return qrCodes.filter(qr => qr.campaign_id === campaignId)
  }

  const getCampaignStats = (campaignId: string) => {
    const campaignQRs = getCampaignQRCodes(campaignId)
    const totalScans = campaignQRs.reduce((sum, qr) => sum + (qr.scan_count || 0), 0)
    return {
      qrCount: campaignQRs.length,
      totalScans,
    }
  }

  return (
    <div className="space-y-4">
      {campaigns.map((campaign) => {
        const isExpanded = expandedCampaigns.has(campaign.id)
        const stats = getCampaignStats(campaign.id)
        const campaignQRs = getCampaignQRCodes(campaign.id)

        return (
          <div key={campaign.id} className="bg-white rounded-xl border border-gray-200">
            {/* Campaign Header */}
            <div className="p-6 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <button
                    onClick={() => toggleCampaign(campaign.id)}
                    className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-gray-600" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-600" />
                    )}
                  </button>
                  
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Folder className="w-5 h-5 text-blue-600" />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-gray-900">{campaign.name}</h3>
                    {campaign.description && (
                      <p className="text-sm text-gray-600 mt-1">{campaign.description}</p>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 mr-4">
                    <div className="text-center">
                      <div className="text-2xl text-gray-900">{stats.qrCount}</div>
                      <div className="text-xs text-gray-500">QR Codes</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl text-gray-900">{stats.totalScans}</div>
                      <div className="text-xs text-gray-500">Total Scans</div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onCreateQR(campaign.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add QR
                  </button>

                  <div className="relative">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === campaign.id ? null : campaign.id)}
                      className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>

                    {openMenuId === campaign.id && (
                      <>
                        <div
                          className="fixed inset-0 z-30"
                          onClick={() => setOpenMenuId(null)}
                        />
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-40">
                          <button
                            onClick={() => {
                              onEditCampaign(campaign)
                              setOpenMenuId(null)
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                          >
                            <Edit2 className="w-4 h-4" />
                            Edit Campaign
                          </button>
                          <button
                            onClick={() => {
                              onDeleteCampaign(campaign.id)
                              setOpenMenuId(null)
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors text-left border-t border-gray-200"
                          >
                            <Trash2 className="w-4 h-4" />
                            Delete Campaign
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* QR Codes List (Expanded) */}
            {isExpanded && (
              <div className="p-6">
                {campaignQRs.length > 0 ? (
                  <QRCodeList
                    qrCodes={campaignQRs}
                    subdomain={subdomain}
                    onRefresh={onRefresh}
                    onUpdateQRCode={onUpdateQRCode}
                    onDeleteQRCode={onDeleteQRCode}
                  />
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Folder className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 mb-4">No QR codes in this campaign yet</p>
                    <button
                      onClick={() => onCreateQR(campaign.id)}
                      className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      Create First QR Code
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
