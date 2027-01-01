'use client'

import { Navbar } from '@/components/navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LogOut, Settings, Save, Loader2, CheckCircle, AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getSession, signOut, updateProfile, type AuthSession } from '@/lib/auth'
import { useRouter } from 'next/navigation'

export default function ProfilePage() {
  const [user, setUser] = useState<AuthSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const router = useRouter()

  // Form states
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [organization, setOrganization] = useState('')

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const session = await getSession()
        if (!session) {
          router.push('/login')
          return
        }
        setUser(session)
        
        // Parse name
        const names = (session.full_name || '').split(' ')
        setFirstName(names[0] || '')
        setLastName(names.slice(1).join(' ') || '')
        setEmail(session.email || '')
        setOrganization(session.organization || '')
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [router])

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    
    try {
      const fullName = `${firstName} ${lastName}`.trim()
      const updatedUser = await updateProfile({
        full_name: fullName,
        organization
      })
      
      setUser(updatedUser)
      setMessage({ type: 'success', text: 'Profile updated successfully' })
    } catch (err: unknown) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Profile update failed' })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await signOut()
    router.push('/')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-950 text-white">
        <Loader2 className="animate-spin text-blue-500" size={32} />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 w-full text-slate-200">
      <Navbar />
      <main className="flex-1 overflow-auto pt-20 pb-8 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-4xl font-bold text-white mb-2">Profile Settings</h2>
            <p className="text-gray-400">Manage your personal information and account security.</p>
          </div>

          {/* Feedback Message */}
          {message && (
            <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success' ? 'bg-green-500/10 border border-green-500/20 text-green-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}>
              {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          )}

          {/* User Info */}
          <div className="relative group mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-cyan-600/10 to-blue-600/10 rounded-lg blur opacity-0 group-hover:opacity-60 transition duration-300" />
            <div className="relative bg-slate-900/50 border border-blue-500/30 rounded-lg p-8 backdrop-blur-xl hover:border-blue-500/40 transition-all">
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Settings size={24} className="text-blue-400" />
                User Information
              </h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">First Name</label>
                    <Input 
                      value={firstName} 
                      onChange={(e) => setFirstName(e.target.value)} 
                      placeholder="First Name" 
                      className="bg-slate-800/50 border-blue-500/30 text-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Last Name</label>
                    <Input 
                      value={lastName} 
                      onChange={(e) => setLastName(e.target.value)} 
                      placeholder="Last Name" 
                      className="bg-slate-800/50 border-blue-500/30 text-white" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Email</label>
                  <Input 
                    value={email} 
                    readOnly
                    placeholder="email@example.com" 
                    className="bg-slate-800/50 border-blue-500/30 text-white opacity-70" 
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Organization</label>
                  <Input 
                    value={organization} 
                    onChange={(e) => setOrganization(e.target.value)} 
                    placeholder="Company or Team Name" 
                    className="bg-slate-800/50 border-blue-500/30 text-white" 
                  />
                </div>
                <Button 
                  onClick={handleSave} 
                  disabled={saving}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white mt-4"
                >
                  {saving ? (
                    <>
                      <Loader2 size={18} className="mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} className="mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="relative group mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-cyan-600/10 to-blue-600/10 rounded-lg blur opacity-0 group-hover:opacity-60 transition duration-300" />
            <div className="relative bg-slate-900/50 border border-blue-500/30 rounded-lg p-8 backdrop-blur-xl hover:border-blue-500/40 transition-all">
              <h3 className="text-xl font-semibold text-white mb-6">Preferences</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Email Notifications</p>
                    <p className="text-sm text-gray-400">Receive alerts for critical findings</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600" />
                </div>
                <div className="border-t border-blue-500/20 my-4" />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">Weekly Reports</p>
                    <p className="text-sm text-gray-400">Get weekly security summaries</p>
                  </div>
                  <input type="checkbox" defaultChecked className="w-5 h-5 accent-blue-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 via-red-600/20 to-red-600/20 rounded-lg blur opacity-0 group-hover:opacity-100 transition duration-300" />
            <div className="relative bg-slate-900/50 border border-red-500/30 rounded-lg p-8 backdrop-blur-xl hover:border-red-500/50 transition-all">
              <h3 className="text-xl font-semibold text-red-400 mb-4">Danger Zone</h3>
              <p className="text-gray-400 text-sm mb-6">Once you log out, you&apos;ll need to authenticate again to access the dashboard.</p>
              <Button 
                onClick={handleLogout}
                className="bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30 w-full"
              >
                <LogOut size={20} className="mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
