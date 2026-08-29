import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Upload, X } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Photo {
  id: string;
  url: string;
  caption: string;
  date?: string;
}

interface EventPhotoGalleryProps {
  storageKey: string;
  defaultPhotos: Photo[];
  isAdmin?: boolean;
  icon: ReactNode;
  eyebrow: string;
  title: string;
}

function loadPhotos(storageKey: string, fallback: Photo[]): Photo[] {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as Photo[]) : fallback;
  } catch {
    return fallback;
  }
}

function sortPhotosByDate(items: Photo[]): Photo[] {
  return [...items].sort((a, b) => {
    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;
    return dateB - dateA;
  });
}

export default function EventPhotoGallery({
  storageKey,
  defaultPhotos,
  isAdmin = false,
  icon,
  eyebrow,
  title,
}: EventPhotoGalleryProps) {
  const [photos, setPhotos] = useState<Photo[]>(() => sortPhotosByDate(loadPhotos(storageKey, defaultPhotos)));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState('');

  const [queue, setQueue] = useState<{ file: File; url: string }[]>([]);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0,10));
  const imgRef = useRef<HTMLImageElement | null>(null);
  const current = queue[index];

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(sortPhotosByDate(photos)));
    } catch {
      /* localStorage unavailable/full */
    }
  }, [photos, storageKey]);

  useEffect(() => {
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  }, [index]);

  useEffect(() => {
    return () => {
      queue.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [queue]);

  const closeQueue = () => {
    queue.forEach((item) => URL.revokeObjectURL(item.url));
    setQueue([]);
    setIndex(0);
    setZoom(1);
    setOffsetX(0);
    setOffsetY(0);
  };

  const choose = (files: FileList | null) => {
    if (!files?.length) return;
    const picked = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (!picked.length) return alert('Please select image files.');
    const tooLarge = picked.find((file) => file.size > 5 * 1024 * 1024);
    if (tooLarge) return alert(`"${tooLarge.name}" is larger than 5 MB. Please use a smaller image.`);
    closeQueue();
    setQueue(picked.map((file) => ({ file, url: URL.createObjectURL(file) })));
    setIndex(0);
  };

  const advanceQueue = () => {
    if (index < queue.length - 1) {
      setIndex((prev) => prev + 1);
    } else {
      closeQueue();
    }
  };

  const cropCurrent = () => {
    if (!current || !imgRef.current) return;
    const img = imgRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const baseScale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const scale = baseScale * zoom;
    const drawWidth = img.naturalWidth * scale;
    const drawHeight = img.naturalHeight * scale;
    const x = (canvas.width - drawWidth) / 2 + (offsetX / 100) * 400;
    const y = (canvas.height - drawHeight) / 2 + (offsetY / 100) * 300;
    ctx.drawImage(img, x, y, drawWidth, drawHeight);

    const newPhoto: Photo = {
      id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: canvas.toDataURL('image/jpeg', 0.92),
      caption: current.file.name.replace(/\.[^.]+$/, ''),
      date: eventDate,
    };

    setPhotos((prev) => sortPhotosByDate([...prev, newPhoto]));
    advanceQueue();
  };

  const deletePhoto = (id: string) => {
    if (window.confirm('Delete this photo?')) {
      setPhotos((prev) => sortPhotosByDate(prev.filter((photo) => photo.id !== id)));
    }
  };

  const sortedPhotos = [...photos].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  const saveCaption = (id: string) => {
    setPhotos((prev) => sortPhotosByDate(prev.map((photo) => (photo.id === id ? { ...photo, caption: draftCaption } : photo))));
    setEditingId(null);
    setDraftCaption('');
  };

  return (
    <div>
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-cyan-400 to-blue-600 text-white shadow-lg">
            {icon}
          </div>
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-widest text-blue-600">{eyebrow}</p>
            <h2 className="text-4xl font-extrabold text-white">{title}</h2>
          </div>
        </div>

        {isAdmin && (
          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 font-bold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1 hover:shadow-xl">
            <Upload size={20} />
            Upload Photos
            <input type="file" accept="image/*" multiple onChange={(e) => { choose(e.target.files); e.target.value = ''; }} className="hidden" />
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sortedPhotos.map((photo) => (
          <div key={photo.id} className="group relative overflow-hidden rounded-[28px] bg-white/75 shadow-xl ring-1 ring-white/60 backdrop-blur-xl transition-all duration-500 hover:-translate-y-3 hover:scale-[1.03] hover:shadow-[0_25px_60px_rgba(59,130,246,0.25)]">
            <div className="relative h-64 overflow-hidden">
              <ImageWithFallback src={photo.url} alt={photo.caption} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
            </div>

            {isAdmin && (
              <button
                onClick={() => deletePhoto(photo.id)}
                className="absolute right-3 top-3 rounded-full bg-red-600 p-2 text-white opacity-0 shadow-lg transition-all duration-300 hover:scale-110 group-hover:opacity-100"
              >
                <X size={16} />
              </button>
            )}

            <div className="p-5">
              {editingId === photo.id ? (
                <div className="grid gap-2">
                  <textarea
                    rows={3}
                    value={draftCaption}
                    onChange={(e) => setDraftCaption(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="Write the text body for this photo…"
                  />
                  <div className="flex gap-2">
                    <button onClick={() => saveCaption(photo.id)} className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-bold text-white">Save</button>
                    <button onClick={() => setEditingId(null)} className="rounded-lg bg-slate-100 px-4 py-1.5 text-sm font-bold text-slate-600">Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="whitespace-pre-line font-semibold text-slate-700">{photo.caption}</p>{photo.date && <p className="mt-2 text-xs font-bold text-blue-600">Event Date: {new Date(photo.date).toLocaleDateString('en-GB')}</p>}
                  {isAdmin && (
                    <button
                      onClick={() => { setEditingId(photo.id); setDraftCaption(photo.caption); }}
                      className="mt-2 text-sm font-bold text-blue-600 hover:underline"
                    >
                      Edit text
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {photos.length === 0 && (
        <div className="rounded-[28px] bg-white/75 py-20 text-center shadow-xl ring-1 ring-white/60 backdrop-blur-xl">
          <div className="mb-6 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
              <Upload size={40} />
            </div>
          </div>
          <p className="text-lg text-slate-600">
            {isAdmin ? 'No photos uploaded yet. Click the upload button to add photos.' : 'No photos available yet.'}
          </p>
        </div>
      )}

      {current && (
        <div className="fixed inset-0 z-[9999] flex overflow-y-auto bg-slate-950/85 p-4 backdrop-blur-sm">
          <div className="m-auto flex min-h-full w-full max-w-7xl items-center justify-center py-4">
          <div className="max-h-[90vh] w-full overflow-y-auto rounded-[28px] bg-white p-5 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="text-xl font-black text-slate-950">Crop photo {index + 1} of {queue.length}</h4>
                <p className="text-sm text-slate-500">{current.file.name} — zoom, move and crop each photo before upload.</p>
              </div>
              <button onClick={closeQueue} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600">Cancel all</button>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
              <div className="rounded-[24px] bg-slate-100 p-4 ring-1 ring-slate-200">
                <div className="relative mx-auto flex h-[50vh] min-h-[280px] max-h-[480px] w-full items-center justify-center overflow-hidden rounded-[20px] bg-slate-100">
                  <img
                    ref={imgRef}
                    src={current.url}
                    alt={current.file.name}
                    className="absolute inset-0 h-full w-full object-contain"
                    style={{ transform: `translate(${offsetX * 2.4}px, ${offsetY * 1.8}px) scale(${zoom})`, transformOrigin: 'center center' }}
                  />
                </div>
                <p className="mt-3 text-center text-xs font-medium text-slate-500">Final photo crop: landscape 4:3 format, suitable for the website cards.</p>
              </div>

              <div className="grid content-start gap-5">
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Event date
                  <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 font-medium" />
                </label>
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Zoom
                  <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
                  <span className="text-xs font-medium text-slate-400">{Math.round(zoom * 100)}%</span>
                </label>
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Move left / right
                  <input type="range" min="-100" max="100" value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
                </label>
                <label className="grid gap-2 text-sm font-bold text-slate-700">
                  Move up / down
                  <input type="range" min="-100" max="100" value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
                </label>
                <button onClick={() => { setZoom(1); setOffsetX(0); setOffsetY(0); }} className="rounded-xl bg-slate-100 px-4 py-2.5 font-bold text-slate-700">Reset crop</button>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button onClick={advanceQueue} className="rounded-xl bg-slate-100 px-5 py-2.5 font-bold text-slate-700">Skip</button>
              <button onClick={cropCurrent} className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white">Crop & {index < queue.length - 1 ? 'Next' : 'Upload'}</button>
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
