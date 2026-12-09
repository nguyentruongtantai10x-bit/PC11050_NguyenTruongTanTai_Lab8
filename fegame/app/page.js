import Image from "next/image";
import Link from "next/link";
import ClassStats from "@/components/ClassStats";
import PackageTable from "@/components/PackageTable";

const classes = [
  { name: "Warrior", art: "/images/lop-warrior.svg", alt: "Biểu tượng chiến binh", text: "Đi đầu trận tuyến, giữ vững đội hình trước đòn địch." },
  { name: "Mage", art: "/images/lop-mage.svg", alt: "Biểu tượng pháp sư", text: "Dùng phép thuật để kết liễu kẻ địch từ xa." },
  { name: "Archer", art: "/images/lop-archer.svg", alt: "Biểu tượng cung thủ", text: "Bắn chính xác từ rìa chiến trường, mở đường cho đội." },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <Image className="hero-art" src="/images/nen-suong.svg" alt="Làn sương bao phủ lâu đài cổ giữa đêm" fill priority unoptimized sizes="100vw" />
        <div className="wrap hero-inner">
          <div className="hero-rule" aria-hidden="true" />
          <p className="hero-subtitle">Game nhập vai hành động</p>
          <h1>WARFRAME</h1>
          <p className="hero-lead">Ba lớp nhân vật, ba cách chiến đấu. Tạo tài khoản, nạp Xu demo và bắt đầu hành trình.</p>
          <div className="hero-actions">
            <Link className="btn" href="/dang-nhap">Tạo tài khoản</Link>
            <Link className="btn btn-secondary" href="#goi-nap">Xem bảng giá</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap world-grid">
          <div>
            <div className="section-heading">
              <span className="section-index">01 / THẾ GIỚI</span>
              <h2>Cuộc chiến cũ chưa từng kết thúc</h2>
              <p className="section-lead">Đấu trường rộng, nền tảng cao dần và hai loại địch. Mỗi lớp có một cách riêng để mở đường.</p>
            </div>
            <figure className="figure">
              <div className="figure-frame">
                <Image src="/images/the-gioi-1.svg" alt="Đấu trường sci-fi" fill unoptimized sizes="(max-width: 960px) 100vw, 55vw" />
              </div>
              <figcaption>Đấu trường — nơi hành trình bắt đầu.</figcaption>
            </figure>
          </div>
          <div className="world-stack">
            <figure className="figure">
              <div className="figure-frame">
                <Image src="/images/the-gioi-2.svg" alt="Thực thể cơ khí khổng lồ" fill unoptimized sizes="(max-width: 960px) 100vw, 35vw" />
              </div>
              <figcaption>Thực thể cơ khí — bóng hình phía sau chiến trường.</figcaption>
            </figure>
            <p className="section-lead">Chỉ số nhân vật do server tính theo lớp và cấp. Web và Unity cùng đọc một dữ liệu.</p>
          </div>
        </div>
      </section>

      <section className="section" id="lop">
        <div className="wrap">
          <div className="section-heading">
            <span className="section-index">02 / BA LỚP</span>
            <h2>Chọn cách bạn chiến đấu</h2>
            <p className="section-lead">Mỗi lớp có chỉ số riêng ở cấp 1 và mức tăng mỗi cấp.</p>
          </div>
          <div className="class-grid">
            {classes.map((item) => (
              <article className="class-card" key={item.name}>
                <div className="class-mark">
                  <Image src={item.art} alt={item.alt} fill unoptimized sizes="(max-width: 960px) 100vw, 33vw" />
                </div>
                <h3>{item.name}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <div className="api-block">
            <h3>Chỉ số theo API</h3>
            <ClassStats />
          </div>
        </div>
      </section>

      <section className="section" id="goi-nap">
        <div className="wrap">
          <div className="section-heading">
            <span className="section-index">03 / BẢNG GIÁ</span>
            <h2>Gói nạp Xu</h2>
            <p className="section-lead">Chọn gói, tạo đơn, admin duyệt rồi Xu được cộng vào tài khoản.</p>
          </div>
          <PackageTable />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-heading">
            <span className="section-index">04 / BẮT ĐẦU</span>
            <h2>Ba bước vào game</h2>
          </div>
          <div className="steps">
            <article className="step"><div className="step-number">01</div><h3>Đăng ký</h3><p>Tạo tài khoản, nhận mã chuyển khoản demo.</p></article>
            <article className="step"><div className="step-number">02</div><h3>Đăng nhập</h3><p>Nhận token dùng chung cho web và Unity.</p></article>
            <article className="step"><div className="step-number">03</div><h3>Tạo nhân vật</h3><p>Chọn lớp rồi bắt đầu hành trình.</p></article>
          </div>
        </div>
      </section>
    </main>
  );
}
