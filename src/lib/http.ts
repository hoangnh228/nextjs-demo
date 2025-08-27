import envConfig from "@/config";
import { normalizePath } from "@/lib/utils";
import { LoginResType } from "@/schemaValidations/auth.schema";
import { redirect } from "next/navigation";

type CustomOptions = Omit<RequestInit, "method" | "body"> & {
  baseUrl?: string;
  body?: unknown;
};

const ENTITY_ERROR_STATUS = 422;
const UNAUTHORIZED_STATUS = 401;

type EntityErrorPayload = {
  message: string;
  errors: {
    field: string;
    message: string;
  }[];
};

export class HttpError extends Error {
  status: number;
  payload: {
    message: string;
    [key: string]: unknown;
  };

  constructor({ status, payload }: { status: number; payload: unknown }) {
    super("Http Error");
    this.status = status;
    this.payload = payload as EntityErrorPayload;
  }
}

export class EntityError extends HttpError {
  status: typeof ENTITY_ERROR_STATUS;
  payload: EntityErrorPayload;

  constructor({
    status,
    payload,
  }: {
    status: 422;
    payload: EntityErrorPayload;
  }) {
    super({ status, payload });
    this.status = ENTITY_ERROR_STATUS;
    this.payload = payload;
  }
}

let clientLogoutRequest: Promise<Response> | null = null;
export const isClient = () => typeof window !== "undefined";

const request = async <Response>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  url: string,
  options?: CustomOptions | undefined
) => {
  let body: FormData | string | undefined = undefined;
  if (options?.body instanceof FormData) {
    body = options.body;
  } else if (options?.body) {
    body = JSON.stringify(options.body);
  }

  const baseHeaders: Record<string, string> =
    body instanceof FormData ? {} : { "Content-Type": "application/json" };

  if (isClient()) {
    const sessionToken = localStorage.getItem("sessionToken");
    if (sessionToken) {
      baseHeaders.Authorization = `Bearer ${sessionToken}`;
    }
  }

  const baseUrl =
    options?.baseUrl === undefined
      ? envConfig.NEXT_PUBLIC_API_ENDPOINT
      : options.baseUrl;

  const fullUrl = url.startsWith("/")
    ? `${baseUrl}${url}`
    : `${baseUrl}/${url}`;

  const res = await fetch(fullUrl, {
    ...options,
    headers: {
      ...baseHeaders,
      ...options?.headers,
    } as HeadersInit,
    body,
    method,
  });

  const payload: Response = await res.json();
  const data = {
    status: res.status,
    payload,
  };

  if (!res.ok) {
    if (res.status === ENTITY_ERROR_STATUS) {
      throw new EntityError({
        status: res.status,
        payload: payload as EntityErrorPayload,
      });
    } else if (res.status === UNAUTHORIZED_STATUS) {
      if (isClient()) {
        if (!clientLogoutRequest) {
          clientLogoutRequest = fetch("/api/auth/logout", {
            method: "POST",
            body: JSON.stringify({ force: true }),
            headers: {
              ...baseHeaders,
            } as HeadersInit,
          });
        }

        try {
          await clientLogoutRequest;
        } catch (error) {
          console.error(error);
        } finally {
          localStorage.removeItem("sessionToken");
          localStorage.removeItem("expiresAt");
          clientLogoutRequest = null;
          location.href = "/login";
        }
      } else {
        const sessionToken = (
          options?.headers as Record<string, string>
        ).Authorization?.split("Bearer ")[1];
        redirect(`/logout?sessionToken=${sessionToken}`);
      }
    }
    throw new HttpError(data);
  }

  if (isClient()) {
    if (
      ["auth/login", "auth/register"].some(
        (path) => path === normalizePath(url)
      )
    ) {
      const { token, expiresAt } = (payload as LoginResType).data;
      localStorage.setItem("sessionToken", token);
      localStorage.setItem("expiresAt", expiresAt);
    } else if (normalizePath(url) === "/auth/logout") {
      localStorage.removeItem("sessionToken");
      localStorage.removeItem("expiresAt");
    }
  }

  return data;
};

const http = {
  get: <Response>(
    url: string,
    options?: Omit<CustomOptions, "body"> | undefined
  ) => request<Response>("GET", url, options),
  post: <Response>(
    url: string,
    body: unknown,
    options?: Omit<CustomOptions, "body"> | undefined
  ) => request<Response>("POST", url, { ...options, body }),
  put: <Response>(
    url: string,
    body: unknown,
    options?: Omit<CustomOptions, "body"> | undefined
  ) => request<Response>("PUT", url, { ...options, body }),
  delete: <Response>(
    url: string,
    options?: Omit<CustomOptions, "body"> | undefined
  ) => request<Response>("DELETE", url, { ...options }),
};

export default http;
