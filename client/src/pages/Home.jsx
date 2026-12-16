import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import useDocumentTitle from '../hooks/useDocumentTitle';

const LIMIT = 10;

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(parseInt(searchParams.get('page'), 10) || 1, 1);
  const search = searchParams.get('search') || '';
  useDocumentTitle('Latest posts');


  const [input, setInput] = useState(search);
  const [data, setData] = useState({ posts: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Keep the box in sync when the URL changes (back button, shared link)
  useEffect(() => setInput(search), [search]);

  // Wait until the user stops typing, then update the URL (this resets to page 1)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (input !== search) setSearchParams(input ? { search: input } : {});
    }, 400);
    return () => clearTimeout(timer);
  }, [input, search, setSearchParams]);

  // Load posts whenever the page or search term changes
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({ page, limit: LIMIT });
    if (search) params.set('search', search);

    api(`/posts?${params}`)
      .then((res) => { if (!ignore) setData(res); })
      .catch((err) => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });

    return () => { ignore = true; };
  }, [page, search]);

  const totalPages = Math.max(Math.ceil(data.total / LIMIT), 1);

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', p);
    setSearchParams(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <h1>Latest posts</h1>
      <input
        type="search"
        className="search"
        placeholder="Search posts..."
        aria-label="Search posts"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />

      {error && <p className="form-error" role="alert">{error}</p>}

      {loading ? (
        <p className="muted">Loading posts...</p>
      ) : data.posts.length === 0 ? (
        <p className="muted">
          {search ? `No posts match "${search}".` : 'No posts yet. Be the first to write one!'}
        </p>
      ) : (
        <div className="post-list">
          {data.posts.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
    </>
  );
}