const cloudinary = require('cloudinary').v2;

const isMock = !process.env.CLOUDINARY_CLOUD_NAME || 
               process.env.CLOUDINARY_CLOUD_NAME === 'mock' ||
               !process.env.CLOUDINARY_API_KEY || 
               !process.env.CLOUDINARY_API_SECRET;

if (!isMock) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log('Cloudinary Configured successfully.');
} else {
  console.log('Cloudinary credentials missing or set to mock. Running in Mock Upload Mode.');
}

module.exports = {
  cloudinary,
  isMock
};
