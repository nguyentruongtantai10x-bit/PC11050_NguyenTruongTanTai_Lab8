"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { callApi } from "@/lib/api";
import { formatMoney, formatXu } from "@/lib/format";

export default function PackageTable() {
  const [state, setState] = useState("loading");
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const data = await callApi("/api/topup-packages");
      setItems(Array.isArray(data) ? data : data?.items || []);
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu sau khi mount
    load();
  }, [load]);

  if (state === "loading") return <p className="state-message">Đang tải bảng giá...</p>;
  if (state === "error") {
    return (
      <div className="state-message">
        <p className="form-error" role="alert">Chưa tải được bảng giá, hãy thử lại sau.</p>
        <button type="button" className="btn btn-secondary" onClick={load}>Thử lại</button>
      </div>
    );
  }

  return (
    <>
      <div className="package-grid">
        {items.map((item) => (
          <article
            className={`package-card home-package${item.name === "Gói Kim Cương" ? " featured" : ""}`}
            key={item.id}
          >
            {item.name === "Gói Kim Cương" && <span className="package-ribbon">PHỔ BIẾN NHẤT</span>}
            <h3>{item.name}</h3>
            <p className="package-price">{formatMoney(item.price)}</p>
            <p className="package-xu">{formatXu(item.xu)}</p>
            {item.bonusXu > 0 && <p className="package-bonus">+{formatXu(item.bonusXu)} thưởng</p>}
            <p className="package-total">Tổng {formatXu(item.totalXu)}</p>
          </article>
        ))}
      </div>
      <div className="hero-actions">
        <Link className="btn" href="/nap-tien">Nạp ngay</Link>
      </div>
      <p className="demo-note">Bản demo phục vụ học tập – không thu tiền thật.</p>
    </>
  );
}
