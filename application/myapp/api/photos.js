const express    = require('express');
const multer     = require('multer');
const path       = require('path');
const { uploadPhoto, getPhotosByListing } = require('../controller/photoController');
const { route } = require('./routes.js');

const router = express.Router();
// /api/photos
// ── Multer config ──────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  // Where to save the file
  destination: (req, file, cb) => {
    cb(null, 'views/uploads');
  },
  // What to name the file
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  },
});

// Only allow image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|heic/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed.'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
});

// ── Routes ─────────────────────────────────────────────────────────────────
router.post('/', upload.single('photo'), uploadPhoto);
router.get('/:listing_id', getPhotosByListing);

module.exports = router;