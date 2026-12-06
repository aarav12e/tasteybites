import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

if (env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function isCloudinaryConfigured() {
  return Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
}

export async function verifyCloudinaryConnection() {
  if (!isCloudinaryConfigured()) {
    return { configured: false, connected: false, cloudName: null };
  }
  try {
    const res = await cloudinary.api.ping();
    return {
      configured: true,
      connected: res?.status === "ok",
      cloudName: env.CLOUDINARY_CLOUD_NAME,
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      error: err?.message || "Ping failed",
    };
  }
}

export function generateSignedUploadParams(subFolder) {
  const timestamp = Math.round(Date.now() / 1000);
  const folder = `${env.CLOUDINARY_FOLDER}/${subFolder}`;
  const paramsToSign = {
    folder,
    timestamp,
    allowed_formats: "jpg,jpeg,png,webp",
  };
  const signature = cloudinary.utils.api_sign_request(paramsToSign, env.CLOUDINARY_API_SECRET);
  return {
    signature,
    timestamp,
    folder,
    allowedFormats: "jpg,jpeg,png,webp",
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
  };
}

export async function deleteCloudinaryAsset(publicId) {
  if (!isCloudinaryConfigured() || !publicId) return { result: "skipped" };
  return cloudinary.uploader.destroy(publicId, { invalidate: true });
}

export { cloudinary };
