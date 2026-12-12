import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<h1>Latest posts</h1>} />
          <Route path="/login" element={<h1>Log in</h1>} />
          <Route path="/signup" element={<h1>Sign up</h1>} />
          <Route path="/new" element={<h1>New post</h1>} />
          <Route path="/posts/:slug" element={<h1>Post</h1>} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}