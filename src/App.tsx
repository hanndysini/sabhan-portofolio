
import { Suspense, useMemo, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls, Stars } from "@react-three/drei";
import { motion } from "framer-motion";

const experiences = [
  { date: "MEI — OKT 2026", role: "Staf Kompetisi", org: "Gebyar Ekonomi Diponegoro · BEM UNDIP", text: "Merancang mekanisme kompetisi investasi, alur registrasi, tahapan penilaian, serta investment case berbasis analisis pasar dan strategi investasi." },
  { date: "APR — OKT 2026", role: "Staf Logistik", org: "Greendips Scholarships · BEM UNDIP", text: "Merencanakan kebutuhan logistik, pengadaan, distribusi, dan kesiapan fasilitas; mendukung operasional wisuda dan ODM UNDIP serta konsep zero waste." },
  { date: "MEI 2026 — SEKARANG", role: "Staf Bina Prestasi", org: "Diponegoro Aquatic · UNDIP", text: "Mengoordinasikan jadwal dan kebutuhan teknis latihan, evaluasi perkembangan anggota, administrasi, serta persiapan kompetisi renang." },
  { date: "MEI — OKT 2026", role: "Relawan Kampus Sehat", org: "Unit Kampus Sehat · FISIP UNDIP", text: "Mendukung layanan kesehatan kampus dan patroli kesehatan PKKMB melalui pemantauan peserta serta koordinasi dengan tim medis." },
  { date: "NOV 2025", role: "Panitia Acara", org: "Herbalife Power Run 5K · Semarang", text: "Mendukung operasional kegiatan lari, alur peserta, kesiapan lapangan, dan koordinasi lintas tim." },
];

const awards = [
  ["02", "Karya Tulis Ilmiah Terbaik", "Research School 3 · BEM UNDIP, 2026"],
  ["03", "Top 10 · Indonesia–Singapore Essay Competition", "ISEAC · Tingkat internasional, 2026"],
  ["★", "Best in Prototype", "Indonesia–Singapore Essay Competition, 2026"],
  ["100", "Top 100", "Indonesia–Singapore Essay Competition, 2026"],
  ["ID", "Delegasi UNDIP · LIDM Divisi IPDP", "Tingkat nasional, 2026"],
  ["★", "Pemenang Social Media Challenge", "Komunitas Academy Kemenkeu, 2026"],
  ["F", "Finalis National Essay Competition", "Career Preparation · BEM FIA UI, 2026"],
  ["F", "Finalis VOLUNTRIP Society Essay Competition", "FPIK IPB, 2026"],
  ["★", "Kelompok Terbaik · Research School 2", "Penulisan Esai Ilmiah · BEM FISIP UNDIP, 2026"],
  ["PKM", "Lolos Seleksi PKM Tingkat Universitas", "Universitas Diponegoro, 2026"],
  ["★", "Best Delegate", "Global Cultural Talk · AIESEC, 2025"],
];

const skills = [
  [
    "RESEARCH & ANALYSIS",
    "Literature review",
    "Penulisan ilmiah",
    "Analisis data dasar",
    "Ekonomi politik",
    "Isu perdagangan",
    "Investment case",
    "Analisis pasar dasar",
  ],
  [
    "BUSINESS & ORGANIZATION",
    "Distribusi produk",
    "Koordinasi tim & acara",
    "Administrasi atlet",
    "Public speaking",
    "Konten digital",
  ],
  [
    "TECHNOLOGY & AI",
    "AI prompting",
    "Artificial intelligence · exploration",
    "Computer science · learning",
    "Pemrograman dasar",
    "Web development · dasar",
    "Digital prototyping",
    "Emerging technologies",
  ],
  [
    "DIGITAL TOOLS & LANGUAGES",
    "Microsoft Word / Excel",
    "Indonesia · Aktif",
    "Inggris · Menengah",
    "Jepang · Dasar",
    "Turki · Dasar",
  ],
];

function OrbitalScene() {
  const points = useMemo(
    () =>
      Array.from({ length: 32 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2;
        return [
          Math.cos(a) * 2.05,
          Math.sin(a) * 2.05,
          0,
        ] as [number, number, number];
      }),
    []
  );

  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 42 }} dpr={[1, 1.6]}>
      <ambientLight intensity={1.1} />
      <pointLight position={[5, 4, 5]} intensity={30} color="#56c7ff" />
      <pointLight position={[-4, -2, 3]} intensity={18} color="#7b61ff" />
      <Stars radius={40} depth={30} count={900} factor={2} fade speed={0.5} />

      <Float speed={1.2} rotationIntensity={0.35} floatIntensity={0.45}>
        <mesh>
          <icosahedronGeometry args={[1.42, 2]} />
          <meshStandardMaterial
            color="#122d4d"
            metalness={0.8}
            roughness={0.24}
            wireframe
          />
        </mesh>

        <mesh rotation={[0.4, 0.2, 0]}>
          <sphereGeometry args={[1.12, 48, 48]} />
          <meshPhysicalMaterial
            color="#123f67"
            metalness={0.55}
            roughness={0.3}
            transparent
            opacity={0.42}
          />
        </mesh>

        <mesh rotation={[0.9, 0.2, 0.3]}>
          <torusGeometry args={[2.05, 0.012, 12, 160]} />
          <meshBasicMaterial color="#4bc7ff" />
        </mesh>

        <mesh rotation={[1.5, 0.8, 0.2]}>
          <torusGeometry args={[1.78, 0.009, 10, 140]} />
          <meshBasicMaterial color="#8b78ff" />
        </mesh>

        {points
          .filter((_, i) => i % 4 === 0)
          .map((p, i) => (
            <mesh key={i} position={p}>
              <sphereGeometry args={[0.045, 12, 12]} />
              <meshBasicMaterial color="#a7e7ff" />
            </mesh>
          ))}
      </Float>

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.45}
      />
    </Canvas>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

function SectionTitle({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: ReactNode;
  sub?: string;
}) {
  return (
    <div className="section-heading">
      <Eyebrow>{kicker}</Eyebrow>
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

export default function App() {
  return (
    <main>
      <nav className="nav">
        <a className="brand" href="#home">
          <span className="brand-mark">S.</span>
          <span>
            SABHAN <b>NUR FAJRI</b>
          </span>
        </a>

        <div className="nav-links">
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#recognition">Recognition</a>
          <a href="#skills">Expertise</a>
          <a href="#contact" className="nav-cta">
            Let’s connect <span>↗</span>
          </a>
        </div>
      </nav>

      <section id="home" className="hero">
        <div className="hero-grid" />

        <div className="hero-copy">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="availability">
              <span />
              OPEN TO COLLABORATION & OPPORTUNITIES
            </div>

            <Eyebrow>INTERNATIONAL RELATIONS · TECHNOLOGY · AI</Eyebrow>

            <h1>
              Ideas into
              <br />
              <span className="gradient-text">meaningful</span>
              <br />
              impact<span className="dot">.</span>
            </h1>

            <p className="hero-desc">
              Saya Sabhan — mahasiswa Hubungan Internasional Universitas
              Diponegoro dengan ketertarikan pada teknologi, komputer,
              artificial intelligence, riset, dan kewirausahaan. Saya
              tertarik mempertemukan perspektif sosial-politik dengan
              inovasi digital untuk memahami dan menjawab tantangan nyata.
            </p>

            <div className="hero-actions">
              <a className="button primary" href="#experience">
                Explore my journey <span>↘</span>
              </a>
              <a
                className="button secondary"
                href="/CV_Sabhan_Nur_Fajri.pdf"
                target="_blank"
                rel="noreferrer"
              >
                Download CV <span>↓</span>
              </a>
            </div>

            <div className="hero-meta">
              <span>
                BASED IN <b>SEMARANG, INDONESIA</b>
              </span>
              <span>
                CLASS OF <b>2025 · UNDIP</b>
              </span>
            </div>
          </motion.div>
        </div>

        <div className="orb-wrap">
          <div className="orb-label label-top">01 / GLOBAL PERSPECTIVE</div>
          <div className="orb">
            <Suspense fallback={null}>
              <OrbitalScene />
            </Suspense>
          </div>
          <div className="orb-label label-bottom">
            <span className="pulse" /> CURIOUS BY NATURE · BUILT THROUGH ACTION
          </div>
          <div className="orbit-caption">
            CONNECTING
            <br />
            DISCIPLINES<span>✳</span>
          </div>
        </div>

        <a className="scroll-cue" href="#about">
          <span>SCROLL TO EXPLORE</span>
          <i>↓</i>
        </a>
      </section>

      <section id="about" className="section about">
        <div className="about-top">
          <SectionTitle
            kicker="01 — THE PERSON"
            title={
              <>
                Curiosity with
                <br />
                <em>direction.</em>
              </>
            }
            sub="A multidisciplinary mindset, grounded in action."
          />

          <div className="about-copy">
            <p className="lead">
              Saya percaya perspektif yang kuat lahir ketika pengetahuan
              bertemu pengalaman nyata.
            </p>

            <p>
              Saat ini saya menempuh studi S1 Hubungan Internasional di
              Universitas Diponegoro dengan IPK 3,85. Saya juga merencanakan
              untuk memulai studi S1 Informatika melalui program SIBERMU pada
              Februari 2027. Ketertarikan saya pada teknologi, komputer, dan
              artificial intelligence mendorong saya mempertemukan perspektif
              sosial-politik dengan cara berpikir komputasional.
            </p>

            <p>
              Di luar akademik, saya mengeksplorasi riset ilmiah, kompetisi,
              kegiatan organisasi, distribusi produk, dan olahraga kompetitif.
              Saya ingin terus mengembangkan kemampuan lintas disiplin:
              memahami persoalan manusia dan hubungan internasional sekaligus
              mempelajari bagaimana teknologi dan AI dapat membantu menjawab
              tantangan nyata.
            </p>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat">
            <strong>3.85</strong>
            <span>GPA · UNDIP</span>
          </div>
          <div className="stat">
            <strong>
              11<span>+</span>
            </strong>
            <span>RECOGNITIONS</span>
          </div>
          <div className="stat">
            <strong>
              4<span> yrs</span>
            </strong>
            <span>CALISTHENICS PRACTICE</span>
          </div>
          <div className="stat">
            <strong>2025</strong>
            <span>STARTED AT UNDIP</span>
          </div>
        </div>

        <div className="education">
          <div className="edu-icon">✳</div>
          <div>
            <Eyebrow>EDUCATION · 2025 — PRESENT</Eyebrow>
            <h3>Universitas Diponegoro</h3>
            <p>
              S1 Hubungan Internasional · Fakultas Ilmu Sosial dan Ilmu Politik
            </p>
          </div>
          <span className="edu-gpa">GPA 3.85</span>
        </div>

        <div className="education">
          <div className="edu-icon">⌘</div>
          <div>
            <Eyebrow>PLANNED STUDY · FEBRUARY 2027</Eyebrow>
            <h3>SIBERMU</h3>
            <p>
              Rencana studi S1 Informatika · memperluas fondasi dalam
              komputasi, teknologi, dan pengembangan solusi digital.
            </p>
          </div>
          <span className="edu-gpa">2027</span>
        </div>
      </section>

      <section id="experience" className="section experience">
        <SectionTitle
          kicker="02 — EXPERIENCE"
          title={
            <>
              Learning by <em>doing.</em>
            </>
          }
          sub="Organizational roles, event operations, and entrepreneurial experience."
        />

        <div className="timeline">
          {experiences.map((e, i) => (
            <motion.article
              className="timeline-item"
              key={e.org}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="timeline-date">{e.date}</div>
              <div className="timeline-marker">
                <span />
              </div>
              <div className="timeline-content">
                <h3>{e.role}</h3>
                <h4>{e.org}</h4>
                <p>{e.text}</p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="business-card">
          <div className="business-icon">↗</div>
          <div>
            <Eyebrow>ENTREPRENEURSHIP · CURRENT</Eyebrow>
            <h3>Independent Distributor</h3>
            <p>
              Herbalife — menjalankan kegiatan distribusi produk dan
              memperoleh pengalaman langsung dalam praktik usaha berbasis
              produk.
            </p>
          </div>
          <span className="business-tag">BUSINESS PRACTICE</span>
        </div>
      </section>

      <section id="recognition" className="section recognition">
        <SectionTitle
          kicker="03 — SELECTED RECOGNITION"
          title={
            <>
              Proof of <em>progress.</em>
            </>
          }
          sub="A selection of academic, innovation, and leadership milestones."
        />

        <div className="awards-grid">
          {awards.map((a, i) => (
            <motion.div
              className="award"
              key={a[1]}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 4) * 0.06 }}
            >
              <span className="award-no">
                {String(i + 1).padStart(2, "0")} <b>{a[0]}</b>
              </span>
              <h3>{a[1]}</h3>
              <p>{a[2]}</p>
              <span className="award-arrow">↗</span>
            </motion.div>
          ))}
        </div>

        <div className="sports">
          <div className="sports-head">
            <Eyebrow>BEYOND THE CLASSROOM</Eyebrow>
            <h3>Discipline is a daily practice.</h3>
            <p>
              Sports have taught me consistency, resilience, and the value of
              collective progress.
            </p>
          </div>

          <div className="sports-results">
            <div>
              <span>02</span>
              <b>Juara 2 · Gaya Bebas Putra</b>
              <small>
                Citra Raya Swimming Competition XVIII · Provinsi, 2024
              </small>
            </div>
            <div>
              <span>02</span>
              <b>Juara 2 · Gaya Dada Putra</b>
              <small>
                Citra Raya Swimming Competition XVII · Provinsi, 2024
              </small>
            </div>
            <div>
              <span>02</span>
              <b>Juara 2 · Gaya Bebas Putra</b>
              <small>
                Tangerang Open Swimming Competition · Kota, 2024
              </small>
            </div>
            <div>
              <span>03</span>
              <b>Juara 3 · Gaya Kupu-Kupu Putra</b>
              <small>
                Tangerang Open Swimming Competition · Kota, 2024
              </small>
            </div>
          </div>
        </div>
      </section>

      <section id="skills" className="section skills">
        <SectionTitle
          kicker="04 — TOOLKIT"
          title={
            <>
              What I bring to
              <br />
              <em>the table.</em>
            </>
          }
          sub="Capabilities developed through academic work, organizations, and continuous learning."
        />

        <div className="skill-grid">
          {skills.map((group) => (
            <div className="skill-card" key={group[0]}>
              <Eyebrow>{group[0]}</Eyebrow>
              <div className="skill-tags">
                {group.slice(1).map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="contribution">
          <Eyebrow>WHERE I WANT TO CONTRIBUTE</Eyebrow>

          <div>
            <h3>KPPH</h3>
            <p>
              Kajian Perindustrian, Perdagangan, dan Hukum — mendukung HIPMI
              Insight dan Business Case Lab melalui riset isu
              industri/perdagangan serta perspektif praktik distribusi produk
              dan usaha.
            </p>
          </div>

          <div>
            <h3>PEMORA</h3>
            <p>
              Pemuda dan Olahraga — mendukung HIPMI Fun Run dan Weekly Activity
              melalui perencanaan kegiatan, koordinasi teknis, keterlibatan
              komunitas, dan gagasan aktivitas olahraga inklusif.
            </p>
          </div>
        </div>
      </section>

      <footer id="contact" className="footer">
        <div className="footer-top">
          <div>
            <Eyebrow>05 — LET’S CONNECT</Eyebrow>
            <h2>
              Good things start
              <br />
              with a <em>conversation.</em>
            </h2>
          </div>
          <a className="contact-arrow" href="mailto:hanndysini@gmail.com">
            ↗
          </a>
        </div>

        <div className="contact-row">
          <a href="mailto:hanndysini@gmail.com">HANNDYSINI@GMAIL.COM</a>
          <a
            href="https://wa.me/6285283494130"
            target="_blank"
            rel="noreferrer"
          >
            +62 852-8349-4130
          </a>
          <span>SEMARANG, INDONESIA</span>
        </div>

        <div className="footer-bottom">
          <a className="brand" href="#home">
            <span className="brand-mark">S.</span>
            <span>
              SABHAN <b>NUR FAJRI</b>
            </span>
          </a>
          <span>© 2026 · BUILT WITH CURIOSITY.</span>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
  );
}
