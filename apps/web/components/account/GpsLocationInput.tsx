"use client";

import { LocateFixed } from "lucide-react";
import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { notify } from "@/lib/notify";

export function GpsLocationInput({
  registration,
  onCaptured,
  error,
  inputClassName = "input input-bordered w-full bg-base-100",
}: {
  registration: UseFormRegisterReturn;
  onCaptured: (mapsUrl: string) => void;
  error?: string;
  inputClassName?: string;
}) {
  const [locating, setLocating] = useState(false);

  const handleUseCurrentGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      notify.error("GPS location is not supported in this browser — paste a Google Maps link instead.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
        onCaptured(mapsUrl);
        notify.success("Current GPS location captured!");
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          notify.error("Location access denied — paste your Google Maps link manually.");
        } else {
          notify.error("Could not detect GPS location. You can paste a Google Maps link instead.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="label-text text-xs font-medium">
          GPS Location / Google Maps Pin Link (Optional)
        </label>
        <button
          type="button"
          disabled={locating}
          onClick={handleUseCurrentGps}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary hover:underline disabled:opacity-50"
        >
          <LocateFixed className="w-3.5 h-3.5" />
          {locating ? "Detecting GPS..." : "Use Current GPS"}
        </button>
      </div>
      <input
        type="text"
        placeholder="Paste Google Maps link (https://maps.app.goo.gl/...) or 25.5941, 85.1376"
        className={inputClassName}
        {...registration}
      />
      <p className="text-[11px] text-neutral/60">
        Helps our delivery partner find your exact doorstep faster.
      </p>
      {error ? <p className="text-xs text-error">{error}</p> : null}
    </div>
  );
}
