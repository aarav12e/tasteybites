"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  userProfileUpdateSchema,
  type AuthSessionUser,
  type UserProfileDTO,
  type UserProfileUpdateInput,
} from "@tasteiy/shared";
import { CheckCircle2, Loader2, Phone } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { notify } from "@/lib/notify";

export function ProfileCard({
  user,
  profile,
  onUpdated,
}: {
  user: AuthSessionUser;
  profile: UserProfileDTO | null;
  onUpdated: () => Promise<unknown>;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<UserProfileUpdateInput>({
    resolver: zodResolver(userProfileUpdateSchema),
    defaultValues: { name: "", phone: "" },
  });

  useEffect(() => {
    if (profile) {
      reset({ name: profile.name || user.name || "", phone: profile.phone || "" });
    } else {
      reset({ name: user.name || "", phone: "" });
    }
  }, [profile, user, reset]);

  const onSubmit = async (values: UserProfileUpdateInput) => {
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Could not update profile");
      }

      await onUpdated();
      notify.success("Profile & mobile number saved!");
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to save profile");
    }
  };

  return (
    <section className="lg:col-span-5 bg-base-200/80 border border-base-300 rounded-3xl p-6 space-y-5 h-fit">
      <div className="flex items-center gap-2">
        <Phone className="w-5 h-5 text-secondary" />
        <h2 className="font-heading text-xl font-bold text-neutral">Profile &amp; Contact</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label-text text-xs font-medium">Email (Google / Auth0)</label>
          <input
            type="email"
            value={user.email}
            disabled
            className="input input-bordered w-full bg-base-300/50 text-neutral/70 mt-1"
          />
        </div>

        <div>
          <label className="label-text text-xs font-medium">Full Name *</label>
          <input
            type="text"
            className="input input-bordered w-full bg-base-100 mt-1"
            {...register("name")}
          />
          {errors.name ? <p className="text-xs text-error mt-1">{errors.name.message}</p> : null}
        </div>

        <div>
          <label className="label-text text-xs font-medium">Mobile Number</label>
          <input
            type="tel"
            placeholder="10-digit Indian mobile (e.g. 9876543210)"
            className="input input-bordered w-full bg-base-100 mt-1"
            {...register("phone")}
          />
          {errors.phone ? <p className="text-xs text-error mt-1">{errors.phone.message}</p> : null}
        </div>

        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full rounded-xl gap-2">
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
          Save Profile
        </button>
      </form>
    </section>
  );
}
