"use client";

import DeleteProduct from "@/app/products/_components/delete-product";
import { Button } from "@/components/ui/button";
import { isClient } from "@/lib/http";
import { ProductResType } from "@/schemaValidations/product.schema";
import Link from "next/link";

export default function ProductEditButton({
  product,
}: {
  product: ProductResType["data"] | null;
}) {
  if (!product) return null;

  const isAuthenticated =
    isClient() && Boolean(localStorage.getItem("sessionToken"));
  if (!isAuthenticated) return null;

  return (
    <>
      <Link href={`/products/${product.id}/edit`}>
        <Button variant={"outline"}>Edit</Button>
      </Link>
      <DeleteProduct product={product} />
    </>
  );
}
