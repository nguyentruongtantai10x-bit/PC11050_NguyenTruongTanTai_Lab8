"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { callApi, getToken, logout } from "@/lib/api";
import { formatXu, formatTime } from "@/lib/format";

export default function TaiKhoanPage() {
  const router = useRouter();
  const [account, setAccount] = useState(null);
  const [classes, setClasses] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [name, setName] = useState("");
  const [classId, setClassId] = useState(1);
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const [me, classData, chars] = await Promise.all([
        callApi("/api/accounts/me"),
        callApi("/api/classes"),
        callApi("/api/characters"),
      ]);
      setAccount(me);
      setClasses(Array.isArray(classData) ? classData : classData?.items || []);
      setCharacters(Array.isArray(chars) ? chars : chars?.items || []);
      setStatus(Array.isArray(chars) && chars.length > 0 ? "ready" : "empty");
      if (Array.isArray(classData) && classData.length > 0) setClassId(classData[0].id);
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

  function handleUnauthorized(error) {
    if (error.status === 401) { logout(); router.replace("/dang-nhap"); return true; }
    return false;
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (creating) return;
    setCreating(true);
    setCreateError("");
    try {
      const created = await callApi("/api/characters", "POST", { name: name.trim(), classId });
      setCharacters((current) => [...current, created]);
      setStatus("ready");
      setName("");
    } catch (error) {
      if (!handleUnauthorized(error)) setCreateError(error.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(character) {
    if (!window.confirm(`Xóa nhân vật ${character.name} ? Không khôi phục được.`)) return;
    try {
      await callApi(`/api/characters/${character.id}`, "DELETE");
      setCharacters((current) => {
        const next = current.filter((item) => item.id !== character.id);
        setStatus(next.length > 0 ? "ready" : "empty");
        return next;
      });
    } catch (error) {
      if (!handleUnauthorized(error)) window.alert(error.message);
    }
  }

  async function handlePassword(event) {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");
    if (newPassword !== confirmPassword) { setPasswordError("Mật khẩu nhập lại không khớp."); return; }
    try {
      await callApi("/api/accounts/me/password", "PUT", {
        currentPassword,
        newPassword,
      });
      setPasswordSuccess("Đã đổi mật khẩu");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch (error) {
      if (!handleUnauthorized(error)) setPasswordError(error.message);
    }
  }

  async function copyCode() {
    if (!account) return;
    await navigator.clipboard.writeText(account.accountCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="account-page">
      <div className="wrap">
        <div className="account-heading">
          <div>
            <span className="section-index">TÀI KHOẢN</span>
            <h1>Xin chào {account?.username || ""}</h1>
          </div>
          <button className="btn btn-secondary" type="button" onClick={() => { logout(); router.push("/"); }}>Đăng xuất</button>
        </div>

        {account && (
          <section className="account-panel account-card">
            <div>
              <p className="card-label">Mã tài khoản</p>
              <p className="account-code">{account.accountCode}</p>
            </div>
            <div className="account-meta">
              <p>Vai trò: <strong>{account.role}</strong></p>
              <p>Số dư: <strong>{formatXu(account.balance)}</strong></p>
              <p>Ngày tạo: {formatTime(account.createdAt)}</p>
            </div>
            <div className="hero-actions">
              <button className="btn btn-secondary" type="button" onClick={copyCode}>{copied ? "Đã chép" : "Sao chép"}</button>
              <Link className="btn" href="/nap-tien">Nạp thêm</Link>
            </div>
          </section>
        )}

        <section className="account-panel">
          <h2>Đổi mật khẩu</h2>
          <form className="create-form password-form" onSubmit={handlePassword}>
            <input type="password" placeholder="Mật khẩu hiện tại" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            <input type="password" placeholder="Mật khẩu mới" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} maxLength={100} />
            <input type="password" placeholder="Nhập lại mật khẩu mới" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} maxLength={100} />
            <button className="btn" type="submit">Đổi mật khẩu</button>
          </form>
          {passwordError && <p className="form-error" role="alert">{passwordError}</p>}
          {passwordSuccess && <p className="form-success" role="status">{passwordSuccess}</p>}
        </section>

        <section className="account-panel">
          <h2>Tạo nhân vật</h2>
          <form className="create-form" onSubmit={handleCreate}>
            <div><label htmlFor="char-name">Tên nhân vật</label><input id="char-name" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={50} /></div>
            <div>
              <label htmlFor="char-class">Lớp</label>
              <select id="char-class" value={classId} onChange={(e) => setClassId(Number(e.target.value))}>
                {classes.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
              </select>
            </div>
            <button className="btn" type="submit" disabled={creating}>{creating ? "Đang tạo..." : "Tạo nhân vật"}</button>
          </form>
          {createError && <p className="form-error" role="alert">{createError}</p>}
        </section>

        <section className="account-panel">
          <h2>Danh sách nhân vật</h2>
          {status === "loading" && <p className="state-message">Đang tải nhân vật...</p>}
          {status === "error" && (
            <div className="state-message">
              <p className="form-error" role="alert">{errorMessage}</p>
              <button className="btn btn-secondary" type="button" onClick={load}>Thử lại</button>
            </div>
          )}
          {status === "empty" && <p className="state-message">Chưa có nhân vật nào. Tạo nhân vật đầu tiên ở trên.</p>}
          {status === "ready" && (
            <table className="character-table">
              <thead><tr><th>Tên</th><th>Lớp</th><th className="numeric">Cấp</th><th className="numeric">HP</th><th className="numeric">Công</th><th className="numeric">Thủ</th><th><span className="sr-only">Xóa</span></th></tr></thead>
              <tbody>
                {characters.map((character) => (
                  <tr key={character.id}>
                    <td>{character.name}</td><td>{character.className}</td>
                    <td className="numeric">{character.level}</td><td className="numeric">{character.hp}</td>
                    <td className="numeric">{character.attack}</td><td className="numeric">{character.defense}</td>
                    <td><button className="delete-button" type="button" aria-label={`Xóa ${character.name}`} onClick={() => handleDelete(character)}>Xóa</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}
