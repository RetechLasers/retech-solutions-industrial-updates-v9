import { useEffect, useRef, useState } from 'react';
import { Edit2, Lock, LogOut, Plus, Save, Trash2, Upload } from 'lucide-react';

type Item = Record<string, any>;

function inputClass() {
  return 'w-full rounded-xl border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';
}

function CollectionManager({ title, items, setItems, fields, labels = {} }: { title:string; items:Item[]; setItems:(v:any)=>void; fields:string[]; labels?:Record<string,string> }) {
  const blank = () => Object.fromEntries(fields.map((f)=>[f,'']));
  const [form,setForm] = useState<Item>(blank());
  const [editing,setEditing] = useState<string|null>(null);
  const save = () => {
    if (!fields.every((f)=>String(form[f] ?? '').trim())) return alert('Please fill all fields.');
    const item = {...form, id: editing || `${title.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-${Date.now()}`};
    setItems(editing ? items.map((x)=>x.id===editing?item:x) : [...items,item]);
    setForm(blank()); setEditing(null);
  };
  return <div className="grid gap-6">
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 flex items-center justify-between"><h3 className="text-xl font-black text-slate-950">Manage {title}</h3>{editing && <button className="text-sm font-bold text-slate-500" onClick={()=>{setEditing(null);setForm(blank())}}>Cancel edit</button>}</div>
      <div className="grid gap-4 md:grid-cols-2">{fields.map((f)=><label key={f} className="grid gap-1 text-sm font-bold text-slate-700">{labels[f]||f}<textarea rows={f==='desc'?3:2} className={inputClass()} value={form[f]||''} onChange={e=>setForm({...form,[f]:e.target.value})}/></label>)}</div>
      <button onClick={save} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white"><Save size={16}/>{editing?'Update':'Add'} item</button>
    </div>
    <div className="grid gap-3">{items.map((item)=><div key={item.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"><div className="min-w-0 flex-1"><p className="font-black text-slate-900">{item.title}</p><p className="text-sm text-slate-500">{item.desc}</p></div><button className="rounded-lg bg-slate-100 p-2" onClick={()=>{setEditing(item.id);setForm({...item})}}><Edit2 size={16}/></button><button className="rounded-lg bg-red-50 p-2 text-red-600" onClick={()=>window.confirm('Delete this item?')&&setItems(items.filter((x)=>x.id!==item.id))}><Trash2 size={16}/></button></div>)}</div>
  </div>;
}

function EventManager({ items, setItems }: {items:Item[];setItems:(v:any)=>void}) {
  const blank={title:'',desc:'',section:'events-techtalks',date:''};
  const [form,setForm]=useState<Item>(blank);
  const [editing,setEditing]=useState<string|null>(null);
  const sectionOptions=[
    ['events-iv','Industrial Visits'],
    ['events-workshops','Workshops & Courses'],
    ['events-techtalks','Tech Talks'],
    ['events-networking','Networking Events'],
  ];
  const save=()=>{
    if(!String(form.title||'').trim()||!String(form.desc||'').trim()||!String(form.section||'').trim()) return alert('Please fill the event title, description and page.');
    const item={...form,id:editing||`event-${Date.now()}`};
    const next=editing?items.map(x=>x.id===editing?item:x):[...items,item];
    setItems([...next].sort((a,b)=>String(a.date||'9999-12-31').localeCompare(String(b.date||'9999-12-31'))));
    setForm(blank);setEditing(null);
  };
  return <div className="grid gap-6">
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center gap-3"><div><h3 className="text-xl font-black text-slate-950">Manage Collaborative Events</h3><p className="mt-1 text-sm text-slate-500">Edit the text, choose the event page, and pick a date from the calendar. Dated events are automatically arranged chronologically.</p></div>{editing&&<button className="ml-auto text-sm font-bold text-slate-500" onClick={()=>{setEditing(null);setForm(blank)}}>Cancel edit</button>}</div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-bold text-slate-700">Event title<input className={inputClass()} value={form.title||''} onChange={e=>setForm({...form,title:e.target.value})}/></label>
        <label className="grid gap-1 text-sm font-bold text-slate-700">Event date<input type="date" className={inputClass()} value={form.date||''} onChange={e=>setForm({...form,date:e.target.value})}/></label>
        <label className="grid gap-1 text-sm font-bold text-slate-700 md:col-span-2">Description<textarea rows={3} className={inputClass()} value={form.desc||''} onChange={e=>setForm({...form,desc:e.target.value})}/></label>
        <label className="grid gap-1 text-sm font-bold text-slate-700 md:col-span-2">Open this page<select className={inputClass()} value={form.section||'events-techtalks'} onChange={e=>setForm({...form,section:e.target.value})}>{sectionOptions.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      </div>
      <button onClick={save} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white"><Save size={16}/>{editing?'Update':'Add'} event</button>
    </div>
    <div className="grid gap-3">{items.map(item=><div key={item.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-black text-slate-900">{item.title}</p>{item.date&&<span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-black text-blue-700">{new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined,{day:'2-digit',month:'short',year:'numeric'})}</span>}</div><p className="mt-1 text-sm text-slate-500">{item.desc}</p></div><button title="Edit event" className="rounded-lg bg-slate-100 p-2" onClick={()=>{setEditing(item.id);setForm({...blank,...item})}}><Edit2 size={16}/></button><button title="Delete event" className="rounded-lg bg-red-50 p-2 text-red-600" onClick={()=>window.confirm('Delete this event?')&&setItems(items.filter(x=>x.id!==item.id))}><Trash2 size={16}/></button></div>)}</div>
  </div>;
}

function LogoCollection({ title, logos, setLogos }: {title:string;logos:Item[];setLogos:(v:any)=>void}) {
  const [queue,setQueue]=useState<{file:File;url:string}[]>([]);
  const [index,setIndex]=useState(0);
  const [zoom,setZoom]=useState(1);
  const [offsetX,setOffsetX]=useState(0);
  const [offsetY,setOffsetY]=useState(0);
  const imgRef=useRef<HTMLImageElement|null>(null);
  const current=queue[index];
  const resetCrop=()=>{setZoom(1);setOffsetX(0);setOffsetY(0)};
  useEffect(()=>resetCrop(),[index]);
  useEffect(()=>()=>queue.forEach(q=>URL.revokeObjectURL(q.url)),[]);

  const choose=(files:FileList|null)=>{
    if(!files?.length)return;
    const picked=Array.from(files).filter(f=>f.type.startsWith('image/'));
    if(!picked.length)return alert('Please select image files.');
    const tooLarge=picked.find(f=>f.size>3*1024*1024);
    if(tooLarge)return alert(`${tooLarge.name} is above 3 MB. Please use a smaller logo image.`);
    queue.forEach(q=>URL.revokeObjectURL(q.url));
    setQueue(picked.map(file=>({file,url:URL.createObjectURL(file)})));setIndex(0);resetCrop();
  };

  const cropCurrent=()=>{
    if(!current||!imgRef.current)return;
    const img=imgRef.current;
    const canvas=document.createElement('canvas');
    canvas.width=600;canvas.height=600;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.clearRect(0,0,600,600);
    const base=Math.min(520/img.naturalWidth,520/img.naturalHeight);
    const scale=base*zoom;
    const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
    const x=(600-dw)/2+(offsetX/100)*260;
    const y=(600-dh)/2+(offsetY/100)*260;
    ctx.drawImage(img,x,y,dw,dh);
    const src=canvas.toDataURL('image/png',0.92);
    const item={id:`logo-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,name:current.file.name.replace(/\.[^.]+$/,''),src};
    setLogos((prev:any)=>[...(Array.isArray(prev)?prev:logos),item]);
    if(index<queue.length-1)setIndex(index+1); else {queue.forEach(q=>URL.revokeObjectURL(q.url));setQueue([]);setIndex(0)}
  };
  const skip=()=>{if(index<queue.length-1)setIndex(index+1);else{queue.forEach(q=>URL.revokeObjectURL(q.url));setQueue([]);setIndex(0)}};

  return <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-black text-slate-900">{title} ({logos.length})</h3><p className="mt-1 text-xs text-slate-500">Select several logos together, then crop and resize each one before upload.</p></div><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white"><Upload size={15}/> Add logos<input type="file" multiple accept="image/*" className="hidden" onChange={e=>{choose(e.target.files);e.target.value=''}}/></label></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{logos.map((logo)=><div key={logo.id} className="group relative flex aspect-square items-center justify-center rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200"><img src={logo.src} alt={logo.name} className="max-h-20 w-full object-contain"/><button title="Delete logo" onClick={()=>window.confirm('Delete this logo?')&&setLogos(logos.filter((x)=>x.id!==logo.id))} className="absolute right-1 top-1 rounded-full bg-red-600 p-1.5 text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"><Trash2 size={13}/></button></div>)}</div>
    {current&&<div className="fixed inset-0 z-[500] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"><div className="w-full max-w-3xl rounded-[28px] bg-white p-5 shadow-2xl sm:p-7"><div className="flex items-start justify-between gap-4"><div><h4 className="text-xl font-black text-slate-950">Crop logo {index+1} of {queue.length}</h4><p className="text-sm text-slate-500">{current.file.name} — adjust one logo at a time, then continue.</p></div><button onClick={()=>{queue.forEach(q=>URL.revokeObjectURL(q.url));setQueue([]);setIndex(0)}} className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600">Cancel all</button></div>
      <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1fr)_250px]"><div className="mx-auto flex aspect-square w-full max-w-[430px] items-center justify-center overflow-hidden rounded-2xl bg-[linear-gradient(45deg,#eef2f7_25%,transparent_25%),linear-gradient(-45deg,#eef2f7_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#eef2f7_75%),linear-gradient(-45deg,transparent_75%,#eef2f7_75%)] bg-[length:24px_24px] bg-[position:0_0,0_12px,12px_-12px,-12px_0px] ring-2 ring-blue-500"><img ref={imgRef} src={current.url} alt="Crop preview" draggable={false} className="max-w-none select-none" style={{width:`${Math.max(10,Math.min(250,zoom*100))}%`,transform:`translate(${offsetX}%, ${offsetY}%)`,transformOrigin:'center'}}/></div>
      <div className="grid content-start gap-5"><label className="grid gap-2 text-sm font-bold text-slate-700">Zoom <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/><span className="text-xs font-medium text-slate-400">{Math.round(zoom*100)}%</span></label><label className="grid gap-2 text-sm font-bold text-slate-700">Move left / right<input type="range" min="-100" max="100" value={offsetX} onChange={e=>setOffsetX(Number(e.target.value))}/></label><label className="grid gap-2 text-sm font-bold text-slate-700">Move up / down<input type="range" min="-100" max="100" value={offsetY} onChange={e=>setOffsetY(Number(e.target.value))}/></label><button onClick={resetCrop} className="rounded-xl bg-slate-100 px-4 py-2.5 font-bold text-slate-700">Reset crop</button></div></div>
      <div className="mt-6 flex flex-wrap justify-end gap-3"><button onClick={skip} className="rounded-xl bg-slate-100 px-5 py-2.5 font-bold text-slate-700">Skip</button><button onClick={cropCurrent} className="rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white">Crop & {index<queue.length-1?'Next':'Upload'}</button></div></div></div>}
  </div>;
}

function ReviewsManager({ reviews, setReviews }: {reviews:Item[];setReviews:(v:any)=>void}) {
  const blank={type:'student',name:'',short:''};
  const [form,setForm]=useState<Item>(blank); const [editing,setEditing]=useState<string|null>(null);
  const save=()=>{
    if(!form.name.trim()||!form.short.trim()) return alert('Heading and body are required.');
    // name = bold heading, short/full = body (kept in sync for the "Read full review" modal).
    const item={...form,full:form.short,id:editing||`review-${Date.now()}`,initial:form.name.trim()[0].toUpperCase()};
    setReviews(editing?reviews.map(x=>x.id===editing?item:x):[...reviews,item]); setForm(blank); setEditing(null);
  };
  return <div className="grid gap-6">
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-xl font-black text-slate-950">Review Management</h3>
      <p className="mt-1 text-sm text-slate-500">Pick where the review appears, then just a bold heading and the body text.</p>
      <div className="mt-4 grid gap-4">
        <select className={inputClass()} value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="client">Client Review</option><option value="student">Student Review</option><option value="staff">Staff Testimonial</option></select>
        <input className={inputClass()} placeholder="Heading (bold) — e.g. reviewer name or title" value={form.name||''} onChange={e=>setForm({...form,name:e.target.value})}/>
        <textarea className={inputClass()} rows={4} placeholder="Body text" value={form.short||''} onChange={e=>setForm({...form,short:e.target.value})}/>
      </div>
      <button onClick={save} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white"><Save size={16}/>{editing?'Update':'Add'} Review</button>
    </div>
    <div className="grid gap-3">{reviews.map(r=><div key={r.id||r.name} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-black uppercase text-blue-700">{r.type||'student'}</span><div className="min-w-0 flex-1"><p className="font-black">{r.name}</p><p className="truncate text-sm text-slate-500">{r.short}</p></div><button className="rounded-lg bg-slate-100 p-2" onClick={()=>{setEditing(r.id);setForm({...blank,...r})}}><Edit2 size={16}/></button><button className="rounded-lg bg-red-50 p-2 text-red-600" onClick={()=>window.confirm('Delete this review?')&&setReviews(reviews.filter(x=>x.id!==r.id))}><Trash2 size={16}/></button></div>)}</div>
  </div>;
}

function ContactsManager({contacts,setContacts}:{contacts:Item;setContacts:(v:any)=>void}) {
  const normalizedPhones = (contacts?.phones && contacts.phones.length) ? contacts.phones : [
    { id: 'ph-1', label: 'Office', number: contacts?.phone1 || '' },
    { id: 'ph-2', label: 'Mobile', number: contacts?.phone2 || '' },
  ].filter((p) => p.number);
  const normalizedAddresses = (contacts?.addresses && contacts.addresses.length) ? contacts.addresses : [
    { id: 'ad-1', label: 'Office', text: contacts?.address || '' },
  ].filter((a) => a.text);
  const normalizedLocations = (contacts?.locations && contacts.locations.length) ? contacts.locations : [
    { id: 'loc-1', label: contacts?.locationLabel || 'Main Office', mapUrl: contacts?.mapUrl || '' },
  ];
  const normalized = { ...(contacts || {}), phones: normalizedPhones, addresses: normalizedAddresses, locations: normalizedLocations, socialLinks: (contacts?.socialLinks && contacts.socialLinks.length) ? contacts.socialLinks : [
    { id: 'facebook', label: 'Facebook', url: contacts?.facebook || '' },
    { id: 'instagram', label: 'Instagram', url: contacts?.instagram || '' },
    { id: 'linkedin', label: 'LinkedIn', url: contacts?.linkedin || '' },
  ] };
  const [form,setForm]=useState(normalized);
  const fields=['whatsapp','whatsappPopup','machineService','email','careersEmail'];
  const updatePhone=(id:string,patch:Item)=>setForm({...form,phones:(form.phones||[]).map((p:Item)=>p.id===id?{...p,...patch}:p)});
  const addPhone=()=>setForm({...form,phones:[...(form.phones||[]),{id:`ph-${Date.now()}`,label:'',number:''}]});
  const removePhone=(id:string)=>setForm({...form,phones:(form.phones||[]).filter((p:Item)=>p.id!==id)});
  const updateAddress=(id:string,patch:Item)=>setForm({...form,addresses:(form.addresses||[]).map((a:Item)=>a.id===id?{...a,...patch}:a)});
  const addAddress=()=>setForm({...form,addresses:[...(form.addresses||[]),{id:`ad-${Date.now()}`,label:'',text:''}]});
  const removeAddress=(id:string)=>setForm({...form,addresses:(form.addresses||[]).filter((a:Item)=>a.id!==id)});
  const updateLocation=(id:string,patch:Item)=>setForm({...form,locations:(form.locations||[]).map((l:Item)=>l.id===id?{...l,...patch}:l)});
  const addLocation=()=>setForm({...form,locations:[...(form.locations||[]),{id:`loc-${Date.now()}`,label:'New Location',mapUrl:''}]});
  const removeLocation=(id:string)=>setForm({...form,locations:(form.locations||[]).filter((l:Item)=>l.id!==id)});
  const updateSocial=(id:string,patch:Item)=>setForm({...form,socialLinks:(form.socialLinks||[]).map((s:Item)=>s.id===id?{...s,...patch}:s)});
  const addSocial=()=>setForm({...form,socialLinks:[...(form.socialLinks||[]),{id:`social-${Date.now()}`,label:'New Social Link',url:''}]});
  const removeSocial=(id:string)=>setForm({...form,socialLinks:(form.socialLinks||[]).filter((s:Item)=>s.id!==id)});
  const save=()=>{
    const next={...form};
    const fb=(next.socialLinks||[]).find((s:Item)=>String(s.label||'').toLowerCase().includes('facebook'));
    const ig=(next.socialLinks||[]).find((s:Item)=>String(s.label||'').toLowerCase().includes('instagram'));
    const li=(next.socialLinks||[]).find((s:Item)=>String(s.label||'').toLowerCase().includes('linkedin'));
    next.facebook=fb?.url||next.facebook||''; next.instagram=ig?.url||next.instagram||''; next.linkedin=li?.url||next.linkedin||'';
    const livePhones=(next.phones||[]).filter((p:Item)=>String(p.number||'').trim());
    if(livePhones[0])next.phone1=livePhones[0].number;
    if(livePhones[1])next.phone2=livePhones[1].number; else if(livePhones[0])next.phone2=livePhones[0].number;
    const liveAddr=(next.addresses||[]).find((a:Item)=>String(a.text||'').trim());
    if(liveAddr)next.address=liveAddr.text;
    const firstLoc=(next.locations||[]).find((l:Item)=>String(l.mapUrl||'').trim());
    if(firstLoc){ next.locationLabel=firstLoc.label||next.locationLabel||''; next.mapUrl=firstLoc.mapUrl||next.mapUrl||''; }
    setContacts(next); alert('Contact details, location and social media links saved.');
  };
  return <div className="grid gap-6">
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><h3 className="text-xl font-black">Contact Details, Location & Service Number</h3><div className="mt-4 grid gap-4 md:grid-cols-2">{fields.map(f=><label key={f} className="grid gap-1 text-sm font-bold text-slate-700">{f==='whatsappPopup'?'WhatsApp Pop-up Number (floating chat button)':f}<textarea rows={f==='address'?3:1} className={inputClass()} value={form[f]||''} onChange={e=>setForm({...form,[f]:e.target.value})}/></label>)}</div></div>
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><div className="flex flex-wrap items-center gap-3"><h3 className="text-xl font-black">Phone Numbers</h3><button onClick={addPhone} className="ml-auto rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">Add Phone</button></div><p className="mt-1 text-sm text-slate-500">All numbers listed here show on the Contacts page. The first two also feed the footer and Quick Contact buttons.</p><div className="mt-4 grid gap-3">{(form.phones||[]).map((p:Item)=><div key={p.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_2fr_auto]"><input className={inputClass()} placeholder="Label, e.g. Sales" value={p.label||''} onChange={e=>updatePhone(p.id,{label:e.target.value})}/><input className={inputClass()} placeholder="Phone number" value={p.number||''} onChange={e=>updatePhone(p.id,{number:e.target.value})}/><button onClick={()=>removePhone(p.id)} className="rounded-xl bg-red-50 px-4 py-2 font-bold text-red-600">Delete</button></div>)}</div></div>
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><div className="flex flex-wrap items-center gap-3"><h3 className="text-xl font-black">Addresses</h3><button onClick={addAddress} className="ml-auto rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">Add Address</button></div><p className="mt-1 text-sm text-slate-500">Every address shows on the Contacts page. The first one also feeds the footer.</p><div className="mt-4 grid gap-3">{(form.addresses||[]).map((a:Item)=><div key={a.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_3fr_auto]"><input className={inputClass()} placeholder="Label, e.g. Office / Site" value={a.label||''} onChange={e=>updateAddress(a.id,{label:e.target.value})}/><textarea rows={2} className={inputClass()} placeholder="Full address" value={a.text||''} onChange={e=>updateAddress(a.id,{text:e.target.value})}/><button onClick={()=>removeAddress(a.id)} className="rounded-xl bg-red-50 px-4 py-2 font-bold text-red-600">Delete</button></div>)}</div></div>
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><div className="flex flex-wrap items-center gap-3"><h3 className="text-xl font-black">Map Locations</h3><button onClick={addLocation} className="ml-auto rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">Add New Location</button></div><p className="mt-1 text-sm text-slate-500">Each location shows on the Contacts page with its Google Maps link. The first one is also used in the footer.</p><div className="mt-4 grid gap-3">{(form.locations||[]).map((loc:Item)=><div key={loc.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_2fr_auto]"><input className={inputClass()} placeholder="Label, e.g. Office — Tambaram" value={loc.label||''} onChange={e=>updateLocation(loc.id,{label:e.target.value})}/><input className={inputClass()} placeholder="Google Maps URL" value={loc.mapUrl||''} onChange={e=>updateLocation(loc.id,{mapUrl:e.target.value})}/><button onClick={()=>removeLocation(loc.id)} className="rounded-xl bg-red-50 px-4 py-2 font-bold text-red-600">Delete</button></div>)}</div></div>
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><div className="flex flex-wrap items-center gap-3"><h3 className="text-xl font-black">Social Media Links</h3><button onClick={addSocial} className="ml-auto rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">Add New Social</button></div><div className="mt-4 grid gap-3">{(form.socialLinks||[]).map((social:Item)=><div key={social.id} className="grid gap-3 rounded-xl bg-slate-50 p-3 md:grid-cols-[1fr_2fr_auto]"><input className={inputClass()} placeholder="Label, e.g. YouTube" value={social.label||''} onChange={e=>updateSocial(social.id,{label:e.target.value})}/><input className={inputClass()} placeholder="URL" value={social.url||''} onChange={e=>updateSocial(social.id,{url:e.target.value})}/><button onClick={()=>removeSocial(social.id)} className="rounded-xl bg-red-50 px-4 py-2 font-bold text-red-600">Delete</button></div>)}</div></div>
    <button onClick={save} className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white"><Save size={16}/> Save Contact Details</button>
  </div>;
}

function HomeStatsManager({ stats, setStats }: {stats:Item[];setStats:(v:any)=>void}) {
  const [draft,setDraft]=useState<Item[]>(()=>stats.map((s)=>({...s})));
  useEffect(()=>setDraft(stats.map((s)=>({...s}))),[stats]);
  const update=(idx:number,patch:Item)=>setDraft(draft.map((s,i)=>i===idx?{...s,...patch}:s));
  const save=()=>{
    const cleaned=draft.map((s)=>({...s,value:String(s.value||'').trim(),label:String(s.label||'').trim()}));
    if(cleaned.some((s)=>!s.value||!s.label))return alert('Every statistic needs both a value and a label.');
    setStats(cleaned);
    alert('Home page statistics updated.');
  };
  return <div className="grid gap-6">
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div><h3 className="text-xl font-black text-slate-950">Home Page Statistics</h3><p className="mt-1 text-sm text-slate-500">These four values appear in the home-page counter strip. They can be changed only from this admin panel.</p></div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {draft.map((stat,idx)=><div key={stat.id||idx} className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
          <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-blue-600">Counter {idx+1}</p>
          <label className="grid gap-1 text-sm font-bold text-slate-700">Count / value<input className={inputClass()} value={stat.value||''} onChange={e=>update(idx,{value:e.target.value})} placeholder="e.g. 5,000+"/></label>
          <label className="mt-3 grid gap-1 text-sm font-bold text-slate-700">Description<input className={inputClass()} value={stat.label||''} onChange={e=>update(idx,{label:e.target.value})} placeholder="e.g. Students Trained"/></label>
        </div>)}
      </div>
      <button onClick={save} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-bold text-white"><Save size={16}/> Save Home Statistics</button>
    </div>
  </div>;
}

function EmployeeAccountsManager({accounts,setAccounts}:{accounts:Item[];setAccounts:(v:any)=>void}) {
  const [empId,setEmpId]=useState(''); const [pw,setPw]=useState('');
  const [editPw,setEditPw]=useState<Record<string,string>>({});
  const add=()=>{
    const id=empId.trim();
    if(!id)return alert('Enter an employee ID.');
    if(pw.length<8)return alert('Password needs at least 8 characters.');
    if(accounts.some(a=>String(a.empId).toLowerCase()===id.toLowerCase()))return alert('That employee ID already exists.');
    setAccounts([...accounts,{id:`acc-${Date.now()}`,empId:id,password:pw}]); setEmpId(''); setPw('');
  };
  const rename=(id:string,v:string)=>setAccounts(accounts.map(a=>a.id===id?{...a,empId:v}:a));
  const changePw=(id:string)=>{
    const v=editPw[id]||'';
    if(v.length<8)return alert('Password needs at least 8 characters.');
    setAccounts(accounts.map(a=>a.id===id?{...a,password:v}:a));
    setEditPw({...editPw,[id]:''}); alert('Password updated.');
  };
  const remove=(id:string)=>{
    if(accounts.length<=1)return alert('At least one employee account must remain.');
    if(window.confirm('Delete this employee account?'))setAccounts(accounts.filter(a=>a.id!==id));
  };
  return <div className="grid max-w-3xl gap-6">
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-xl font-black">Employee Accounts</h3>
      <p className="mt-1 text-sm text-slate-500">Admin login requires an Employee ID and its password. Add an account per employee; each can be edited or removed here.</p>
      <div className="mt-5 grid gap-3">
        {accounts.map(a=><div key={a.id} className="grid gap-3 rounded-xl bg-slate-50 p-4 md:grid-cols-[1fr_1fr_auto_auto]">
          <input className={inputClass()} value={a.empId||''} onChange={e=>rename(a.id,e.target.value)} placeholder="Employee ID"/>
          <input type="password" className={inputClass()} value={editPw[a.id]||''} onChange={e=>setEditPw({...editPw,[a.id]:e.target.value})} placeholder="New password (8+ chars)"/>
          <button onClick={()=>changePw(a.id)} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white">Set Password</button>
          <button onClick={()=>remove(a.id)} className="rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600">Delete</button>
        </div>)}
      </div>
    </div>
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h3 className="text-lg font-black">Add Employee Account</h3>
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <input className={inputClass()} placeholder="Employee ID (e.g. RS-EMP-002)" value={empId} onChange={e=>setEmpId(e.target.value)}/>
        <input type="password" className={inputClass()} placeholder="Password (8+ characters)" value={pw} onChange={e=>setPw(e.target.value)}/>
        <button onClick={add} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 font-bold text-white"><Save size={16}/> Add</button>
      </div>
    </div>
  </div>;
}

function AdminControlCenter(props:any) {
  const { reviewsList,setReviewsList,clientLogos,setClientLogos,studentLogos,setStudentLogos,collegeLogos,setCollegeLogos,eduPartnerLogos,setEduPartnerLogos,contactsData,setContactsData,ventures,setVentures,updates,setUpdates,events,setEvents,academicPartnerships,setAcademicPartnerships,homeStats,setHomeStats,adminPassword,setAdminPassword,adminAccounts,setAdminAccounts,logoutAdmin,goToSection }=props;
  const [tab,setTab]=useState('overview');
  const tabs=[['overview','Overview'],['home-stats','Home Stats'],['careers','Careers'],['updates','Industrial Updates'],['ventures','Ventures'],['events','Events'],['logos','Logos'],['reviews','Reviews'],['academic','Academic'],['contacts','Contacts'],['security','Security'],['photos','Photos']];
  const stats=[['Updates',updates.length,'product-updates'],['Ventures',ventures.length,'products'],['Events',events.length,'events'],['Client Logos',clientLogos.length,'clients-reviews'],['Student Logos',studentLogos.length,'clients-reviews'],['College Logos',collegeLogos.length,'clients-reviews'],['Edu Partner Logos',(eduPartnerLogos||[]).length,'clients-reviews'],['Reviews',reviewsList.length,'clients-reviews']];
  return <div className="py-8">
    <div className="mb-8 rounded-[28px] bg-white p-6 shadow-xl ring-1 ring-slate-200"><div className="flex flex-wrap items-center gap-4"><div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white"><Lock size={26}/></div><div><p className="text-xs font-black uppercase tracking-[0.25em] text-blue-600">Restricted CMS</p><h2 className="text-3xl font-black text-slate-950">Retech Admin Control Center</h2><p className="mt-1 text-sm text-slate-500">Home counters, careers, updates, ventures, events, photos, logos, reviews, academics, contacts and security.</p></div><button onClick={logoutAdmin} className="ml-auto inline-flex items-center gap-2 rounded-xl bg-red-500 px-4 py-2 font-semibold text-white"><LogOut size={16}/> Logout</button></div></div>
    <div className="mb-6 overflow-x-auto rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200"><div className="flex min-w-max gap-1">{tabs.map(([k,l])=><button key={k} onClick={()=>setTab(k)} className={`rounded-xl px-4 py-2.5 text-sm font-bold ${tab===k?'bg-blue-600 text-white':'text-slate-600 hover:bg-slate-100'}`}>{l}</button>)}</div></div>
    {tab==='overview'&&<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{stats.map(([l,v,s])=><button key={l} onClick={()=>goToSection(s)} className="rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200 hover:-translate-y-1"><p className="text-sm font-semibold text-slate-500">{l}</p><p className="mt-2 text-3xl font-black">{v}</p></button>)}<div className="sm:col-span-2 lg:col-span-4 rounded-2xl bg-blue-50 p-5 text-sm font-semibold text-blue-900">This frontend-only build persists admin content in this browser with localStorage. It is ready for <code>npm run dev</code>; shared server-wide administration requires a backend/CMS.</div></div>}
    {tab==='home-stats'&&<HomeStatsManager stats={homeStats||[]} setStats={setHomeStats}/>}
    {tab==='careers'&&<div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200"><h3 className="text-xl font-black">Career Openings</h3><p className="mt-2 text-sm text-slate-600">The Careers tab remains. Use the existing Add Job Opening and delete controls to manage only job openings.</p><button onClick={()=>goToSection('retech-careers')} className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white">Open Careers Manager</button></div>}
    {tab==='updates'&&<CollectionManager title="Industrial Updates" items={updates} setItems={setUpdates} fields={['title','desc']} labels={{title:'Heading (bold)',desc:'Body text'}}/>}
    {tab==='ventures'&&<CollectionManager title="Ventures" items={ventures} setItems={setVentures} fields={['title','desc','link']}/>}
    {tab==='events'&&<EventManager items={events} setItems={setEvents}/>}
    {tab==='logos'&&<div className="grid gap-5"><LogoCollection title="Client Logos" logos={clientLogos} setLogos={setClientLogos}/><LogoCollection title="Companies Our Students Joined" logos={studentLogos} setLogos={setStudentLogos}/><LogoCollection title="College / Academic Logos" logos={collegeLogos} setLogos={setCollegeLogos}/><LogoCollection title="Associated Educational Partners" logos={eduPartnerLogos||[]} setLogos={setEduPartnerLogos}/></div>}
    {tab==='reviews'&&<ReviewsManager reviews={reviewsList} setReviews={setReviewsList}/>}
    {tab==='academic'&&<CollectionManager title="Academic Partnerships" items={academicPartnerships} setItems={setAcademicPartnerships} fields={['title','desc']}/>}
    {tab==='contacts'&&<ContactsManager contacts={contactsData} setContacts={setContactsData}/>}
    {tab==='security'&&<EmployeeAccountsManager accounts={adminAccounts||[]} setAccounts={setAdminAccounts}/>}
    {tab==='photos'&&<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[['events-iv','Industrial Visit Photos'],['events-workshops','Workshop Photos'],['events-techtalks','Tech Talk Photos']].map(([key,label])=><button key={key} onClick={()=>goToSection(key)} className="rounded-2xl bg-white p-6 text-left shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1"><p className="font-black">{label}</p><p className="mt-1 text-sm text-slate-500">Open the page to upload multiple photos, crop, zoom, reposition and delete them.</p></button>)}</div>}
  </div>;
}

export default AdminControlCenter;
