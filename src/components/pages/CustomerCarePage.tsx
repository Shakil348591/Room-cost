import React from 'react';
import {useParams} from 'react-router-dom';

export default function CustomerCarePage(){
  const {roomId=''}=useParams();
  return <main className="min-h-[calc(100dvh-64px)] bg-blue-100 px-4 pb-28 pt-5 text-slate-800">
    <div className="mx-auto w-full max-w-md">
      <h1 className="text-2xl font-bold">Customer Care</h1>
      <p className="mt-1 text-sm text-slate-500">Customer care page</p>
    </div>
  </main>;
}
