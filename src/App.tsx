import { Route, Switch, useLocation } from 'wouter'
import { Landing } from './pages/Landing'
import { SignIn } from './pages/SignIn'
import { SignUp } from './pages/SignUp'
import { Dashboard } from './pages/Dashboard'
import { Toaster } from './components/ui/sonner'
import './styles/globals.css'

export default function App() {
  const [location] = useLocation()
  
  // Default to landing page for preview panel
  if (!location || location === '/') {
    return (
      <>
        <Landing />
        <Toaster />
      </>
    )
  }
  
  return (
    <>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/signin" component={SignIn} />
        <Route path="/signup" component={SignUp} />
        <Route path="/dashboard" component={Dashboard} />
        
        {/* Legal pages */}
        <Route path="/privacy">
          <div className="min-h-screen bg-white p-8">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-gray-900 mb-8">Privacy Policy</h1>
              <p className="text-gray-600">Privacy policy content will be added here.</p>
            </div>
          </div>
        </Route>
        
        <Route path="/terms">
          <div className="min-h-screen bg-white p-8">
            <div className="max-w-4xl mx-auto">
              <h1 className="text-gray-900 mb-8">Terms of Service</h1>
              <p className="text-gray-600">Terms of service content will be added here.</p>
            </div>
          </div>
        </Route>

        {/* 404 - Default to landing */}
        <Route>
          <Landing />
        </Route>
      </Switch>
      
      <Toaster />
    </>
  )
}
