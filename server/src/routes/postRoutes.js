const router = require('express').Router();
const auth = require('../middleware/auth');
const {
  createPost, getPosts, getPostBySlug, updatePost, deletePost,
} = require('../controllers/postController');

router.get('/', getPosts);
router.get('/:slug', getPostBySlug);
router.post('/', auth, createPost);
router.put('/:id', auth, updatePost);
router.delete('/:id', auth, deletePost);

module.exports = router;