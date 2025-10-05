import React, { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { Link } from 'react-router-dom'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')

  useEffect(() => {
    async function load() {
      const data = await api('/users')
      setUsers(data)
    }
    load()
  }, [])

  const filtered = users.filter(u => `${u.name} ${u.username}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-center gap-3">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search users" className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2" />
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {filtered.map(u => (
          <li key={u.id} className="card p-4">
            <Link to={`/profile/${u.id}`} className="text-lg font-medium hover:underline">{u.name}</Link>
            <div className="text-sm text-gray-500">@{u.username}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}


