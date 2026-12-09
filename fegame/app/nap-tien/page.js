"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { callApi, getToken, logout } from "@/lib/api";
import { formatMoney, formatXu, formatTime } from "@/lib/format";
import { bankDemo } from "@/lib/bank-demo";

const STATUS_LABELS = {
  Pending: "Chờ duyệt",
  Approved: "Đã duyệt",
  Rejected: "Từ chối",
  Cancelled: "Đã hủy",
};

export default function NapTienPage() {
  const router = useRouter();
  const [account, setAccount] = useState(null);
  const [packages, setPackages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [createError, setCreateError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const [me, pkgs, list] = await Promise.all([
        callApi("/api/accounts/me"),
        callApi("/api/topup-packages"),
        callApi("/api/topups"),
      ]);
      setAccount(me);
      setPackages(Array.isArray(pkgs) ? pkgs : pkgs?.items || []);
      setOrders(Array.isArray(list) ? list : list?.items || []);
      setStatus("ready");
    } catch (error) {
      if (error.status === 401) { logout(); router.replace("/dang-nhap"); return; }
      setErrorMessage(error.message);
      setStatus("error");
    }
  }, [router]);

  useEffect(() => {
    if (!getToken()) { router.replace("/dang-nhap"); return; }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- tải dữ liệu sau khi mount
    load();
  }, [router, load]);

  const pending = orders.find((order) => order.status === "Pending");

  async function createOrder(pkg) {
    if (busy || pending) return;
    setBusy(true);
    setCreateError("");
    if (!window.confirm(`Tạo đơn nạp ${pkg.name} – ${formatMoney(pkg.price)}?`)) { setBusy(false); return; }
    try {
      await callApi("/api/topups", "POST", { packageId: pkg.id });
      await load();
    } catch (error) {
      if (error.status === 401) { logout(); router.replace("/dang-nhap"); return; }
      setCreateError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function cancelOrder() {
    if (!pending || busy) return;
    if (!window.confirm("Hủy đơn nạp này?")) return;
    setBusy(true);
    try {
      await callApi(`/api/topups/${pending.id}/cancel`, "PUT", {});
      await load();
    } catch (error) {
      if (error.status === 401) { logout(); router.replace("/dang-nhap"); return; }
      window.alert(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function copyContent() {
    if (!pending) return;
    await navigator.clipboard.writeText(pending.transferContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="account-page">
      <div className="wrap">
        <div className="account-heading">
          <div><span className="section-index">NẠP XU</span><h1>Nạp tiền demo</h1></div>
          <button className="btn btn-secondary" type="button" onClick={load}>Làm mới</button>
        </div>

        {status === "loading" && <p className="state-message">Đang tải dữ liệu nạp tiền...</p>}
        {status === "error" && (
          <div className="state-message">
            <p className="form-error" role="alert">{errorMessage}</p>
            <button className="btn btn-secondary" type="button" onClick={load}>Thử lại</button>
          </div>
        )}
        {status === "ready" && (
          <>
            <section className="topup-hero">
              <span className="section-index">NẠP XU</span>
              <h1>NẠP XU</h1>
              <p>Chọn gói · chuyển khoản · admin duyệt</p>
              <div className="topup-steps">
                <p><span>01</span> Chọn gói</p>
                <p><span>02</span> Chuyển khoản</p>
                <p><span>03</span> Admin duyệt</p>
              </div>
            </section>

            <section className="account-panel topup-balance">
              <p>Số dư hiện tại: <strong>{formatXu(account?.balance || 0)}</strong></p>
              <p>Mã tài khoản: <strong className="account-code-inline">{account?.accountCode}</strong></p>
            </section>

            {createError && <p className="form-error" role="alert">{createError}</p>}

            <section className="account-panel">
              <h2>Chọn gói</h2>
              {pending && <p className="demo-note">Bạn đang có đơn chờ duyệt. Hãy chờ admin xử lý hoặc hủy đơn đó trước khi chọn gói khác.</p>}
              <div className="package-grid">
                {packages.map((pkg) => (
                  <article
                    className={`package-card${pkg.name === "Gói Kim Cương" ? " featured" : ""}`}
                    key={pkg.id}
                  >
                    {pkg.name === "Gói Kim Cương" && <span className="package-ribbon">PHỔ BIẾN NHẤT</span>}
                    <h3>{pkg.name}</h3>
                    <p className="package-price">{formatMoney(pkg.price)}</p>
                    <p className="package-xu">{formatXu(pkg.xu)}</p>
                    {pkg.bonusXu > 0 && <p className="package-bonus">+{formatXu(pkg.bonusXu)} thưởng</p>}
                    <p className="package-total">Tổng {formatXu(pkg.totalXu)}</p>
                    <button className="btn" type="button" disabled={busy || Boolean(pending)} onClick={() => createOrder(pkg)}>Chọn gói này</button>
                  </article>
                ))}
              </div>
            </section>

            {pending && (
              <section className="account-panel transfer-panel">
                <h2><span className="demo-badge">DEMO</span> Hướng dẫn chuyển khoản</h2>
                <p>Không chuyển tiền thật. Đây chỉ là bài lab.</p>
                <div className="qr-demo" aria-hidden="true" />
                <dl className="transfer-list">
                  <div><dt>Ngân hàng</dt><dd>{bankDemo.bank}</dd></div>
                  <div><dt>Số tài khoản</dt><dd>{bankDemo.account}</dd></div>
                  <div><dt>Chủ tài khoản</dt><dd>{bankDemo.owner}</dd></div>
                  <div><dt>Số tiền</dt><dd>{formatMoney(pending.amount)}</dd></div>
                  <div><dt>Nội dung chuyển khoản</dt><dd className="transfer-code">{pending.transferContent}</dd></div>
                  <div><dt>Thời gian tạo</dt><dd>{formatTime(pending.createdAt)}</dd></div>
                </dl>
                <div className="hero-actions">
                  <button className="btn btn-secondary" type="button" onClick={copyContent}>{copied ? "Đã chép" : "Sao chép"}</button>
                  <button className="delete-button" type="button" disabled={busy} onClick={cancelOrder}>Hủy đơn</button>
                </div>
                <p className="demo-note">Sau khi admin xác nhận, Xu sẽ được cộng vào tài khoản.</p>
              </section>
            )}

            <section className="account-panel">
              <h2>Lịch sử đơn nạp</h2>
              <div className="table-scroll">
              <table className="character-table">
                <thead><tr><th>Mã đơn</th><th>Gói</th><th className="numeric">Số tiền</th><th className="numeric">Xu</th><th>Trạng thái</th><th>Thời gian</th><th>Ghi chú</th></tr></thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td><td>{order.packageName}</td>
                      <td className="numeric">{formatMoney(order.amount)}</td>
                      <td className="numeric">{formatXu(order.xuReceived)}</td>
                      <td><span className={`status-badge status-${order.status}`}>{STATUS_LABELS[order.status] || order.status}</span></td>
                      <td>{formatTime(order.createdAt)}</td>
                      <td>{order.note || ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
