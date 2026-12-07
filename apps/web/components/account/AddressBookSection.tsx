"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  toGoogleMapsHref,
  userAddressInputSchema,
  type UserAddressDTO,
  type UserAddressInput,
} from "@tasteiy/shared";
import { ExternalLink, MapPin, Navigation, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { notify } from "@/lib/notify";
import { GpsLocationInput } from "./GpsLocationInput";

export function AddressBookSection({
  addresses,
  onUpdated,
}: {
  addresses: UserAddressDTO[];
  onUpdated: () => Promise<unknown>;
}) {
  const [editingAddress, setEditingAddress] = useState<UserAddressDTO | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [busyAddressId, setBusyAddressId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<UserAddressInput>({
    resolver: zodResolver(userAddressInputSchema),
    defaultValues: {
      label: "Home",
      line1: "",
      line2: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      gpsLocation: "",
      isDefault: false,
    },
  });

  const openNewAddressForm = () => {
    setEditingAddress(null);
    reset({
      label: "Home",
      line1: "",
      line2: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      gpsLocation: "",
      isDefault: addresses.length === 0,
    });
    setShowAddressForm(true);
  };

  const openEditAddressForm = (addr: UserAddressDTO) => {
    setEditingAddress(addr);
    reset({
      label: addr.label || "Home",
      line1: addr.line1,
      line2: addr.line2 || "",
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      country: addr.country || "India",
      gpsLocation: addr.gpsLocation || "",
      isDefault: addr.isDefault,
    });
    setShowAddressForm(true);
  };

  const onSaveAddress = async (values: UserAddressInput) => {
    try {
      const url = editingAddress
        ? `/api/account/addresses/${editingAddress._id}`
        : "/api/account/addresses";
      const method = editingAddress ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Could not save address");
      }

      await onUpdated();
      setShowAddressForm(false);
      setEditingAddress(null);
      notify.success(editingAddress ? "Address updated!" : "Address added!");
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to save address");
    }
  };

  const handleSetDefault = async (addressId: string) => {
    setBusyAddressId(addressId);
    try {
      const res = await fetch(`/api/account/addresses/${addressId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      if (!res.ok) throw new Error("Could not set default address");
      await onUpdated();
      notify.success("Default delivery address updated");
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyAddressId(null);
    }
  };

  const handleDelete = async (addressId: string) => {
    setBusyAddressId(addressId);
    try {
      const res = await fetch(`/api/account/addresses/${addressId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete address");
      await onUpdated();
      notify.success("Address removed");
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusyAddressId(null);
    }
  };

  return (
    <section className="lg:col-span-7 bg-base-200/80 border border-base-300 rounded-3xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-secondary" />
          <h2 className="font-heading text-xl font-bold text-neutral">Saved Delivery Addresses</h2>
        </div>

        <button
          type="button"
          onClick={openNewAddressForm}
          className="btn btn-sm btn-primary rounded-full gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Address
        </button>
      </div>

      {showAddressForm ? (
        <form
          onSubmit={handleSubmit(onSaveAddress)}
          className="bg-base-100 border border-primary/50 rounded-2xl p-5 space-y-4 animate-fade-up"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-neutral">
              {editingAddress ? "Edit Address" : "New Delivery Address"}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowAddressForm(false);
                setEditingAddress(null);
              }}
              className="btn btn-ghost btn-xs"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-text text-xs font-medium">Label *</label>
              <input
                type="text"
                placeholder="Home, Work, Parents..."
                className="input input-sm input-bordered w-full bg-base-100 mt-1"
                {...register("label")}
              />
              {errors.label ? <p className="text-xs text-error mt-1">{errors.label.message}</p> : null}
            </div>
            <div>
              <label className="label-text text-xs font-medium">Pincode *</label>
              <input
                type="text"
                maxLength={6}
                placeholder="560001"
                className="input input-sm input-bordered w-full bg-base-100 mt-1"
                {...register("pincode")}
              />
              {errors.pincode ? <p className="text-xs text-error mt-1">{errors.pincode.message}</p> : null}
            </div>
          </div>

          <div>
            <label className="label-text text-xs font-medium">Address Line 1 *</label>
            <input
              type="text"
              placeholder="Flat / House No., Building, Street"
              className="input input-sm input-bordered w-full bg-base-100 mt-1"
              {...register("line1")}
            />
            {errors.line1 ? <p className="text-xs text-error mt-1">{errors.line1.message}</p> : null}
          </div>

          <div>
            <label className="label-text text-xs font-medium">Address Line 2 (Optional)</label>
            <input
              type="text"
              placeholder="Landmark / Area"
              className="input input-sm input-bordered w-full bg-base-100 mt-1"
              {...register("line2")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-text text-xs font-medium">City *</label>
              <input
                type="text"
                className="input input-sm input-bordered w-full bg-base-100 mt-1"
                {...register("city")}
              />
              {errors.city ? <p className="text-xs text-error mt-1">{errors.city.message}</p> : null}
            </div>
            <div>
              <label className="label-text text-xs font-medium">State *</label>
              <input
                type="text"
                className="input input-sm input-bordered w-full bg-base-100 mt-1"
                {...register("state")}
              />
              {errors.state ? <p className="text-xs text-error mt-1">{errors.state.message}</p> : null}
            </div>
          </div>

          <GpsLocationInput
            registration={register("gpsLocation")}
            onCaptured={(url) =>
              setValue("gpsLocation", url, { shouldValidate: true, shouldDirty: true })
            }
            error={errors.gpsLocation?.message}
            inputClassName="input input-sm input-bordered w-full bg-base-100"
          />

          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="checkbox checkbox-xs checkbox-primary" {...register("isDefault")} />
            <span className="text-xs font-medium text-neutral">Use as default shipping address</span>
          </label>

          <div className="flex justify-end gap-2">
            <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-sm rounded-xl px-5">
              {isSubmitting ? "Saving..." : "Save Address"}
            </button>
          </div>
        </form>
      ) : null}

      {addresses.length === 0 ? (
        <div className="bg-base-100 border border-base-300 rounded-2xl p-8 text-center space-y-2">
          <p className="font-medium text-neutral">No saved addresses yet</p>
          <p className="text-xs text-neutral/70">
            Add your home or office address so checkout fills automatically next time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className={`bg-base-100 rounded-2xl p-4 border flex flex-col justify-between gap-3 ${
                addr.isDefault ? "border-primary shadow-sm" : "border-base-300"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading font-bold text-neutral">{addr.label}</span>
                  {addr.isDefault ? (
                    <span className="badge badge-xs bg-accent text-accent-content border-none">Default</span>
                  ) : null}
                </div>
                <p className="text-xs text-neutral/85 leading-relaxed">
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ""}
                  <br />
                  {addr.city}, {addr.state} — {addr.pincode}
                </p>
                {(() => {
                  const mapHref = toGoogleMapsHref(addr.gpsLocation);
                  return mapHref ? (
                    <a
                      href={mapHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary hover:underline pt-0.5"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>GPS Pin Saved</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : null;
                })()}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-base-300/70">
                {!addr.isDefault ? (
                  <button
                    type="button"
                    disabled={busyAddressId === addr._id}
                    onClick={() => handleSetDefault(addr._id)}
                    className="text-xs font-semibold text-secondary hover:underline"
                  >
                    Set Default
                  </button>
                ) : (
                  <span className="text-[11px] text-accent font-medium">Ready for checkout</span>
                )}

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditAddressForm(addr)}
                    aria-label={`Edit ${addr.label} address`}
                    className="btn btn-ghost btn-xs btn-circle"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyAddressId === addr._id}
                    onClick={() => handleDelete(addr._id)}
                    aria-label={`Delete ${addr.label} address`}
                    className="btn btn-ghost btn-xs btn-circle text-error"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
