"use client";

import authApiRequest from "@/apiRequests/auth";
import { Button } from "@/components/ui/button";
import { handleErrorApi } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";
import { useAppContext } from "@/app/app-provider";

export default function ButtonLogout() {
  const router = useRouter();
  const pathname = usePathname();
  const { setUser } = useAppContext();
  const handleLogout = async () => {
    try {
      await authApiRequest.logoutFromNextClientToNextServer();
      router.push("/login");
    } catch (error) {
      handleErrorApi({ error });
      authApiRequest.logoutFromNextClientToNextServer(true).then(() => {
        router.push(`/login?redirect=${pathname}`);
      });
    } finally {
      localStorage.removeItem("sessionToken");
      localStorage.removeItem("expiresAt");
      setUser(null);
      router.refresh();
    }
  };

  return (
    <Button size="sm" onClick={handleLogout}>
      Logout
    </Button>
  );
}
