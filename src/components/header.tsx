"use client";

import { useAppContext } from "@/app/app-provider";
import ButtonLogout from "@/components/button-logout";
import { ModeToggle } from "@/components/mode-toggle";
import Link from "next/link";

export default function Header() {
  const { user } = useAppContext();
  return (
    <div>
      <ul className="flex items-center space-x-4">
        <li>
          <ModeToggle />
        </li>
        <li>
          <Link href="/products">Products</Link>
        </li>
        {user ? (
          <>
            <li>
              <Link href={"/me"}>Hello, {user.name}</Link>
            </li>
            <li>
              <ButtonLogout />
            </li>
          </>
        ) : (
          <>
            <li>
              <Link href="/login">Login</Link>
            </li>
            <li>
              <Link href="/register">Register</Link>
            </li>
          </>
        )}
      </ul>
    </div>
  );
}
