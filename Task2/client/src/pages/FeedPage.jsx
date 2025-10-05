import React, { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { api } from '../lib/api.js'
import { Link } from 'react-router-dom'

export default function FeedPage() {
  const { user } = useAuth()
  const [feed, setFeed] = useState([])
  const [newPost, setNewPost] = useState('')

  useEffect(() => {
    async function load() {
      if (!user) return
      const data = await api(`/feed?userId=${encodeURIComponent(user.id)}`)
      setFeed(data)
    }
    load()
  }, [user])

  async function createPost(e) {
    e.preventDefault()
    if (!user || !newPost.trim()) return
    await api('/posts', { method: 'POST', body: { authorId: user.id, content: newPost.trim() } })
    setNewPost('')
    const data = await api(`/feed?userId=${encodeURIComponent(user.id)}`)
    setFeed(data)
  }

  async function like(postId) {
    if (!user) return
    await api(`/posts/${postId}/like`, { method: 'POST', body: { userId: user.id } })
    const data = await api(`/feed?userId=${encodeURIComponent(user.id)}`)
    setFeed(data)
  }

  if (!user) return <div>Please log in to see your feed.</div>

  return (
    <div className="space-y-4">
      <form onSubmit={createPost} className="card p-4 flex gap-3">
        <input value={newPost} onChange={e => setNewPost(e.target.value)} placeholder="What's happening?" className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2" />
        <button type="submit" className="btn-primary">Post</button>
      </form>
      <ul className="space-y-3">
        {feed.map(p => (
          <li key={p.id} className="card p-4">
            <PostItem post={p} onLike={() => like(p.id)} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function PostItem({ post, onLike }) {
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const { user } = useAuth()

  useEffect(() => {
    async function load() {
      const data = await api(`/posts/${post.id}/comments`)
      setComments(data)
    }
    load()
  }, [post.id])

  async function addComment(e) {
    e.preventDefault()
    if (!user || !text.trim()) return
    await api(`/posts/${post.id}/comments`, { method: 'POST', body: { authorId: user.id, content: text.trim() } })
    setText('')
    const data = await api(`/posts/${post.id}/comments`)
    setComments(data)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Link to={`/profile/${post.authorId}`} className="text-sm text-brand-700 dark:text-brand-300 hover:underline">Author</Link>
          <div className="text-lg leading-relaxed">{post.content}</div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onLike} className="btn-outline">Like ({post.likesCount})</button>
        </div>
      </div>
      <div>
        <ul className="space-y-2">
          {comments.map(c => (
            <li key={c.id} className="rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 px-3 py-2">
              <Link to={`/profile/${c.authorId}`} className="text-sm text-brand-700 dark:text-brand-300 hover:underline">User</Link>: {c.content}
            </li>
          ))}
        </ul>
        {user && (
          <form onSubmit={addComment} className="flex gap-2 mt-2">
            <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a comment" className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2" />
            <button type="submit" className="btn-outline">Comment</button>
          </form>
        )}
      </div>
    </div>
  )
}


