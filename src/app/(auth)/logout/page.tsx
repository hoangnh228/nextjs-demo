"use client";

import authApiRequest from "@/apiRequests/auth";
import { useAppContext } from "@/app/app-provider";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo } from "react";

function Logout() {
  const router = useRouter();
  const pathname = usePathname();
  const { setUser } = useAppContext();
  const searchParams = useSearchParams();
  const sessionToken = searchParams.get("sessionToken");
  const abortController = useMemo(() => new AbortController(), []);
  const signal = abortController.signal;

  useEffect(() => {
    if (sessionToken === localStorage.getItem("sessionToken")) {
      authApiRequest.logoutFromNextClientToNextServer(true, signal).then(() => {
        setUser(null);
        router.push(
          `/login?redirectFrom=${encodeURIComponent(pathname ?? "")}`
        );
      });
    }
    return () => {
      abortController.abort();
    };
  }, [sessionToken, router, pathname, abortController, signal, setUser]);
  return <div>logout</div>;
}

export default function LogoutPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Logout />
    </Suspense>
  );
}
