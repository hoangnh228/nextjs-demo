import accountApiRequest from "@/apiRequests/account";
import Profile from "@/app/me/profile";
import ProfileForm from "@/app/me/profile-form";
import { Metadata } from "next";
import { cookies } from "next/headers";

export const metadata: Metadata = {
  title: "Profile",
  description: "Profile page by Hoang",
};

export default async function MeProfile() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("sessionToken")?.value;

  const res = await accountApiRequest.me(sessionToken ?? "");

  return (
    <div className="max-w-screen-lg mx-auto">
      <h1 className="mt-4 text-2xl font-bold">Profile Page</h1>
      <p className="mt-4">Hello {res.payload.data.name as string}</p>
      <Profile />
      <ProfileForm profile={res.payload.data} />
    </div>
  );
}
