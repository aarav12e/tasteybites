import {
  deleteCloudinaryAsset,
  generateSignedUploadParams,
  isCloudinaryConfigured,
} from "../../config/cloudinary.js";
import { AppError } from "../../utils/apiResponse.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { sendSuccess } from "../../utils/apiResponse.js";
import { recordAuditLog } from "../audit/service.js";

export const signUpload = asyncHandler(async (req, res) => {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      "Cloudinary is not configured. Add CLOUDINARY_* keys in apps/api/.env.",
      503,
      "CLOUDINARY_NOT_CONFIGURED"
    );
  }
  const params = generateSignedUploadParams(req.body.folder);
  return sendSuccess(res, params);
});

export const removeAsset = asyncHandler(async (req, res) => {
  const publicId = decodeURIComponent(req.params[0] || req.params.publicId || "");
  if (!publicId) {
    throw new AppError("publicId is required", 400, "MISSING_PUBLIC_ID");
  }
  const result = await deleteCloudinaryAsset(publicId);
  await recordAuditLog({
    action: "DELETE",
    entity: "CloudinaryAsset",
    entityId: publicId,
    ip: req.ip,
  });
  return sendSuccess(res, result);
});
