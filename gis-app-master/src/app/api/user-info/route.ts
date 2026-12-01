import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import axios from "axios";

const USER_INFO_API = "/api/Auth/userinfo";

interface UserInfoResponseData {
  id: number;
  userName: string;
  email: string;
  department_Id: number;
  role: string[];
  rights: { rightName: string }[];
}

interface BackendUserInfoSuccessResponse {
  responseCode: number;
  responseMessage: string;
  data: UserInfoResponseData;
}

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const backendRes = await axios.get<BackendUserInfoSuccessResponse>(
      `${process.env.NEXT_PUBLIC_BACKEND_API}${USER_INFO_API}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }
    );

    if (backendRes.status !== 200 || backendRes.data.responseCode !== 200) {
      return NextResponse.json(
        backendRes.data || { error: "Failed to fetch user info from backend" },
        {
          status: backendRes.status || 500,
        }
      );
    }

    return NextResponse.json(backendRes.data.data, { status: 200 });
  } catch (err) {
    console.error("User Info API route error:", err);

    if (axios.isAxiosError(err)) {
      const status = err.response?.status || 500;
      const errorMessage =
        err.response?.data?.responseMessage ||
        err.message ||
        "Failed to fetch user info.";
      return NextResponse.json({ error: errorMessage }, { status });
    }

    return NextResponse.json(
      { error: "An unexpected error occurred while fetching user info." },
      { status: 500 }
    );
  }
}
