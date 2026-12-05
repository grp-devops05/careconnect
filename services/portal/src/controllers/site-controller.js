const SiteSettings = require('../models/SiteSettings');
const { handleError } = require('../utils/errors');
const pick = require('../utils/pick');

const PUBLIC_FIELDS = ['associationName', 'about', 'contactEmail', 'contactPhone', 'tiktokUrl'];

// Public : si rien n'a encore été saisi, on renvoie des champs vides (jamais de 404)
const getSite = async (req, res) => {
  try {
    const site = await SiteSettings.findOne();
    const source = site ? site.toObject() : {};
    res.status(200).json({
      associationName: source.associationName || '',
      about: source.about || '',
      contactEmail: source.contactEmail || '',
      contactPhone: source.contactPhone || '',
      tiktokUrl: source.tiktokUrl || '',
    });
  } catch (error) {
    handleError(res, error);
  }
};

// Admin : un seul document, créé au premier appel, mis à jour ensuite (champs envoyés seulement)
const updateSite = async (req, res) => {
  try {
    const updates = pick(req.body, PUBLIC_FIELDS);
    const site = await SiteSettings.findOneAndUpdate(
      {},
      { $set: { ...updates, updatedBy: req.user.id } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.status(200).json(site);
  } catch (error) {
    handleError(res, error);
  }
};

module.exports = { getSite, updateSite };
