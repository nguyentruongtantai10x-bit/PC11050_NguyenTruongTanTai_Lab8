"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getRole, getToken, logout } from "@/lib/api";

export default function NavLinks() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc localStorage sau khi mount
    setLoggedIn(Boolean(getToken()));
    setIsAdmin(getRole() === "Admin");
  }, [pathname]);

  function handleLogout() {
    logout();
    setLoggedIn(false);
    setIsAdmin(false);
    router.push("/");
  }

  return (
    <nav className="site-nav" aria-label="Điều hướng chính">
      <Link href="/#lop">Ba lớp</Link>
      <Link href="/#goi-nap">Nạp tiền</Link>
      <Link href="/tai-khoan">Tài khoản</Link>
      {isAdmin && <Link href="/quan-tri">Quản trị</Link>}
      {loggedIn ? (
        <button type="button" className="link-button" onClick={handleLogout}>
          Đăng xuất
        </button>
      ) : (
        <Link href="/dang-nhap">Đăng nhập</Link>
      )}
    </nav>
  );
}
