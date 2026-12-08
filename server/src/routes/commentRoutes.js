const router = require('express').Router();
const auth = require('../middleware/auth');
const { deleteComment } = require('../controllers/commentController');

router.delete('/:id', auth, deleteComment);

module.exports = router;