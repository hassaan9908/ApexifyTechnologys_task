import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';

const app = express();
const PORT = process.env.PORT || 4000;

// Allow any origin for local dev (5173, 5174, etc.)
app.use(cors({ origin: true, credentials: false }));
app.use(express.json());

// In-memory data stores
const users = new Map(); // id -> { id, username, name, bio, avatarUrl, followers: Set, following: Set }
const posts = new Map(); // id -> { id, authorId, content, createdAt, likes: Set }
const comments = new Map(); // id -> { id, postId, authorId, content, createdAt }

// Helpers
function serializeUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    bio: user.bio,
    avatarUrl: user.avatarUrl,
    followersCount: user.followers.size,
    followingCount: user.following.size,
  };
}

function getUserByUsername(username) {
  for (const u of users.values()) {
    if (u.username.toLowerCase() === username.toLowerCase()) return u;
  }
  return null;
}

// Seed a couple users
function ensureSeed() {
  if (users.size > 0) return;
  const alice = {
    id: nanoid(),
    username: 'alice',
    name: 'Alice',
    bio: 'Loves cats and coffee',
    avatarUrl: '',
    followers: new Set(),
    following: new Set(),
  };
  const bob = {
    id: nanoid(),
    username: 'bob',
    name: 'Bob',
    bio: 'Building cool stuff',
    avatarUrl: '',
    followers: new Set(),
    following: new Set(),
  };
  users.set(alice.id, alice);
  users.set(bob.id, bob);

  const p1 = {
    id: nanoid(),
    authorId: alice.id,
    content: 'Hello world from Alice!',
    createdAt: Date.now() - 1000 * 60 * 60,
    likes: new Set(),
  };
  const p2 = {
    id: nanoid(),
    authorId: bob.id,
    content: 'Bob here, hacking on a weekend project.',
    createdAt: Date.now() - 1000 * 60 * 30,
    likes: new Set(),
  };
  posts.set(p1.id, p1);
  posts.set(p2.id, p2);
}

ensureSeed();

// Auth (mock): login or signup by username
app.post('/auth/login', (req, res) => {
  const { username, name } = req.body || {};
  if (!username || typeof username !== 'string') {
    return res.status(400).json({ error: 'username is required' });
  }
  let user = getUserByUsername(username);
  if (!user) {
    user = {
      id: nanoid(),
      username,
      name: name || username,
      bio: '',
      avatarUrl: '',
      followers: new Set(),
      following: new Set(),
    };
    users.set(user.id, user);
  }
  return res.json(serializeUser(user));
});

// Users
app.get('/users', (req, res) => {
  const list = Array.from(users.values()).map(serializeUser);
  res.json(list);
});

app.get('/users/:id', (req, res) => {
  const user = users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const userPosts = Array.from(posts.values())
    .filter(p => p.authorId === user.id)
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(p => ({
      id: p.id,
      authorId: p.authorId,
      content: p.content,
      createdAt: p.createdAt,
      likesCount: p.likes.size,
    }));
  res.json({ ...serializeUser(user), posts: userPosts });
});

app.post('/users/:id', (req, res) => {
  const user = users.get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { name, bio, avatarUrl } = req.body || {};
  if (typeof name === 'string') user.name = name;
  if (typeof bio === 'string') user.bio = bio;
  if (typeof avatarUrl === 'string') user.avatarUrl = avatarUrl;
  res.json(serializeUser(user));
});

// Follow system
app.post('/follow', (req, res) => {
  const { followerId, followeeId } = req.body || {};
  const follower = users.get(followerId);
  const followee = users.get(followeeId);
  if (!follower || !followee) return res.status(400).json({ error: 'Invalid user(s)' });
  if (followerId === followeeId) return res.status(400).json({ error: 'Cannot follow yourself' });
  follower.following.add(followeeId);
  followee.followers.add(followerId);
  res.json({ ok: true });
});

app.post('/unfollow', (req, res) => {
  const { followerId, followeeId } = req.body || {};
  const follower = users.get(followerId);
  const followee = users.get(followeeId);
  if (!follower || !followee) return res.status(400).json({ error: 'Invalid user(s)' });
  follower.following.delete(followeeId);
  followee.followers.delete(followerId);
  res.json({ ok: true });
});

// Posts
app.get('/posts', (req, res) => {
  const list = Array.from(posts.values())
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(p => ({
      id: p.id,
      authorId: p.authorId,
      content: p.content,
      createdAt: p.createdAt,
      likesCount: p.likes.size,
    }));
  res.json(list);
});

app.post('/posts', (req, res) => {
  const { authorId, content } = req.body || {};
  if (!authorId || !users.get(authorId)) return res.status(400).json({ error: 'Invalid authorId' });
  if (!content || typeof content !== 'string') return res.status(400).json({ error: 'content is required' });
  const post = { id: nanoid(), authorId, content, createdAt: Date.now(), likes: new Set() };
  posts.set(post.id, post);
  res.status(201).json({ id: post.id });
});

app.post('/posts/:postId/like', (req, res) => {
  const { userId } = req.body || {};
  const post = posts.get(req.params.postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (!userId || !users.get(userId)) return res.status(400).json({ error: 'Invalid userId' });
  post.likes.add(userId);
  res.json({ likesCount: post.likes.size });
});

app.post('/posts/:postId/unlike', (req, res) => {
  const { userId } = req.body || {};
  const post = posts.get(req.params.postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (!userId || !users.get(userId)) return res.status(400).json({ error: 'Invalid userId' });
  post.likes.delete(userId);
  res.json({ likesCount: post.likes.size });
});

// Comments
app.get('/posts/:postId/comments', (req, res) => {
  const post = posts.get(req.params.postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const list = Array.from(comments.values())
    .filter(c => c.postId === post.id)
    .sort((a, b) => a.createdAt - b.createdAt);
  res.json(list);
});

app.post('/posts/:postId/comments', (req, res) => {
  const { authorId, content } = req.body || {};
  const post = posts.get(req.params.postId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (!authorId || !users.get(authorId)) return res.status(400).json({ error: 'Invalid authorId' });
  if (!content || typeof content !== 'string') return res.status(400).json({ error: 'content is required' });
  const comment = { id: nanoid(), postId: post.id, authorId, content, createdAt: Date.now() };
  comments.set(comment.id, comment);
  res.status(201).json(comment);
});

// Feed for a user (self + following)
app.get('/feed', (req, res) => {
  const { userId } = req.query;
  const user = users.get(userId);
  if (!user) return res.status(400).json({ error: 'Invalid userId' });
  const authorIds = new Set([user.id, ...user.following]);
  const list = Array.from(posts.values())
    .filter(p => authorIds.has(p.authorId))
    .sort((a, b) => b.createdAt - a.createdAt)
    .map(p => ({
      id: p.id,
      authorId: p.authorId,
      content: p.content,
      createdAt: p.createdAt,
      likesCount: p.likes.size,
    }));
  res.json(list);
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});


