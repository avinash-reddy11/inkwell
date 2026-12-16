import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PostPage from './pages/PostPage';
import PostEditor from './pages/PostEditor';
import NotFound from './pages/NotFound';


export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/posts/:slug" element={<PostPage />} />
          <Route path="/new" element={<ProtectedRoute><PostEditor key="new" /></ProtectedRoute>} />
          <Route path="/posts/:slug/edit" element={<ProtectedRoute><PostEditor key="edit" /></ProtectedRoute>} />
          <Route path="*" element={<h1>Page not found</h1>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}