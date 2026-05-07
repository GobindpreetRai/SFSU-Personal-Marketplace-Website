const photoModel = require('../model/photoModel');

// Upload a photo
const uploadPhoto = async (req, res) => {
  const { seller_id, listing_id } = req.body;

  // Check a file was actually uploaded
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  if (!seller_id || !listing_id) {
    return res.status(400).json({ error: 'seller_id and listing_id are required.' });
  }

  try {
    const filename  = req.file.filename;
    const file_path = `uploads/images/${filename}`;

    await photoModel.savePhoto(seller_id, listing_id, filename, file_path);

    return res.status(201).json({
      message:   'Photo uploaded successfully.',
      filename,
      file_path,
      url: `${req.protocol}://${req.get('host')}/${file_path}`,
    });

  } catch (err) {
    console.error('[uploadPhoto]', err);
    return res.status(500).json({ error: 'Server error. Please try again later.' });
  }
};

// Get all photos for a listing
const getPhotosByListing = async (req, res) => {
  const listingId = parseInt(req.params.listing_id, 10);

  if (isNaN(listingId)) {
    return res.status(400).json({ error: 'Invalid listing ID.' });
  }

  try {
    const photos = await photoModel.getPhotosByListing(listingId);

    if (photos.length === 0) {
      return res.status(404).json({ error: 'No photos found for this listing.' });
    }

    return res.status(200).json({ photos });

  } catch (err) {
    console.error('[getPhotosByListing]', err);
    return res.status(500).json({ error: 'Server error. Please try again later.' });
  }
};

//delete photo needs to be added
//max size/max photos (no more than 5 mb)

module.exports = { uploadPhoto, getPhotosByListing };