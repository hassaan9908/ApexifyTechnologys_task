import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAuth } from '../auth/AuthContext.jsx'

export default function ProfilePage() {
  const { id } = useParams()
  const [profile, setProfile] = useState(null)
  const { user } = useAuth()

  const isSelf = useMemo(() => user && user.id === id, [user, id])

  useEffect(() => {
    async function load() {
      const data = await api(`/users/${id}`)
      setProfile(data)
    }
    load()
  }, [id])

  async function follow() {
    if (!user) return
    await api('/follow', { method: 'POST', body: { followerId: user.id, followeeId: id } })
    const data = await api(`/users/${id}`)
    setProfile(data)
  }

  async function unfollow() {
    if (!user) return
    await api('/unfollow', { method: 'POST', body: { followerId: user.id, followeeId: id } })
    const data = await api(`/users/${id}`)
    setProfile(data)
  }

  if (!profile) return <div className="text-sm text-gray-500">Loading...</div>

  return (
    <div className="flex flex-col gap-4">
      <div className="card p-5 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{profile.name} (@{profile.username})</h2>
          <div className="text-gray-600 dark:text-gray-300">{profile.bio}</div>
          <div className="text-sm text-gray-500">{profile.followersCount} followers · {profile.followingCount} following</div>
        </div>
        {!isSelf && user && (
          <div className="flex gap-2">
            <button onClick={follow} className="btn-primary">Follow</button>
            <button onClick={unfollow} className="btn-outline">Unfollow</button>
          </div>
        )}
      </div>
      <section className="space-y-3">
        <h3 className="text-lg font-medium">Posts</h3>
        <ul className="space-y-3">
          {profile.posts.map(p => (
            <li key={p.id} className="card p-4">
              {p.content}
              <div className="text-sm text-gray-500">Likes: {p.likesCount}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}


