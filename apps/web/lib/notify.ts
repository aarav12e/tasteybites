"use client";

import toast from "react-hot-toast";

export const notify = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
  info: (message: string) => toast(message),
  promise: <T>(
    promise: Promise<T>,
    messages: { loading: string; success: string; error: string | ((err: unknown) => string) }
  ) => toast.promise(promise, messages),
};
