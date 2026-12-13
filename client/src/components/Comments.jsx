import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';

export default function Comments({ postId, postAuthorId }) {
  const { user, token } = useAuth();
  const location = useLocation();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;
    api(`/posts/${postId}/comments`)
      .then((res) => { if (!ignore) setComments(res.comments); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [postId]);

  const addComment = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api(`/posts/${postId}/comments`, { method: 'POST', body: { content }, token });
      setContent('');
      const res = await api(`/posts/${postId}/comments`);
      setComments(res.comments);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteComment = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api(`/comments/${id}`, { method: 'DELETE', token });
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const canDelete = (c) =>
    user && (user.id === c.user_id || user.id === postAuthorId || user.role === 'admin');

  return (
    <section className="comments">
      <h2>Comments ({comments.length})</h2>

      {user ? (
        <form className="form" onSubmit={addComment}>
          <textarea
            rows={3}
            maxLength={1000}
            placeholder="Write a comment..."
            aria-label="Comment"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <button className="btn" disabled={submitting || !content.trim()}>
            {submitting ? 'Posting...' : 'Post comment'}
          </button>
        </form>
      ) : (
        <p className="muted">
          <Link to="/login" state={{ from: location.pathname }}>Log in</Link> to join the conversation.
        </p>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}

      {loading ? (
        <p className="muted">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="muted">No comments yet.</p>
      ) : (
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <div className="comment-head">
                <strong>{c.author}</strong>
                <span className="post-meta">{formatDate(c.created_at)}</span>
              </div>
              <p>{c.content}</p>
              {canDelete(c) && (
                <button className="link-btn" onClick={() => deleteComment(c.id)}>Delete</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}