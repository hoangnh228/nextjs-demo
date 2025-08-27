import authApiRequest from "@/apiRequests/auth";
import { HttpError } from "@/lib/http";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  const res = await request.json();
  const force = res.force;

  if (force) {
    return Response.json(
      { message: "Session token not found, force logout" },
      {
        status: 200,
        headers: {
          "Set-Cookie": `sessionToken=; Path=/; HttpOnly; Max-Age=0`,
        },
      }
    );
  }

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
    const res = await authApiRequest.logoutFromNextServerToServer(sessionToken);
    return Response.json(res.payload, {
      status: 200,
      headers: {
        "Set-Cookie": `sessionToken=; Path=/; HttpOnly; Max-Age=0`,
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
