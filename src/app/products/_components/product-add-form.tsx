"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { handleErrorApi } from "@/lib/utils";
import { useRef, useState } from "react";
import { z } from "zod";
import {
  CreateProductBody,
  CreateProductBodyType,
  ProductResType,
} from "@/schemaValidations/product.schema";
import { productApiRequest } from "@/apiRequests/product";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
import { X } from "lucide-react";

type ProductFormInput = z.input<typeof CreateProductBody>;

export default function ProductAddForm({
  product,
}: {
  product: ProductResType["data"] | null;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();
  const form = useForm<ProductFormInput, unknown, CreateProductBodyType>({
    resolver: zodResolver(CreateProductBody),
    defaultValues: {
      name: product?.name ?? "",
      price: product?.price ?? 0,
      description: product?.description ?? "",
      image: product?.image ?? "",
    },
  });

  const image = form.watch("image");

  // 2. Define a submit handler.
  async function onSubmit(values: CreateProductBodyType) {
    if (loading) return;
    setLoading(true);

    try {
      let imageUrl = product?.image ?? "";
      if (file) {
        const formData = new FormData();
        formData.append("file", file as Blob);
        const uploadRes = await productApiRequest.uploadImage(formData);
        imageUrl = uploadRes.payload.data;
      }

      const body = {
        ...values,
        image: imageUrl,
      };

      const res = product
        ? await productApiRequest.update(product.id, body)
        : await productApiRequest.create(body);

      toast.success(
        product ? "Update product successful" : "Create product successful",
        {
          description: res.payload.message as string,
        }
      );

      router.push("/products");
    } catch (error) {
      handleErrorApi({ error, setError: form.setError });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-2 max-w-[400px] flex-shrink-0 w-full"
        noValidate
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Product name" type="text" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price</FormLabel>
              <FormControl>
                <Input
                  placeholder="100000"
                  type="number"
                  {...field}
                  value={
                    typeof field.value === "number"
                      ? field.value
                      : Number(field.value ?? 0)
                  }
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Product description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="image"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Image</FormLabel>
              <FormControl>
                <Input
                  ref={fileInputRef}
                  placeholder="Product image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const selectedFile = e.target.files?.[0];
                    if (selectedFile) {
                      setFile(selectedFile);
                      field.onChange(
                        "http://localhost:3000/" + selectedFile.name
                      );
                    }
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {(file || image) && (
          <div className="flex items-center gap-2">
            <Image
              src={file ? URL.createObjectURL(file) : image}
              alt="Product image"
              width={128}
              height={128}
              className="w-32 h-32 object-cover"
            />
            <Button
              type="button"
              variant={"destructive"}
              size="icon"
              className="rounded-full"
              onClick={() => {
                setFile(null);
                form.setValue("image", "");
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
            >
              <X className="w-4 h-4" /> Delete
            </Button>
          </div>
        )}
        <Button className="mt-4 w-full" type="submit" disabled={loading}>
          {loading ? "Loading..." : product ? "Update" : "Create"}
        </Button>
      </form>
    </Form>
  );
}
