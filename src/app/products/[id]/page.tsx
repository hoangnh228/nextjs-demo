import { productApiRequest } from "@/apiRequests/product";
import { baseOpenGraph } from "@/app/shared-metadata";
import envConfig from "@/config";
import Image from "next/image";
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
  const url = `${envConfig.NEXT_PUBLIC_API_ENDPOINT}/products/${id}`;

  return {
    title: product?.name,
    description: product?.description,
    openGraph: {
      title: product?.name,
      description: product?.description,
      url,
      siteName: "Demo Nextjs",
      images: [
        {
          url: product?.image,
          alt: product?.name,
        },
      ],
      ...baseOpenGraph,
    },
    alternates: {
      canonical: url,
    },
  };
}

export default async function ProductDetail({ params }: Props) {
  const { id } = await params;
  const product = await getDetail(Number(id));

  if (!product) {
    return <div>Product not found</div>;
  }

  return (
    <div className="max-w-screen-lg mx-auto">
      <h1 className="mt-4 text-2xl font-bold">Product Detail</h1>
      <Image
        src={product.image}
        alt={product.name}
        width={500}
        height={500}
        className="mt-4"
      />
      <p className="mt-4">Product Name: {product.name}</p>
      <p className="mt-4">Product Price: {product.price}</p>
    </div>
  );
}
