import { AlertCircle } from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'

export function ConfigCheck() {
  // Check if Figma Make integration is configured
  const isConfigured = projectId && publicAnonKey && 
    projectId !== 'your-project-id' &&
    publicAnonKey !== 'your-anon-key-here'

  if (isConfigured) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-gray-900 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-8 max-w-2xl w-full">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-yellow-600" />
          </div>
          <h1 className="text-2xl text-gray-900">Configuration Required</h1>
        </div>

        <div className="space-y-4 mb-6">
          <p className="text-gray-600">
            CloudQR needs to be connected to Supabase. Please follow these steps:
          </p>

          <div className="bg-gray-50 rounded-lg p-4 space-y-3">
            <div>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Step 1:</strong> Create a Supabase project
              </p>
              <a 
                href="https://supabase.com/dashboard" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                → Go to Supabase Dashboard
              </a>
            </div>

            <div>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Step 2:</strong> Get your API credentials
              </p>
              <p className="text-xs text-gray-500">
                Project Settings → API → Copy URL and anon key
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Step 3:</strong> Add credentials to <code className="bg-gray-200 px-1 rounded">.env</code> file
              </p>
              <pre className="bg-gray-800 text-gray-100 p-3 rounded text-xs overflow-x-auto">
{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here`}
              </pre>
            </div>

            <div>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Step 4:</strong> Run the database migration
              </p>
              <p className="text-xs text-gray-500">
                Copy contents of <code className="bg-gray-200 px-1 rounded">/supabase/migrations/001_init_schema.sql</code> to Supabase SQL Editor
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-700 mb-2">
                <strong>Step 5:</strong> Restart the dev server
              </p>
              <pre className="bg-gray-800 text-gray-100 p-3 rounded text-xs">
{`npm run dev`}
              </pre>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-900">
            📖 <strong>Need help?</strong> Check <code className="bg-blue-100 px-1 rounded">DEPLOYMENT.md</code> for detailed instructions.
          </p>
        </div>
      </div>
    </div>
  )
}
