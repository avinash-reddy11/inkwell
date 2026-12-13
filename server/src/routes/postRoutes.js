const router = require('express').Router();
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const {
  createPost, getPosts, getPostBySlug, updatePost, deletePost,
} = require('../controllers/postController');
const { getComments, addComment } = require('../controllers/commentController');
const { likePost, unlikePost } = require('../controllers/likeController');

router.get('/', getPosts);
router.get('/:slug', optionalAuth, getPostBySlug);
router.post('/', auth, createPost);
router.put('/:id', auth, updatePost);
router.delete('/:id', auth, deletePost);

module.exports = router;

router.get('/:postId/comments', getComments);
router.post('/:postId/comments', auth, addComment);
router.post('/:postId/like', auth, likePost);
router.delete('/:postId/like', auth, unlikePost);