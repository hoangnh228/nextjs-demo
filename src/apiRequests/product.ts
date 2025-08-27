import http from "@/lib/http";
import { MessageResType } from "@/schemaValidations/common.schema";
import {
  CreateProductBodyType,
  ProductListResType,
  ProductResType,
} from "@/schemaValidations/product.schema";

export const productApiRequest = {
  getList: () => http.get<ProductListResType>("/products"),
  getDetail: (id: number) => http.get<ProductResType>(`/products/${id}`),
  create: (body: CreateProductBodyType) =>
    http.post<ProductResType>("/products", body),
  update: (id: number, body: CreateProductBodyType) =>
    http.put<ProductResType>(`/products/${id}`, body),
  delete: (id: number) => http.delete<MessageResType>(`/products/${id}`),
  uploadImage: (body: FormData) =>
    http.post<{ message: string; data: string }>("/media/upload", body),
};
