"use client";

import { useEffect } from "react";
import accountApiRequest from "@/apiRequests/account";
import { handleErrorApi } from "@/lib/utils";
export default function Profile() {
  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const res = await accountApiRequest.meClient();
        console.log("res from meClient", res);
      } catch (error) {
        handleErrorApi({ error });
      }
    };
    fetchRequest();
  }, []);
  return <div>Profile</div>;
}
