import { useEffect, useState } from 'react';
import { Upload, Trash2, FileText } from 'lucide-react';

interface LogoItem {
  id: string;
  name: string;
  src: string;
}

const MOU_KEY = 'retech_mou_logos_v1';
const PARTNER_KEY = 'retech_associated_partner_logos_v1';

function loadLogos(key: string): LogoItem[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as LogoItem[]) : [];
  } catch {
    return [];
  }
}

/**
 * A scrolling white logo rail, styled exactly like the "Our prominent clients"
 * rail on the Clients & Reviews page. Admin just uploads logos — nothing else.
 */
function LogoRailSection({
  label,
  title,
  storageKey,
  isAdmin,
}: {
  label: string;
  title: string;
  storageKey: string;
  isAdmin: boolean;
}) {
  const [logos, setLogos] = useState<LogoItem[]>(() => loadLogos(storageKey));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(logos));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [logos, storageKey]);

  const upload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (file.size > 900 * 1024) {
        alert(`"${file.name}" is larger than 900 KB. Please use a smaller logo.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () =>
        setLogos((prev) => [
          ...prev,
          {
            id: `logo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: file.name.replace(/\.[^.]+$/, ''),
            src: String(reader.result),
          },
        ]);
      reader.readAsDataURL(file);
    });
  };

  const remove = (id: string) => {
    if (window.confirm('Delete this logo?')) {
      setLogos((prev) => prev.filter((logo) => logo.id !== id));
    }
  };

  return (
    <section className="mb-14">
      <div className="mb-7 text-center">
        <p className="text-sm font-black uppercase tracking-[0.25em] text-cyan-300">{label}</p>
        <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">{title}</h2>
      </div>

      {isAdmin && (
        <div className="mb-5 flex justify-center">
          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
            <Upload size={18} />
            Upload logo
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                upload(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      )}

      {logos.length ? (
        <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/95 py-7 shadow-2xl">
          <div className="flex w-max gap-7 animate-scroll hover:[animation-play-state:paused]">
            {[...logos, ...logos].map((logo, i) => (
              <div
                key={`${logo.id}-${i}`}
                className="group relative flex min-w-[190px] items-center justify-center rounded-2xl bg-white p-5 shadow-md ring-1 ring-slate-200"
              >
                <img src={logo.src} alt={logo.name} className="h-20 w-full object-contain" />
                {isAdmin && i < logos.length && (
                  <button
                    onClick={() => remove(logo.id)}
                    className="absolute right-1 top-1 rounded-full bg-red-600 p-1.5 text-white opacity-0 shadow transition group-hover:opacity-100"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-white/25 bg-white/5 p-10 text-center font-semibold text-white/70">
          {isAdmin ? 'No logos added yet. Use the upload button above.' : 'No logos added yet.'}
        </div>
      )}
    </section>
  );
}

interface MOUsProps {
  isAdmin?: boolean;
}

export default function MOUs({ isAdmin = false }: MOUsProps) {
  return (
    <div>
      <div className="mb-10 flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-cyan-400 to-blue-600 text-white shadow-lg">
          <FileText size={28} />
        </div>
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-widest text-cyan-300">
            Memorandums of Understanding
          </p>
          <h2 className="text-4xl font-extrabold text-white">MOUs & Partners</h2>
        </div>
      </div>

      <LogoRailSection
        label="Signed MOUs"
        title="Organisations we hold MOUs with"
        storageKey={MOU_KEY}
        isAdmin={isAdmin}
      />

      <LogoRailSection
        label="Associated Partners"
        title="Our associated partners"
        storageKey={PARTNER_KEY}
        isAdmin={isAdmin}
      />
    </div>
  );
}
