import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

cloudinary.config({
  cloud_name: 'duvv8g3zv',
  api_key: '448916974873979',
  api_secret: 'IYY4WoS_D9T28JzY0CAa7a6L4W4'
});

// Storage para productos
const productosStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'productos',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
  }
});

// Storage para proveedores (logos/perfiles)
const proveedoresStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'proveedores',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'limit' }]
  }
});

const upload = multer({ storage: productosStorage });
const uploadProveedor = multer({ storage: proveedoresStorage });

export { cloudinary, upload, uploadProveedor }; 