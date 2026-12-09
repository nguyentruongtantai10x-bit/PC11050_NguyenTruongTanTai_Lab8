"use client";

import { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/api";

export default function ClassStats() {
  const [state, setState] = useState("loading");
  const [items, setItems] = useState([]);

  const load = useCallback(async () => {
    setState("loading");
    try {
      const data = await callApi("/api/classes");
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

  if (state === "loading") return <p className="state-message">Đang tải chỉ số lớp...</p>;
  if (state === "error") {
    return (
      <div className="state-message">
        <p className="form-error" role="alert">Chưa tải được chỉ số lớp, hãy thử lại sau.</p>
        <button type="button" className="btn btn-secondary" onClick={load}>Thử lại</button>
      </div>
    );
  }

  return (
    <div className="class-grid compact">
      {items.map((item) => (
        <article className="stat-card" key={item.id}>
          <h3>{item.name}</h3>
          <ul className="class-stats">
            <li>HP: {item.baseHp} (+{item.hpPerLevel}/cấp)</li>
            <li>Công: {item.baseAttack} (+{item.attackPerLevel}/cấp)</li>
            <li>Thủ: {item.baseDefense} (+{item.defensePerLevel}/cấp)</li>
          </ul>
        </article>
      ))}
    </div>
  );
}
