import { productApiRequest } from "@/apiRequests/product";
import { EntityError, HttpError } from "@/lib/http";
import { ProductResType } from "@/schemaValidations/product.schema";
import { notFound } from "next/navigation";
import ProductAddForm from "@/app/products/_components/product-add-form";
import { cache } from "react";

const getDetail = cache(async (id: number) => {
  const { payload } = await productApiRequest.getDetail(id);
  return payload.data;
});

type Props = {
  params: Promise<{ id: string }>;
  searchParams: { [key: string]: string | string[] | undefined };
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const product = await getDetail(Number(id));

  return {
    title: `Edit ${product?.name}`,
    description: `Edit product ${product?.name} by Hoang`,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  let product: ProductResType["data"] | null = null;
  try {
    product = await getDetail(Number(id));
  } catch (error) {
    if (error instanceof EntityError) {
      if (error.payload.errors.some((err) => err.field === "id")) {
        notFound();
      }
      throw error;
    }
    if (error instanceof HttpError) {
      if (error.status === 404) {
        notFound();
      }
      throw new Error("Something went wrong");
    }
  }

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold">Edit Product</h2>
      <ProductAddForm product={product} />
    </div>
  );
}
