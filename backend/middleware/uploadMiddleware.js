const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { cloudinary, isMock } = require('../config/cloudinary');

let storage;
let upload;

if (!isMock) {
  storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'straycare',
      allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
      transformation: [{ width: 800, height: 600, crop: 'limit' }]
    }
  });
  upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
  });
} else {
  // Mock mode: parse files into memory, do not attempt to contact Cloudinary API
  storage = multer.memoryStorage();
  upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }
  });
}

// Wrapper middleware to inject mock URLs if we are in mock mode
const uploadImages = (fieldName, maxCount = 3) => {
  const multerMiddleware = upload.array(fieldName, maxCount);

  return (req, res, next) => {
    multerMiddleware(req, res, (err) => {
      if (err) {
        res.status(400);
        return next(err);
      }

      if (isMock && req.files) {
        // Map memory buffers to simulated Cloudinary payloads
        req.files = req.files.map((file, idx) => {
          // Provide placeholder images based on species or general placeholder
          const mockImages = [
            'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1472491235688-bdc81a63246e?auto=format&fit=crop&q=80&w=800'
          ];
          const mockUrl = mockImages[idx % mockImages.length];

          return {
            path: mockUrl,
            filename: `mock_public_id_${Date.now()}_${idx}`,
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size
          };
        });
      }
      next();
    });
  };
};

module.exports = {
  uploadImages
};
