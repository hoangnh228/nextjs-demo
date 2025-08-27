"use client";

import authApiRequest from "@/apiRequests/auth";
import { differenceInHours } from "date-fns";
import { useEffect } from "react";

export default function SlideSession() {
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const expiresAt = new Date(localStorage.getItem("expiresAt") ?? "");

      if (differenceInHours(expiresAt, now) < 1) {
        slideSession();
      }
    }, 1000 * 60 * 60);

    return () => clearInterval(interval);
  }, []);

  const slideSession = async () => {
    const res = await authApiRequest.slideSessionFromNextClientToNextServer();
    localStorage.setItem("expiresAt", res.payload.data.expiresAt);
  };

  return null;
}
