"use client";

import type { ImageAsset } from "@tasteiy/shared";
import { Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";
import { notify } from "@/lib/notify";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export function CloudinaryUploader({
  folder,
  onUploaded,
  images = [],
  onRemove,
  multiple = true,
  compact = false,
}: {
  folder: "products" | "blogs" | "categories" | "testimonials";
  onUploaded: (asset: ImageAsset) => void;
  images?: ImageAsset[];
  onRemove?: (publicId: string) => void;
  multiple?: boolean;
  compact?: boolean;
}) {
  const [altText, setAltText] = useState("");
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      notify.error("Only JPG, PNG, and WebP images are allowed.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      notify.error("Image must be 5 MB or smaller.");
      return;
    }
    const derivedAlt = file.name
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const effectiveAlt =
      altText.trim().length >= 2
        ? altText.trim()
        : derivedAlt.length >= 2
          ? derivedAlt
          : "Tasteiy kitchen photo";

    setUploading(true);
    try {
      const signRes = await apiFetch<{
        signature: string;
        timestamp: number;
        folder: string;
        allowedFormats: string;
        cloudName: string;
        apiKey: string;
      }>("/admin/uploads/sign", {
        method: "POST",
        isAdmin: true,
        body: JSON.stringify({ folder, filename: file.name }),
      });

      const s = signRes.data;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", s.apiKey);
      formData.append("timestamp", String(s.timestamp));
      formData.append("signature", s.signature);
      formData.append("folder", s.folder);
      formData.append("allowed_formats", s.allowedFormats);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const uploaded = (await uploadRes.json()) as {
        secure_url?: string;
        public_id?: string;
        error?: { message?: string };
      };

      if (!uploadRes.ok || !uploaded.secure_url || !uploaded.public_id) {
        throw new Error(uploaded.error?.message || "Cloudinary upload failed");
      }

      onUploaded({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        alt: effectiveAlt,
      });
      setAltText("");
      notify.success("Image uploaded to Cloudinary!");
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (publicId: string) => {
    try {
      await apiFetch(`/admin/uploads/${encodeURIComponent(publicId)}`, {
        method: "DELETE",
        isAdmin: true,
      });
    } catch {
      // still allow detaching from form even if already removed
    }
    onRemove?.(publicId);
    notify.success("Image removed");
  };

  return (
    <div className="space-y-3 bg-base-100 border border-base-300 rounded-box p-4">
      <div
        className={
          compact
            ? "flex flex-col gap-2.5"
            : "grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
        }
      >
        <div className={compact ? "w-full" : "sm:col-span-7"}>
          <label className="label-text text-xs font-medium block">
            Image Alt Text (optional — auto-fills from filename)
          </label>
          <input
            type="text"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            placeholder="e.g. Golden stamped Desi Ghee Thekua"
            className="input input-sm input-bordered w-full mt-1"
          />
        </div>
        <div className={compact ? "w-full" : "sm:col-span-5"}>
          <label
            className={`btn btn-sm btn-primary w-full gap-2 whitespace-nowrap ${uploading ? "btn-disabled" : ""}`}
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>
              {uploading ? "Uploading..." : multiple || images.length === 0 ? "Upload Image" : "Replace Image"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {images.length > 0 ? (
        <div
          className={`grid gap-2.5 pt-2 ${
            compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4 gap-3"
          }`}
        >
          {images.map((img) => (
            <div
              key={img.publicId}
              className="relative group rounded-xl overflow-hidden border border-base-300 bg-base-200"
            >
              <div className="relative h-24 w-full">
                <Image
                  src={optimizeCloudinaryUrl(img.url, 300)}
                  alt={img.alt}
                  fill
                  sizes="150px"
                  className="object-cover"
                />
              </div>
              <p className="text-[11px] p-1.5 truncate text-neutral/80" title={img.alt}>
                {img.alt}
              </p>
              {onRemove ? (
                <button
                  type="button"
                  onClick={() => handleDelete(img.publicId)}
                  aria-label="Delete image"
                  className="btn btn-xs btn-circle btn-error text-white absolute top-1.5 right-1.5"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
