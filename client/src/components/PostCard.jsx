import { Link } from 'react-router-dom';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function PostCard({ post }) {
  const date = new Date(post.created_at).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <article className="post-card">
      <h2><Link to={`/posts/${post.slug}`}>{post.title}</Link></h2>
      <p className="post-meta">by {post.author} · {date}</p>
      <p>{post.excerpt}{post.excerpt.length >= 200 ? '…' : ''}</p>
      <p className="post-stats">
        {plural(post.like_count, 'like')} · {plural(post.comment_count, 'comment')}
      </p>
    </article>
  );
}
