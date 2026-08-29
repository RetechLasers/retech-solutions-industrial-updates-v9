import { useEffect, useState } from 'react';
import { X, Upload, Trash2, ExternalLink } from 'lucide-react';

function Lightbox({ src, alt, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white ring-1 ring-white/30 transition hover:bg-white/20"
      >
        <X size={22} />
      </button>
      <img
        src={src}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
      />
    </div>
  );
}

function PhotoGrid({ photos }) {
  const [active, setActive] = useState(null);
  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p, i) => (
          <button
            type="button"
            key={i}
            onClick={() => setActive(p)}
            className="group relative overflow-hidden rounded-[28px] border border-white/15 bg-[#081b3d]/88 text-left shadow-[0_20px_60px_rgba(3,10,28,0.35)] backdrop-blur-xl transition duration-500 hover:-translate-y-1.5 hover:border-cyan-300/60 hover:shadow-[0_24px_60px_rgba(14,165,233,0.22)]"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#06142f]">
              <img
                src={p.src}
                alt={p.alt}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
            </div>
            {p.caption && (
              <div className="p-4">
                <p className="text-sm font-semibold text-white">{p.caption}</p>
              </div>
            )}
          </button>
        ))}
      </div>
      {active && <Lightbox src={active.src} alt={active.alt} onClose={() => setActive(null)} />}
    </>
  );
}

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="mb-10 max-w-3xl">
      <div className="mb-4 inline-flex rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2 text-sm font-bold text-white shadow-lg shadow-cyan-950/30 ring-1 ring-cyan-300/20">
        {eyebrow}
      </div>
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">{title}</h1>
      <p className="mt-4 text-base leading-7 text-white sm:text-lg">{description}</p>
    </div>
  );
}

function DivisionShell({ children }) {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[linear-gradient(135deg,rgba(10,26,58,0.88),rgba(26,63,138,0.74))] px-5 py-10 shadow-[0_30px_110px_rgba(2,8,24,0.35)] backdrop-blur-xl sm:rounded-[42px] sm:px-8 sm:py-14 lg:px-12">
      {children}
    </section>
  );
}

export function RetechMotorsPage({ photos }) {
  return (
    <DivisionShell>
      <SectionHeader
        eyebrow="Retech Motors"
        title="Designing & Testing BLDC Motors, In-House"
        description="Our Retech Motors division designs, builds, and validates BLDC motor drivers and motor assemblies from the ground up — from custom PCB driver boards to full torque, velocity, and position testing on our in-house Spinner test rig."
      />
      <PhotoGrid photos={photos} />
    </DivisionShell>
  );
}

export function RetechLasersPage({ photos }) {
  return (
    <DivisionShell>
      <SectionHeader
        eyebrow="Retech Lasers"
        title="Precision Laser Machinery & Manufacturing"
        description="Retech Lasers builds cutting-edge machinery powered by laser technology, engineered for precision manufacturing. Our team combines mechanical design with hardware integration to deliver reliable, production-ready laser systems."
      />
      <PhotoGrid photos={photos} />

      <div className="mt-14">
        <div className="mb-8">
          <div className="mb-3 inline-flex rounded-full bg-blue-50 px-5 py-2 text-sm font-bold text-blue-700 ring-1 ring-blue-100">Flagship Machines</div>
          <h2 className="text-2xl font-black tracking-tight text-slate-800 sm:text-3xl">The Plotbot Series</h2>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {[
            {
              name: 'Plotbot Pro',
              tag: 'Professional / Industrial',
              blurb: 'A professional-grade CO\u2082 laser cutting and engraving machine built for high-speed production — from intricate artwork to industrial-grade parts, signage and large panels.',
              specs: [
                ['Laser power', '80W / 100W / 130W sealed CO\u2082 tube'],
                ['Bed size', '4 \u00d7 3 ft (1300 \u00d7 900 mm)'],
                ['Engrave speed', 'Up to 500 mm/sec'],
                ['Cut speed', 'Up to 30 mm/sec'],
                ['Materials', 'MDF/Wood to 8mm, Acrylic to 15mm, Leather to 5mm, Granite & Glass engraving, Fabric'],
                ['Motion', 'NEMA23 + NEMA17 stepper motors, built-in air assist'],
              ],
              link: 'https://retechlasers.com/plotbot-pro-laser-cutting-machine/',
            },
            {
              name: 'Plotbot Max',
              tag: 'Premium / Large Format',
              blurb: 'Our maximum-cutting-area machine for full-sheet production — oversized panels, large signage and display boards, full-size furniture inlays and large-format engraving.',
              specs: [
                ['Laser power', '130W sealed CO\u2082 tube'],
                ['Bed size', '8 \u00d7 4 ft \u2014 full-sheet working area'],
                ['Engrave speed', 'Up to 500 mm/sec'],
                ['Cut speed', 'Up to 30 mm/sec'],
                ['Materials', 'MDF/Wood to 8mm, Acrylic to 15mm, Leather to 5mm, Granite & Glass engraving, Fabric'],
                ['Ideal for', 'Large-format production, workshops, furniture & interiors, awards & trophies'],
              ],
              link: 'https://retechlasers.com/',
            },
          ].map((m) => (
            <article key={m.name} className="flex flex-col rounded-[26px] border border-slate-200 bg-white p-7 shadow-[0_16px_50px_rgba(15,23,42,.08)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_70px_rgba(14,165,233,.16)]">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-sky-600">{m.tag}</p>
              <h3 className="mt-2 text-2xl font-black text-slate-900">{m.name}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{m.blurb}</p>
              <dl className="mt-5 grid gap-2.5">
                {m.specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[130px_1fr] gap-3 rounded-xl bg-slate-50 px-4 py-2.5 text-sm">
                    <dt className="font-bold text-slate-500">{k}</dt>
                    <dd className="font-semibold text-slate-800">{v}</dd>
                  </div>
                ))}
              </dl>
              <a href={m.link} target="_blank" rel="noreferrer" className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl">
                View on retechlasers.com <ExternalLink size={15} />
              </a>
            </article>
          ))}
        </div>
      </div>
    </DivisionShell>
  );
}

const RND_PHOTOS_KEY = 'retech_rnd_photos_v1';

function loadRndPhotos() {
  try {
    const raw = localStorage.getItem(RND_PHOTOS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function ResearchDevelopmentPage({ photos = [], isAdmin = false, heroImage = null }) {
  // Admin-uploaded photos (with editable text) persist in localStorage;
  // the built-in default photos always come from the bundled assets.
  const [adminPhotos, setAdminPhotos] = useState(() => loadRndPhotos());
  const [editingId, setEditingId] = useState(null);
  const [draftCaption, setDraftCaption] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(RND_PHOTOS_KEY, JSON.stringify(adminPhotos));
    } catch { /* ignore */ }
  }, [adminPhotos]);

  const upload = (files) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (file.size > 2.5 * 1024 * 1024) {
        alert(`"${file.name}" is larger than 2.5 MB. Please use a smaller image.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () =>
        setAdminPhotos((prev) => [
          ...prev,
          {
            id: `rnd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            src: String(reader.result),
            alt: file.name,
            caption: file.name.replace(/\.[^.]+$/, ''),
          },
        ]);
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (id) => {
    if (window.confirm('Delete this photo?')) {
      setAdminPhotos((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const saveCaption = (id) => {
    setAdminPhotos((prev) => prev.map((p) => (p.id === id ? { ...p, caption: draftCaption } : p)));
    setEditingId(null);
  };

  return (
    <DivisionShell>
      <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
        <SectionHeader
          eyebrow="Research & Development"
          title="Humanoid Robotics, Motor Control Software & AI"
          description="Our R&D team works across the full stack — CAD design of humanoid robot limbs and actuators, custom motor-control software like our Spinner interface, and GPU-accelerated neural network training and testing for robotic perception and control."
        />
        {heroImage && (
          <div className="overflow-hidden rounded-[26px] border border-cyan-300/25 bg-[#071a3a]/85 p-4 shadow-[0_24px_70px_rgba(14,165,233,0.16)] ring-1 ring-cyan-400/20 backdrop-blur-xl">
            <img src={heroImage} alt="In-house motion controller board designed by Retech R&D" className="h-auto w-full object-contain" />
            <p className="mt-3 px-1 pb-1 text-sm font-semibold text-white">In-house designed multi-axis motion controller board</p>
          </div>
        )}
      </div>

      {isAdmin && (
        <div className="mb-8 mt-2">
          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
            <Upload size={18} />
            Upload R&D photo
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
          </label>
        </div>
      )}

      <PhotoGrid photos={photos} />

      {adminPhotos.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {adminPhotos.map((p) => (
            <div key={p.id} className="group relative overflow-hidden rounded-[28px] border border-white/15 bg-[#081b3d]/88 shadow-[0_18px_50px_rgba(3,10,28,0.35)] backdrop-blur-xl">
              {isAdmin && (
                <button onClick={() => removePhoto(p.id)} className="absolute right-2 top-2 z-10 rounded-full bg-red-600 p-1.5 text-white opacity-0 shadow transition group-hover:opacity-100">
                  <Trash2 size={14} />
                </button>
              )}
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#06142f]">
                <img src={p.src} alt={p.alt} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                {editingId === p.id ? (
                  <div className="grid gap-2">
                    <textarea rows={3} value={draftCaption} onChange={(e) => setDraftCaption(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="Write the text for this photo…" />
                    <div className="flex gap-2">
                      <button onClick={() => saveCaption(p.id)} className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-bold text-white">Save</button>
                      <button onClick={() => setEditingId(null)} className="rounded-lg bg-slate-100 px-4 py-1.5 text-sm font-bold text-slate-600">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="whitespace-pre-line text-sm font-semibold text-white">{p.caption}</p>
                    {isAdmin && (
                      <button onClick={() => { setEditingId(p.id); setDraftCaption(p.caption); }} className="mt-2 text-sm font-bold text-cyan-300 hover:underline">Edit text</button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DivisionShell>
  );
}
