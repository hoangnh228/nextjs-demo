import { EntityError, HttpError } from "@/lib/http";
import { clsx, type ClassValue } from "clsx";
import { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { twMerge } from "tailwind-merge";
import { toast } from "sonner";
import jwt from "jsonwebtoken";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const handleErrorApi = <TFieldValues extends FieldValues>({
  error,
  setError,
}: {
  error: unknown;
  setError?: UseFormSetError<TFieldValues>;
}) => {
  if (error instanceof EntityError) {
    error.payload.errors.forEach((error) => {
      setError?.(error.field as Path<TFieldValues>, {
        message: error.message,
        type: "server",
      });
    });
  } else {
    toast.error((error as HttpError).payload.message ?? "Something went wrong");
  }
};

export const normalizePath = (path: string) => {
  return path.startsWith("/") ? path.slice(1) : path;
};

export const decodeJWT = <T>(token: string) => {
  return jwt.decode(token) as T;
};
