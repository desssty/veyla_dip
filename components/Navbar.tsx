import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import NavbarClient from "./NavbarClient";
import { getNavbarData } from "@/actions/public/navbar";

export default async function Navbar() {
  const session = await getServerSession(authOptions);

  const navbarData = await getNavbarData();

  return (
    <NavbarClient
      collections={navbarData?.data?.collections ?? []}
      categories={navbarData?.data?.categories ?? []}
      isLoggedIn={!!session}
      userRole={session?.user?.role as "USER" | "ADMIN"}
    />
  );
}
