import { LOGIN_API } from "@/services/endpoints";
import { NextRequest, NextResponse } from "next/server";
import { serialize } from "cookie";
import axios from "axios";
import { LoginRouteResponse, LoginResponse } from "@/features/auth";

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json();

    const backendRes = await axios.post<LoginResponse>(
      `${process.env.NEXT_PUBLIC_BACKEND_API}${LOGIN_API}`,
      {
        username,
        password,
      }
    );

    if (backendRes.status !== 200) {
      return NextResponse.json(
        backendRes.data || { error: "Backend login failed" },
        {
          status: backendRes.status,
        }
      );
    }

    const { token, expiration, userData, userProfile, role, rights } =
      backendRes.data.data;

    const response = NextResponse.json<LoginRouteResponse>(
      {
        message: "Login successfull",
        user: userData,
      },
      {
        status: 200,
      }
    );

    const tokenCookie = serialize("token", `Bearer ${token}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(expiration),
      sameSite: "lax",
    });

    response.headers.append("Set-Cookie", tokenCookie);

    if (userData) {
      const userNameCookie = serialize("userName", userData.userName, {
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: new Date(expiration),
        sameSite: "lax",
      });
      response.headers.append("Set-Cookie", userNameCookie);

      const userIdCookie = serialize("userId", userData.id.toString(), {
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: new Date(expiration),
        sameSite: "lax",
      });
      response.headers.append("Set-Cookie", userIdCookie);

      const emailCookie = serialize("email", userData.email, {
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: new Date(expiration),
        sameSite: "lax",
      });
      response.headers.append("Set-Cookie", emailCookie);
    }

    if (userProfile?.department_Id !== undefined) {
      const departmentIdCookie = serialize(
        "departmentId",
        userProfile.department_Id.toString(),
        {
          secure: process.env.NODE_ENV === "production",
          path: "/",
          expires: new Date(expiration),
          sameSite: "lax",
        }
      );
      response.headers.append("Set-Cookie", departmentIdCookie);
    }

    if (role && role.length > 0) {
      const roleCookie = serialize("role", role[0], {
        secure: process.env.NODE_ENV === "production",
        path: "/",
        expires: new Date(expiration),
        sameSite: "lax",
      });
      response.headers.append("Set-Cookie", roleCookie);
    }

    if (rights && rights.length > 0) {
      const rightsCookie = serialize(
        "rights",
        JSON.stringify(rights.map((r: { rightName: string }) => r.rightName)),
        {
          secure: process.env.NODE_ENV === "production",
          path: "/",
          expires: new Date(expiration),
          sameSite: "lax",
        }
      );
      response.headers.append("Set-Cookie", rightsCookie);
    }

    return response;
  } catch (err) {
    console.error("Login API route error:", err);

    if (axios.isAxiosError(err)) {
      const status = err.response?.status || 500;
      const errorMessage =
        err.response?.data?.responseMessage ||
        err.message ||
        "Login failed due to backend error.";
      return NextResponse.json({ error: errorMessage }, { status });
    }

    return NextResponse.json(
      { error: "An unexpected error occurred during login." },
      { status: 500 }
    );
  }
}
