import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { collection, doc, getDoc, getDocs, Timestamp, writeBatch } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { ArrowLeft, CheckCircle2, Clipboard, Download, Loader2, Upload, X } from 'lucide-react';

type Props = { isOpen: boolean; onClose: () => void; roomId: string; roomName: string };
type TransferData = { format: string; version: number; exportedAt: string; room: { name: string }; collections: Record<string, any[]>; archives?: any[] };
const MAIN_COLLECTIONS = ['members', 'expenses', 'transactions', 'monthlyReports'];
const encode = (value: any): any => {
  if (value && typeof value.toDate === 'function') return { __roomCostTimestamp: value.toDate().toISOString() };
  if (Array.isArray(value)) return value.map(encode);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, encode(v)]));
  return value;
};
const decode = (value: any): any => {
  if (Array.isArray(value)) return value.map(decode);
  if (value && typeof value === 'object') {
    if (typeof value.__roomCostTimestamp === 'string') return Timestamp.fromDate(new Date(value.__roomCostTimestamp));
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, decode(v)]));
  }
  return value;
};
const records = (snap: any) => snap.docs.map((item: any) => ({ id: item.id, ...encode(item.data()) }));
export default function RoomDataTransferModal({ isOpen, onClose, roomId, roomName }: Props) {
  const [mode, setMode] = useState<'choice'|'export'|'import'>('choice');
  const [payload, setPayload] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const parsed = useMemo(() => { try { const data = JSON.parse(payload); return data?.format === 'ROOM_COST_TRANSFER' && data?.version === 1 && data?.collections ? data as TransferData : null; } catch { return null; } }, [payload]);
  const reset = () => { setMode('choice'); setPayload(''); setError(''); setNotice(''); setBusy(false); };
  const close = () => { reset(); onClose(); };
  const exportData = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      const roomSnap = await getDoc(doc(db, 'rooms', roomId));
      if (!roomSnap.exists() || roomSnap.data().ownerUid !== auth.currentUser?.uid) throw new Error('Only the Room Admin can export data.');
      const snaps = await Promise.all(MAIN_COLLECTIONS.map(name => getDocs(collection(db, 'rooms', roomId, name))));
      const archiveSnap = await getDocs(collection(db, 'rooms', roomId, 'resetArchives'));
      const archives = await Promise.all(archiveSnap.docs.map(async archive => {
        const base = collection(db, 'rooms', roomId, 'resetArchives', archive.id);
        const children = await Promise.all(['members','expenses','transactions'].map(async kind => [kind, records(await getDocs(collection(db, 'rooms', roomId, 'resetArchives', archive.id, kind)))] as const));
        return { id: archive.id, data: encode(archive.data()), collections: Object.fromEntries(children) };
      }));
      const data: TransferData = {
        format: 'ROOM_COST_TRANSFER', version: 1, exportedAt: new Date().toISOString(),
        room: { name: String(roomSnap.data().name || roomName) },
        collections: Object.fromEntries(MAIN_COLLECTIONS.map((name, i) => [name, records(snaps[i])])),
        archives
      };
      const text = JSON.stringify(data);
      setPayload(text);
      setMode('export');
      setNotice('Your room data is ready. Copy all text below and keep it somewhere safe.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not export room data.'); }
    finally { setBusy(false); }
  };
  const copyData = async () => {
    try { await navigator.clipboard.writeText(payload); setNotice('All room data copied successfully.'); }
    catch { setNotice('Select the text and copy it manually.'); }
  };
  const importData = async () => {
    if (!parsed) { setError('This data text is not a valid ROOM COST export.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const roomSnap = await getDoc(doc(db, 'rooms', roomId));
      if (!roomSnap.exists() || roomSnap.data().ownerUid !== auth.currentUser?.uid) throw new Error('Only the Room Admin can import data.');
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Please sign in again before importing.');
      const members = parsed.collections.members || [];
      const expenses = parsed.collections.expenses || [];
      const transactions = parsed.collections.transactions || [];
      const reports = parsed.collections.monthlyReports || [];
      if (members.length + expenses.length + transactions.length + reports.length > 1500) throw new Error('This export is too large to import in one operation. Please contact support.');
      const memberIds = new Map<string,string>();
      members.forEach((m: any) => memberIds.set(String(m.id), doc(collection(db, 'rooms', roomId, 'members')).id));
      const jobs: Array<{ path: string; id: string; data: any }> = [];
      members.forEach((m: any) => { const { id, ...data } = m; jobs.push({ path: 'members', id: memberIds.get(String(id))!, data: decode(data) }); });
      expenses.forEach((e: any) => { const { id, ...data } = e; jobs.push({ path: 'expenses', id: doc(collection(db, 'rooms', roomId, 'expenses')).id, data: { ...decode(data), paidBy: uid } }); });
      transactions.forEach((t: any) => { const { id, ...data } = t; jobs.push({ path: 'transactions', id: doc(collection(db, 'rooms', roomId, 'transactions')).id, data: { ...decode(data), ...(memberIds.has(String(data.memberId)) ? { memberId: memberIds.get(String(data.memberId)) } : {}) } }); });
      reports.forEach((r: any) => { const { id, ...data } = r; jobs.push({ path: 'monthlyReports', id: doc(collection(db, 'rooms', roomId, 'monthlyReports')).id, data: decode(data) }); });
      for (let i = 0; i < jobs.length; i += 400) {
        const batch = writeBatch(db);
        jobs.slice(i, i + 400).forEach(job => batch.set(doc(db, 'rooms', roomId, job.path, job.id), job.data));
        await batch.commit();
      }
      for (const archive of parsed.archives || []) {
        const archiveId = doc(collection(db, 'rooms', roomId, 'resetArchives')).id;
        const { id: _oldId, data: archiveData, collections: archiveCollections } = archive;
        await writeBatch(db).set(doc(db, 'rooms', roomId, 'resetArchives', archiveId), decode(archiveData)).commit();
        for (const kind of ['members','expenses','transactions']) {
          const items = archiveCollections?.[kind] || [];
          for (let i = 0; i < items.length; i += 400) {
            const batch = writeBatch(db);
            items.slice(i, i + 400).forEach((item: any) => { const { id, ...data } = item; batch.set(doc(db, 'rooms', roomId, 'resetArchives', archiveId, kind, doc(collection(db, 'rooms', roomId, 'resetArchives', archiveId, kind)).id), decode(data)); });
            await batch.commit();
          }
        }
      }
      setNotice('Import completed. Your existing account details were kept unchanged.');
      setMode('choice'); setPayload('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Import could not be completed.'); }
    finally { setBusy(false); }
  };
  return <AnimatePresence>{isOpen && <motion.div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={close}><motion.div initial={{scale:.96,y:12}} animate={{scale:1,y:0}} exit={{scale:.96,y:12}} onClick={e=>e.stopPropagation()} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
    <div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2">{mode!=='choice'&&<button onClick={()=>{setMode('choice');setError('');setNotice('')}} className="rounded-full bg-slate-100 p-2"><ArrowLeft size={18}/></button>}<div><h2 className="text-xl font-bold text-slate-800">Import &amp; Export Data</h2><p className="text-xs text-slate-500">Transfer room information between accounts</p></div></div><button onClick={close} className="rounded-full bg-slate-100 p-2"><X/></button></div>
    {mode==='choice'&&<div className="space-y-3"><button onClick={exportData} disabled={busy} className="flex w-full items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-left"><Download className="text-blue-700"/><span><b className="block text-slate-800">Export Data</b><small className="text-slate-500">Copy all current room records and reset archives</small></span></button><button onClick={()=>{setMode('import');setNotice('');setError('')}} className="flex w-full items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-left"><Upload className="text-emerald-700"/><span><b className="block text-slate-800">Import Data</b><small className="text-slate-500">Paste previously exported room data</small></span></button></div>}
    {mode==='export'&&<div className="space-y-3"><p className="text-sm text-slate-600">Copy this complete text, then paste it into Import Data in the other account.</p><textarea readOnly value={payload} className="h-44 w-full rounded-xl border border-slate-200 p-3 font-mono text-xs" /><button onClick={copyData} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white"><Clipboard size={18}/>Copy All Data</button></div>}
    {mode==='import'&&<div className="space-y-3"><p className="text-sm text-slate-600">Paste the text copied from Export Data.</p><textarea value={payload} onChange={e=>setPayload(e.target.value)} placeholder="Paste exported ROOM COST data here…" className="h-44 w-full rounded-xl border border-slate-200 p-3 font-mono text-xs"/>{parsed&&<div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><b>Data preview</b><p>{(parsed.collections.members||[]).length} members · {(parsed.collections.expenses||[]).length} expenses · {(parsed.collections.transactions||[]).length} transactions · {(parsed.archives||[]).length} reset archives</p><p className="mt-1 text-xs text-slate-500">Source Room: {parsed.room?.name||'Room'} · Existing account details will remain unchanged.</p></div>}<button onClick={importData} disabled={busy||!parsed} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:opacity-50">{busy?<Loader2 className="animate-spin"/>:<CheckCircle2 size={18}/>}Next — Import Data</button></div>}
    {busy&&mode==='choice'&&<p className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="animate-spin" size={16}/>Preparing room data…</p>}
    {notice&&<p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}{error&&<p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <p className="mt-4 text-xs text-slate-400">Import adds the exported records to this Room. It does not change the Gmail, Room Name, login password, or Admin Password.</p>
  </motion.div></motion.div>}</AnimatePresence>;
}