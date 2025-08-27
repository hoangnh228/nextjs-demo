"use client";

import { Button } from "@/components/ui/button";
import { isClient } from "@/lib/http";
import Link from "next/link";

export default function ProductAddButton() {
  const isAuthenticated =
    isClient() && Boolean(localStorage.getItem("sessionToken"));
  if (!isAuthenticated) return null;

  return (
    <Link className="m-4 block" href="/products/add">
      <Button>Add Product</Button>
    </Link>
  );
}
