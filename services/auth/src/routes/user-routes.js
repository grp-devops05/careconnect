const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const { getUsers, getUsersById, updateUsers, deleteUser } = require('../controllers/users-controller');
const router = express.Router();

router.get('/', authMiddleware, authorize('admin'), getUsers)
router.get('/:id', authMiddleware, authorize('admin'), getUsersById)
router.patch('/update/:id', authMiddleware, authorize('admin'), updateUsers)
router.delete('/delete/:id', authMiddleware, authorize('admin'), deleteUser)

module.exports = router;
