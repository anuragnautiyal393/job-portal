import { cloudinary } from '../config/cloudinary.js';

/**
 * Delete a file from Cloudinary by its publicId
 * @param {string} publicId - The Cloudinary public_id
 * @param {string} resourceType - 'image' | 'raw' (raw for PDF/DOC)
 */
export const deleteFromCloudinary = async (publicId, resourceType = "raw") => {
  if (!publicId) return;

  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
  });

  console.log("Cloudinary destroy result:", result);

  return result;
};
