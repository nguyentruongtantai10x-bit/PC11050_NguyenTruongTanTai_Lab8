"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { callApi, getToken, logout } from "@/lib/api";
import { formatMoney, formatXu, formatTime } from "@/lib/format";

const FILTERS = [
  { value: "Pending", label: "Chờ duyệt" },
  { value: "Approved", label: "Đã duyệt" },
  { value: "Rejected", label: "Từ chối" },
  { value: "Cancelled", label: "Đã hủy" },
  { value: "", label: "Tất cả" },
];

export default function QuanTriPage() {
  const router = useRouter();
  const [tab, setTab] = useState("topups");
  const [filter, setFilter] = useState("Pending");
  const [orders, setOrders] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [restricted, setRestricted] = useState(false);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [busyId, setBusyId] = useState(0);

  const loadOrders = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const query = filter ? `?status=${filter}` : "";
      const data = await callApi(`/api/admin/topups${query}`);
      setOrders(Array.isArray(data) ? data : data?.items || []);
      setStatus("ready");
    } catch (error) {
      if (error.status === 403) { setRestricted(true); setStatus("ready"); return; }
      if (error.status === 401) { logout(); router.replace("/dang-nhap"); return; }
      setErrorMessage(error.message);
      setStatus("error");
    }
  }, [filter, router]);

  const loadOther = useCallback(async () => {
    try {
      const [accs, chars] = await Promise.all([callApi("/api/admin/accounts"), callApi("/api/admin/characters")]);
      setAccounts(Array.isArray(accs) ? accs : accs?.items || []);
      setCharacters(Array.isArray(chars) ? chars : chars?.items || []);
    } catch (error) {
      if (error.status === 403) setRestricted(true);
      if (error.status === 401) { logout(); router.replace("/dang-nhap"); }
    }
  }, [router]);

  useEffect(() => {
    if (!getToken()) { router.replace("/dang-nhap"); return; }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu sau khi mount
    loadOrders();
  }, [router, loadOrders]);

  useEffect(() => {
    if (tab !== "topups") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu sau khi mount
      loadOther();
    }
  }, [tab, loadOther]);

  async function approve(order) {
    setBusyId(order.id);
    const message = `Xác nhận đã nhận ${formatMoney(order.amount)} với nội dung ${order.transferContent}? Tài khoản ${order.username} sẽ được cộng ${formatXu(order.xuReceived)}.`;
    if (!window.confirm(message)) { setBusyId(0); return; }
    try {
      await callApi(`/api/admin/topups/${order.id}/approve`, "PUT", {});
      await loadOrders();
    } catch (error) {
      window.alert(error.message);
      await loadOrders();
    } finally { setBusyId(0); }
  }

  async function reject(order) {
    setBusyId(order.id);
    const reason = window.prompt("Lý do từ chối đơn nạp:");
    if (!reason || !reason.trim()) { setBusyId(0); return; }
    try {
      await callApi(`/api/admin/topups/${order.id}/reject`, "PUT", { note: reason.trim() });
      await loadOrders();
    } catch (error) {
      window.alert(error.message);
      await loadOrders();
    } finally { setBusyId(0); }
  }

  async function deleteCharacter(character) {
    if (!window.confirm(`Xóa nhân vật ${character.name} của ${character.ownerUsername}? Không khôi phục được.`)) return;
    try {
      await callApi(`/api/admin/characters/${character.id}`, "DELETE");
      setCharacters((current) => current.filter((item) => item.id !== character.id));
    } catch (error) {
      window.alert(error.message);
    }
  }

  if (restricted) {
    return (
      <main className="account-page">
        <div className="wrap">
          <section className="account-panel restricted-panel">
            <h1>Trang này chỉ dành cho quản trị viên</h1>
            <Link className="btn" href="/">Về trang chủ</Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="account-page">
      <div className="wrap">
        <div className="account-heading"><div><span className="section-index">QUẢN TRỊ</span><h1>Bảng điều khiển</h1></div></div>
        <div className="tabs">
          <button type="button" className={tab === "topups" ? "tab active" : "tab"} onClick={() => setTab("topups")}>Đơn nạp</button>
          <button type="button" className={tab === "accounts" ? "tab active" : "tab"} onClick={() => setTab("accounts")}>Tài khoản</button>
          <button type="button" className={tab === "characters" ? "tab active" : "tab"} onClick={() => setTab("characters")}>Nhân vật</button>
        </div>

        {tab === "topups" && (
          <section className="account-panel">
            <div className="filter-row">
              {FILTERS.map((item) => (
                <button key={item.value} type="button" className={filter === item.value ? "filter active" : "filter"} onClick={() => setFilter(item.value)}>{item.label}</button>
              ))}
            </div>
            {status === "loading" && <p className="state-message">Đang tải đơn nạp...</p>}
            {status === "error" && <p className="form-error" role="alert">{errorMessage}</p>}
            {status === "ready" && (
              <table className="character-table admin-table">
                <thead><tr><th>Mã đơn</th><th>Tài khoản</th><th>Gói</th><th className="numeric">Số tiền</th><th className="numeric">Xu</th><th>Nội dung CK</th><th>Thời gian</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.username}<br /><small>{order.accountCode}</small></td>
                      <td>{order.packageName}</td>
                      <td className="numeric">{formatMoney(order.amount)}</td>
                      <td className="numeric">{formatXu(order.xuReceived)}</td>
                      <td>{order.transferContent}</td>
                      <td>{formatTime(order.createdAt)}</td>
                      <td><span className={`status-badge status-${order.status}`}>{order.status}</span></td>
                      <td>
                        {order.status === "Pending" ? (
                          <>
                            <button className="btn small" type="button" disabled={busyId === order.id} onClick={() => approve(order)}>Duyệt</button>
                            <button className="delete-button" type="button" disabled={busyId === order.id} onClick={() => reject(order)}>Từ chối</button>
                          </>
                        ) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {tab === "accounts" && (
          <section className="account-panel">
            <table className="character-table admin-table">
              <thead><tr><th>Id</th><th>Tên đăng nhập</th><th>Vai trò</th><th>Mã TK</th><th className="numeric">Số dư</th><th className="numeric">Số nhân vật</th><th>Ngày tạo</th></tr></thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id}>
                    <td>{account.id}</td><td>{account.username}</td><td>{account.role}</td><td>{account.accountCode}</td>
                    <td className="numeric">{formatXu(account.balance)}</td><td className="numeric">{account.characterCount}</td><td>{formatTime(account.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {tab === "characters" && (
          <section className="account-panel">
            <table className="character-table admin-table">
              <thead><tr><th>Id</th><th>Tên</th><th>Lớp</th><th className="numeric">Cấp</th><th className="numeric">HP</th><th>Chủ sở hữu</th><th>Thao tác</th></tr></thead>
              <tbody>
                {characters.map((character) => (
                  <tr key={character.id}>
                    <td>{character.id}</td><td>{character.name}</td><td>{character.className}</td>
                    <td className="numeric">{character.level}</td><td className="numeric">{character.hp}</td><td>{character.ownerUsername}</td>
                    <td><button className="delete-button" type="button" onClick={() => deleteCharacter(character)}>Xóa</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  );
}
