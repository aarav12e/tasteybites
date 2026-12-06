"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { adminLoginSchema, type AdminLoginInput } from "@tasteiy/shared";
import { Lock } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

export default function AdminLoginPage() {
  const params = useParams<{ adminPath: string }>();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginInput>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { adminId: "", password: "", totpCode: "" },
  });

  const onSubmit = async (values: AdminLoginInput) => {
    try {
      await apiFetch("/admin/login", {
        method: "POST",
        isAdmin: true,
        body: JSON.stringify(values),
      });
      notify.success("Welcome back to Tasteiy Control Room");
      router.replace(`/${params.adminPath}/dashboard`);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Invalid credentials");
    }
  };

  return (
    <main className="min-h-screen bg-neutral flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-base-100 border border-base-300 rounded-box p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 rounded-2xl bg-primary text-primary-content mx-auto flex items-center justify-center mb-2">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-neutral">Tasteiy Control Room</h1>
          <p className="text-xs text-neutral/70">Authorized owner access only</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label-text text-xs font-medium">Admin ID *</label>
            <input
              type="text"
              autoComplete="username"
              className="input input-bordered w-full bg-base-200 mt-1"
              {...register("adminId")}
            />
            {errors.adminId ? (
              <p className="text-xs text-error mt-1">{errors.adminId.message}</p>
            ) : null}
          </div>

          <div>
            <label className="label-text text-xs font-medium">Password *</label>
            <input
              type="password"
              autoComplete="current-password"
              className="input input-bordered w-full bg-base-200 mt-1"
              {...register("password")}
            />
            {errors.password ? (
              <p className="text-xs text-error mt-1">{errors.password.message}</p>
            ) : null}
          </div>

          <div>
            <label className="label-text text-xs font-medium">2FA Code (if enabled)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="6-digit Authenticator code"
              className="input input-bordered w-full bg-base-200 mt-1"
              {...register("totpCode")}
            />
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? "Verifying..." : "Sign In"}
          </button>
        </form>
      </div>
    </main>
  );
}
