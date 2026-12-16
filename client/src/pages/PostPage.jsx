import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';
import Comments from '../components/Comments';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function PostPage() {
  const { slug } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liking, setLiking] = useState(false);
  useDocumentTitle(post?.title);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    api(`/posts/${slug}`, { token })
      .then((res) => { if (!ignore) setPost(res.post); })
      .catch((err) => { if (!ignore) { setPost(null); setError(err.message); } })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [slug, token]);

  const canManage = post && user && (user.id === post.author_id || user.role === 'admin');

  const toggleLike = async () => {
    if (!user) return navigate('/login', { state: { from: `/posts/${slug}` } });
    setLiking(true);
    try {
      const res = await api(`/posts/${post.id}/like`, {
        method: post.liked ? 'DELETE' : 'POST',
        token,
      });
      setPost({ ...post, liked: res.liked, like_count: res.like_count });
    } catch (err) {
      setError(err.message);
    } finally {
      setLiking(false);
    }
  };

  const deletePost = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      await api(`/posts/${post.id}`, { method: 'DELETE', token });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  if (!post) {
    return (
      <>
        <h1>Post not found</h1>
        <p className="muted">{error}</p>
        <Link to="/">Back to all posts</Link>
      </>
    );
  }

  return (
    <article className="post">
      <h1>{post.title}</h1>
      <p className="post-meta">by {post.author} · {formatDate(post.created_at)}</p>
      <div className="post-content">{post.content}</div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="post-actions">
        <button
          className={post.liked ? 'btn' : 'btn btn-ghost'}
          onClick={toggleLike}
          disabled={liking}
          aria-pressed={post.liked}
        >
          {post.liked ? 'Liked' : 'Like'} · {post.like_count}
        </button>
                {canManage && (
          <>
            <Link className="btn btn-ghost" to={`/posts/${post.slug}/edit`}>Edit</Link>
            <button className="btn btn-danger" onClick={deletePost}>Delete post</button>
          </>
        )}
      </div>

      <Comments postId={post.id} postAuthorId={post.author_id} />
    </article>
  );
}