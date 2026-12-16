import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function PostEditor() {
  const { slug } = useParams(); // undefined on /new
  const isEdit = Boolean(slug);
  const { user, token } = useAuth();
  const navigate = useNavigate();
  useDocumentTitle(isEdit ? 'Edit post' : 'Write a post');

  const [form, setForm] = useState({ title: '', content: '' });
  const [postId, setPostId] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let ignore = false;
    api(`/posts/${slug}`, { token })
      .then(({ post }) => {
        if (ignore) return;
        if (user.id !== post.author_id && user.role !== 'admin') {
          setError('You can only edit your own posts');
          return;
        }
        setPostId(post.id);
        setForm({ title: post.title, content: post.content });
      })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [slug, isEdit, token, user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = isEdit
        ? await api(`/posts/${postId}`, { method: 'PUT', body: form, token })
        : await api('/posts', { method: 'POST', body: form, token });
      navigate(`/posts/${res.post.slug}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  if (loading) return <p className="muted">Loading...</p>;

  if (isEdit && !postId) {
    return (
      <>
        <h1>Cannot edit this post</h1>
        <p className="muted">{error}</p>
        <Link to="/">Back to all posts</Link>
      </>
    );
  }

  return (
    <section>
      <h1>{isEdit ? 'Edit post' : 'Write a post'}</h1>
      <form className="form" onSubmit={handleSubmit}>
        <label>
          Title
          <input name="title" value={form.title} onChange={handleChange} maxLength={200} required />
        </label>
        <label>
          Content
          <textarea name="content" rows={14} value={form.content} onChange={handleChange} required />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="btn" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Publish'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}