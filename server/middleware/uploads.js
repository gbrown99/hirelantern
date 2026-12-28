const createError = require('http-errors');
const multer = require('multer');

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Photos are small, so they're kept in memory and saved with the account.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, done) => {
    if (PHOTO_TYPES.includes(file.mimetype)) return done(null, true);
    return done(createError(400, 'Photos have to be JPEG, PNG or WebP'));
  },
});

module.exports = { photoUpload: upload.single('profilePhoto') };
