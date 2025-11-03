// Cloudflare Pages Function for subdomain-based QR code redirects
// Handles requests like: clientname.cloudqr.app/ABC123

interface Env {
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_ANON_KEY?: string
}

export async function onRequest(context: { request: Request; env: Env; next: () => Promise<Response> }) {
  const { request, env, next } = context
  const url = new URL(request.url)
  
  // Extract subdomain from hostname
  const hostname = url.hostname
  const parts = hostname.split('.')
  
  // Check if this is a subdomain request (e.g., client.cloudqr.app)
  // Should have at least 3 parts: [subdomain, cloudqr, app]
  if (parts.length < 3 || parts[parts.length - 2] !== 'cloudqr') {
    // Not a subdomain request, let it pass through to the app
    return next()
  }
  
  const subdomain = parts[0]
  
  // Ignore www and the base domain
  if (subdomain === 'www' || parts.length === 2) {
    return next()
  }
  
  // Extract the short code from the path
  const pathname = url.pathname
  const shortCode = pathname.split('/')[1] // e.g., /ABC123 -> ABC123
  
  if (!shortCode) {
    return new Response(
      createErrorPage('Invalid QR Code', 'Please scan a valid QR code to continue.'),
      { status: 400, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    )
  }
  
  try {
    const supabaseUrl = env.VITE_SUPABASE_URL || ''
    const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY || ''
    
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Supabase configuration missing')
    }
    
    // 1. Verify the subdomain exists
    const tenantResponse = await fetch(
      `${supabaseUrl}/rest/v1/tenants?subdomain=eq.${subdomain}&select=id`,
      {
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'apikey': supabaseAnonKey,
          'Content-Type': 'application/json',
        },
      }
    )
    
    if (!tenantResponse.ok) {
      throw new Error('Failed to verify subdomain')
    }
    
    const tenants = await tenantResponse.json()
    
    if (!tenants || tenants.length === 0) {
      return new Response(
        createErrorPage('Invalid Subdomain', `The subdomain "${subdomain}" does not exist.`),
        { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      )
    }
    
    const tenantId = tenants[0].id
    
    // 2. Look up the QR code
    const qrResponse = await fetch(
      `${supabaseUrl}/rest/v1/qr_codes?tenant_id=eq.${tenantId}&short_code=eq.${shortCode}&is_active=eq.true&select=id,target_url`,
      {
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'apikey': supabaseAnonKey,
          'Content-Type': 'application/json',
        },
      }
    )
    
    if (!qrResponse.ok) {
      throw new Error('Failed to lookup QR code')
    }
    
    const qrCodes = await qrResponse.json()
    
    if (!qrCodes || qrCodes.length === 0) {
      return new Response(
        createErrorPage('QR Code Not Found', 'This QR code does not exist or has been deactivated.'),
        { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      )
    }
    
    const qrCode = qrCodes[0]
    
    // 3. Track the scan (fire and forget)
    fetch(`${supabaseUrl}/rest/v1/scans`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify({
        qr_code_id: qrCode.id,
        user_agent: request.headers.get('user-agent'),
        referrer: request.headers.get('referer'),
      }),
    }).catch(() => {}) // Ignore tracking errors
    
    // 4. Increment scan count (fire and forget)
    fetch(`${supabaseUrl}/rest/v1/qr_codes?id=eq.${qrCode.id}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'apikey': supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        scan_count: 0, // Will be incremented by database trigger
      }),
    }).catch(() => {}) // Ignore errors
    
    // 5. Redirect to target URL
    return Response.redirect(qrCode.target_url, 302)
    
  } catch (error) {
    console.error('Redirect error:', error)
    return new Response(
      createErrorPage('Error', 'Something went wrong. Please try again later.'),
      { status: 500, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    )
  }
}

function createErrorPage(title: string, message: string): string {
  return `<!DOCTYPE html>
  <html>
    <head>
      <title>${title} - CloudQR</title>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: system-ui, -apple-system, sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }
        .container {
          text-align: center;
          max-width: 500px;
          padding: 2rem;
        }
        h1 {
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }
        p {
          font-size: 1.1rem;
          opacity: 0.9;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>${title}</h1>
        <p>${message}</p>
      </div>
    </body>
  </html>`
}
