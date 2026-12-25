import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { collection, doc, getDoc, getDocs, setDoc, Timestamp, writeBatch } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { ArrowLeft, CheckCircle2, Clipboard, Download, Loader2, Upload, X } from 'lucide-react';

type Props = { isOpen: boolean; onClose: () => void; roomId: string; roomName: string };
type StoredRecord = { id: string; [key: string]: any };
type TransferData = {
  format: 'ROOM_COST_TRANSFER';
  version: 2;
  exportedAt: string;
  room: { name: string; settings: Record<string, any> };
  collections: Record<string, StoredRecord[]>;
  archives: Array<{ id: string; data: Record<string, any>; collections: Record<string, StoredRecord[]> }>;
  summary: { members: number; expenses: number; transactions: number; monthlyReports: number; resetArchives: number; archivedRecords: number; totalPaid: number; totalCost: number; availableBalance: number };
};
const MAIN_COLLECTIONS = ['members', 'expenses', 'transactions', 'monthlyReports'];
const ARCHIVE_COLLECTIONS = ['members', 'expenses', 'transactions'];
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
const records = (snap: any): StoredRecord[] => snap.docs.map((item: any) => ({ id: item.id, ...encode(item.data()) }));
const withoutIdentity = (data: Record<string, any>) => Object.fromEntries(
  Object.entries(data).filter(([key]) => !/(^name$|owneruid|(^|_)uid$|email|password|pin|auth|login)/i.test(key))
);
export default function RoomDataTransferModal({ isOpen, onClose, roomId, roomName }: Props) {
  const [mode, setMode] = useState<'choice'|'export'|'import'>('choice');
  const [payload, setPayload] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const parsed = useMemo(() => {
    try {
      const data = JSON.parse(payload);
      return data?.format === 'ROOM_COST_TRANSFER' && [1, 2].includes(data?.version) && data?.collections ? data as TransferData : null;
    } catch { return null; }
  }, [payload]);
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
        const children = await Promise.all(ARCHIVE_COLLECTIONS.map(async kind => [kind, records(await getDocs(collection(db, 'rooms', roomId, 'resetArchives', archive.id, kind)))] as const));
        return { id: archive.id, data: encode(archive.data()), collections: Object.fromEntries(children) };
      }));
      const collections = Object.fromEntries(MAIN_COLLECTIONS.map((name, i) => [name, records(snaps[i])]));
      const members = collections.members as StoredRecord[];
      const expenses = collections.expenses as StoredRecord[];
      const transactions = collections.transactions as StoredRecord[];
      const totalPaid = members.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const totalCost = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
      const archivedRecords = archives.reduce((sum, archive) => sum + ARCHIVE_COLLECTIONS.reduce((n, kind) => n + (archive.collections[kind]?.length || 0), 0), 0);
      const data: TransferData = {
        format: 'ROOM_COST_TRANSFER', version: 2, exportedAt: new Date().toISOString(),
        room: { name: String(roomSnap.data().name || roomName), settings: encode(withoutIdentity(roomSnap.data())) },
        collections, archives,
        summary: { members: members.length, expenses: expenses.length, transactions: transactions.length, monthlyReports: (collections.monthlyReports as StoredRecord[]).length, resetArchives: archives.length, archivedRecords, totalPaid, totalCost, availableBalance: totalPaid - totalCost }
      };
      setPayload(JSON.stringify(data));
      setMode('export');
      setNotice('Complete room backup is ready. Copy all text and keep it safe.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not export complete room data.'); }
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
      const roomRef = doc(db, 'rooms', roomId);
      const roomSnap = await getDoc(roomRef);
      if (!roomSnap.exists() || roomSnap.data().ownerUid !== auth.currentUser?.uid) throw new Error('Only the Room Admin can import data.');
      if (!auth.currentUser?.uid) throw new Error('Please sign in again before importing.');
      const targetNames = [...MAIN_COLLECTIONS, 'resetArchives'];
      const targetSnaps = await Promise.all(targetNames.map(name => getDocs(collection(db, 'rooms', roomId, name))));
      if (targetSnaps.some(snap => !snap.empty)) throw new Error('This room already contains data. Import is available only in an empty room, so existing records cannot be mixed or duplicated.');
      const jobs: Array<{ path: string; id: string; data: any }> = [];
      for (const kind of MAIN_COLLECTIONS) {
        for (const item of parsed.collections[kind] || []) {
          if (!item?.id) throw new Error('The backup contains a record without an ID.');
          const { id, ...data } = item;
          jobs.push({ path: kind, id: String(id), data: decode(data) });
        }
      }
      const archiveJobs: Array<{ id: string; data: any; collections: Record<string, StoredRecord[]> }> = (parsed as any).archives || [];
      const totalWrites = jobs.length + archiveJobs.reduce((sum, archive) => sum + 1 + ARCHIVE_COLLECTIONS.reduce((n, kind) => n + (archive.collections?.[kind]?.length || 0), 0), 0);
      if (totalWrites > 8000) throw new Error('This backup is too large to import safely in one session.');
      for (let i = 0; i < jobs.length; i += 400) {
        const batch = writeBatch(db);
        jobs.slice(i, i + 400).forEach(job => batch.set(doc(db, 'rooms', roomId, job.path, job.id), job.data));
        await batch.commit();
      }
      for (const archive of archiveJobs) {
        if (!archive.id) throw new Error('A reset archive in this backup is missing its ID.');
        const archiveRef = doc(db, 'rooms', roomId, 'resetArchives', String(archive.id));
        await setDoc(archiveRef, decode(archive.data || {}));
        const archiveWrites: Array<{ kind: string; id: string; data: any }> = [];
        for (const kind of ARCHIVE_COLLECTIONS) {
          for (const item of archive.collections?.[kind] || []) {
            if (!item?.id) throw new Error('A record inside Reset History is missing its ID.');
            const { id, ...data } = item;
            archiveWrites.push({ kind, id: String(id), data: decode(data) });
          }
        }
        for (let i = 0; i < archiveWrites.length; i += 400) {
          const batch = writeBatch(db);
          archiveWrites.slice(i, i + 400).forEach(item => batch.set(doc(db, 'rooms', roomId, 'resetArchives', String(archive.id), item.kind, item.id), item.data));
          await batch.commit();
        }
      }
      if (parsed.version >= 2 && parsed.room?.settings) await setDoc(roomRef, decode(parsed.room.settings), { merge: true });
      setNotice('Import completed. Live data, monthly history, and all Reset History records have been restored. Your destination Room Name, Gmail, login password, and Admin Password remain unchanged.');
      setMode('choice'); setPayload('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Import could not be completed.'); }
    finally { setBusy(false); }
  };
  const summary = parsed?.summary || {
    members: (parsed?.collections?.members || []).length,
    expenses: (parsed?.collections?.expenses || []).length,
    transactions: (parsed?.collections?.transactions || []).length,
    monthlyReports: (parsed?.collections?.monthlyReports || []).length,
    resetArchives: ((parsed as any)?.archives || []).length,
    archivedRecords: 0
  };
  return <AnimatePresence>{isOpen && <motion.div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={close}><motion.div initial={{scale:.96,y:12}} animate={{scale:1,y:0}} exit={{scale:.96,y:12}} onClick={e=>e.stopPropagation()} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl">
    <div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2">{mode!=='choice'&&<button onClick={()=>{setMode('choice');setError('');setNotice('')}} className="rounded-full bg-slate-100 p-2"><ArrowLeft size={18}/></button>}<div><h2 className="text-xl font-bold text-slate-800">Import &amp; Export Data</h2><p className="text-xs text-slate-500">Transfer complete room information between accounts</p></div></div><button onClick={close} className="rounded-full bg-slate-100 p-2"><X/></button></div>
    {mode==='choice'&&<div className="space-y-3"><button onClick={exportData} disabled={busy} className="flex w-full items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-left"><Download className="text-blue-700"/><span><b className="block text-slate-800">Export Data</b><small className="text-slate-500">Back up live records, monthly history, room settings, and every reset archive</small></span></button><button onClick={()=>{setMode('import');setNotice('');setError('')}} className="flex w-full items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-left"><Upload className="text-emerald-700"/><span><b className="block text-slate-800">Import Data</b><small className="text-slate-500">Restore a complete backup into an empty room</small></span></button></div>}
    {mode==='export'&&<div className="space-y-3"><p className="text-sm text-slate-600">Copy this complete backup text, then paste it into Import Data in the destination account.</p><div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><b>Included in this backup</b><p className="mt-1">Room settings · Members · Live costs · Payments · Monthly reports · Reset History ({summary.resetArchives} archives, {summary.archivedRecords} archived records)</p><p className="mt-1 text-xs text-slate-500">Live totals: Paid ₹{Number(summary.totalPaid||0).toLocaleString('en-IN')} · Cost ₹{Number(summary.totalCost||0).toLocaleString('en-IN')} · Available ₹{Number(summary.availableBalance||0).toLocaleString('en-IN')}</p></div><textarea readOnly value={payload} className="h-44 w-full rounded-xl border border-slate-200 p-3 font-mono text-xs"/><button onClick={copyData} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold text-white"><Clipboard size={18}/>Copy All Data</button></div>}
    {mode==='import'&&<div className="space-y-3"><p className="text-sm text-slate-600">Paste the complete text copied from Export Data.</p><textarea value={payload} onChange={e=>setPayload(e.target.value)} placeholder="Paste exported ROOM COST data here…" className="h-44 w-full rounded-xl border border-slate-200 p-3 font-mono text-xs"/>{parsed&&<div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700"><b>Backup preview</b><p>{summary.members} members · {summary.expenses} live costs · {summary.transactions} payments · {summary.monthlyReports} monthly reports</p><p>{summary.resetArchives} reset archives · {summary.archivedRecords} archived records</p><p className="mt-1 text-xs text-slate-500">Source Room: {parsed.room?.name||'Room'} · Destination account details will remain unchanged. Import requires an empty destination room.</p></div>}<button onClick={importData} disabled={busy||!parsed} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-semibold text-white disabled:opacity-50">{busy?<Loader2 className="animate-spin"/>:<CheckCircle2 size={18}/>}Next — Import Data</button></div>}
    {busy&&mode==='choice'&&<p className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-500"><Loader2 className="animate-spin" size={16}/>Preparing complete room backup…</p>}
    {notice&&<p className="mt-3 rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}{error&&<p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <p className="mt-4 text-xs text-slate-400">Import restores the room's data and settings. It does not change the destination Gmail, Room Name, login password, or Admin Password. Import is allowed only when the destination room has no existing records.</p>
  </motion.div></motion.div>}</AnimatePresence>;
}
