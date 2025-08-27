import { productApiRequest } from "@/apiRequests/product";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import ProductEditButton from "@/app/products/_components/product-edit-button";
import ProductAddButton from "@/app/products/_components/product-add-button";

export const metadata: Metadata = {
  title: "Products List",
  description: "Generated product list by Hoang",
};

export default async function ProductsPage() {
  const { payload } = await productApiRequest.getList();
  const productList = payload.data;

  return (
    <div className="max-w-screen-lg mx-auto">
      <h1 className="mt-4 text-2xl font-bold">Products List</h1>
      <ProductAddButton />

      <div className="grid grid-cols-3 gap-4">
        {productList.map((product) => (
          <div
            key={product.id}
            className="flex flex-col gap-2 border border-gray-300 p-4 rounded-md"
          >
            <div className="w-full h-48 relative">
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="object-cover w-full h-full"
              />
            </div>
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <p>{product.price}</p>
            <div className="flex gap-2">
              <Link href={`/products/${product.id}`}>View</Link>
              <ProductEditButton product={product} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
