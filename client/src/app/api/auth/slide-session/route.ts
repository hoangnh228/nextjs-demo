import authApiRequest from "@/apiRequests/auth";
import { HttpError } from "@/lib/http";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  const cookie = await cookies();
  const sessionToken = cookie.get("sessionToken")?.value;

  if (!sessionToken) {
    return Response.json(
      { message: "Session token not found" },
      {
        status: 401,
      }
    );
  }

  try {
    const res = await authApiRequest.slideSessionFromNextServerToServer(
      sessionToken
    );
    const newExpiresDate = new Date(res.payload.data.expiresAt).toUTCString();
    return Response.json(res.payload, {
      status: 200,
      headers: {
        "Set-Cookie": `sessionToken=${sessionToken}; Path=/; HttpOnly; Expires=${newExpiresDate}; SameSite=Lax; Secure;`,
      },
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return Response.json(error.payload, {
        status: error.status,
      });
    }

    return Response.json(
      { message: "Something went wrong" },
      {
        status: 500,
      }
    );
  }
}
