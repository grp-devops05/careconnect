const express = require('express');
const { authMiddleware, authorize } = require('../middleware/auth');
const {
  createAnnouncement, updateAnnouncement, deleteAnnouncement,
  getPublicAnnouncements, getAllAnnouncements,
} = require('../controllers/announcement-controller');

const router = express.Router();

router.get('/', getPublicAnnouncements);
router.get('/all', authMiddleware, authorize('admin'), getAllAnnouncements);
router.post('/', authMiddleware, authorize('admin'), createAnnouncement);
router.patch('/:id', authMiddleware, authorize('admin'), updateAnnouncement);
router.delete('/:id', authMiddleware, authorize('admin'), deleteAnnouncement);

module.exports = router;
