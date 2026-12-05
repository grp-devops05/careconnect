const Announcement = require('../models/Announcement');
const { handleError } = require('../utils/errors');
const pick = require('../utils/pick');

const createAnnouncement = async (req, res) => {
  try {
    const data = pick(req.body, ['title', 'content', 'isPublished']);
    if (data.isPublished) data.publishedAt = new Date();
    const announcement = await Announcement.create({
      ...data,
      createdBy: req.user.id,
      createdByRole: req.user.role,
    });
    res.status(201).json(announcement);
  } catch (error) {
    handleError(res, error);
  }
};

const updateAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Announcement not found' });

    announcement.set(pick(req.body, ['title', 'content', 'isPublished']));
    if (announcement.isPublished && !announcement.publishedAt) {
      announcement.publishedAt = new Date();   // première publication
    }
    await announcement.save();
    res.status(200).json(announcement);
  } catch (error) {
    handleError(res, error);
  }
};

const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findByIdAndDelete(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Announcement not found' });
    res.status(200).json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    handleError(res, error);
  }
};

// Public : seulement les annonces publiées, champs sans risque
const getPublicAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(20)
      .select('title content publishedAt');
    res.status(200).json(announcements);
  } catch (error) {
    handleError(res, error);
  }
};

// Admin : toutes les annonces, brouillons compris
const getAllAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.status(200).json(announcements);
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = {
  createAnnouncement, updateAnnouncement, deleteAnnouncement,
  getPublicAnnouncements, getAllAnnouncements,
};
