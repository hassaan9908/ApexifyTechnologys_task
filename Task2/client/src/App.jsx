import { Link, NavLink, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './auth/AuthContext.jsx'
import FeedPage from './pages/FeedPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import UsersPage from './pages/UsersPage.jsx'

function Shell() {
  const { user, logout } = useAuth()
  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-30 border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-900/70 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <nav className="flex items-center gap-4">
            <NavLink to="/" end className={({isActive})=>`px-3 py-2 rounded-md ${isActive? 'bg-brand-600 text-white':'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>Feed</NavLink>
            <NavLink to="/users" className={({isActive})=>`px-3 py-2 rounded-md ${isActive? 'bg-brand-600 text-white':'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>Users</NavLink>
            {user && <NavLink to={`/profile/${user.id}`} className={({isActive})=>`px-3 py-2 rounded-md ${isActive? 'bg-brand-600 text-white':'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>My Profile</NavLink>}
          </nav>
          <div>
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600 dark:text-gray-300">@{user.username}</span>
                <button className="btn-outline" onClick={logout}>Logout</button>
              </div>
            ) : (
              <NavLink to="/login" className="btn-primary">Login</NavLink>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<FeedPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </main>
    </div>
  )
}

function LoginPage() {
  const { login } = useAuth()
  async function onSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const username = form.get('username')?.toString().trim()
    if (!username) return
    await login(username)
    window.location.href = '/'
  }
  return (
    <form onSubmit={onSubmit} className="card p-4 flex gap-3 max-w-md">
      <input name="username" placeholder="Enter username" className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2" />
      <button type="submit" className="btn-primary">Login</button>
    </form>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  )
}


