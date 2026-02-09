'use client';

import React, {useEffect, useState,useRef } from 'react';
import {
    ChevronDown,
    ChevronUp,
    MapPin,
    Mail,
    Phone,
    ZoomIn,
    ZoomOut,
    Move,
    Layers,
    Search
} from 'lucide-react';

// --- Mock Data: Tree Structure ---

    


// Recursive Node Component
const OrgNode = ({ node, level = 0, searchQuery = '' }: { node: any, level?: number, searchQuery?: string }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasChildren = node.children && node.children.length > 0;

    const isMatch = searchQuery && (
        node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.role.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const sendEmail = async (node: any) => {
  try {
    const response = await fetch("http://localhost:8081/api/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: node.email,
        subject: "Message from ZentraHR",
        message: `Hello Good morning ${node.name} garu, This mail is from white whale software solutions`,
      }),
    });

    if (!response.ok) throw new Error("Mail failed");

    alert("Email Sent ✅");
  } catch (error) {
    console.error(error);
    alert("Email Failed ❌");
  }
};


    // If searching, force expand everything to show deep matches
    const showChildren = (hasChildren && (isExpanded || !!searchQuery));

    return (
        <div className="flex flex-col items-center relative">

            {/* The Card */}
            <div className={`peer group relative z-10 w-56 transition-all duration-300 ${level === 0 ? 'scale-110 mb-8' : 'mb-8'}`}>
                <div className={`
                    bg-white rounded-2xl border-b-4 border-blue-500 shadow-sm transition-all overflow-hidden
                    ${isMatch ? 'ring-4 ring-yellow-400 scale-105 shadow-2xl' : 'hover:shadow-xl hover:-translate-y-1'}
                `}>
                    <div className="p-4 flex flex-col items-center text-center">
                        <div className="relative mb-3">
                           <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 border-4 border-white shadow-md">
  {node.name?.charAt(0)}
</div>
 
                            {hasChildren && !searchQuery && (
                                <button
                                    onClick={() => setIsExpanded(!isExpanded)}
                                    className="absolute -bottom-2 -right-2 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center border border-slate-100 hover:bg-slate-50 text-slate-500 z-20"
                                >
                                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </button>
                            )}
                        </div>

                        <h4 className="font-bold text-slate-900 text-lg leading-tight mb-1">
                            {isMatch ? <span className="bg-yellow-100 text-slate-900 px-1 rounded">{node.name}</span> : node.name}
                        </h4>
                        <p className={`text-xs font-bold uppercase tracking-wide text-slate-600 mb-2`}>{node.role}</p>


{/* Employee Details - Clickable */}
<div className="mt-3 w-full border-t border-slate-200 pt-3 text-xs text-slate-700 space-y-2 text-left">
{/* EMAIL */}
  {node.email && (
  <button
    onClick={() => sendEmail(node)}
    className="flex items-center gap-2 hover:text-blue-600"
    title="Send Email"
  >
    <Mail size={14} />
    <span>{node.email}</span>
  </button>
)}

 


  {/* PHONE */}
  {node.phone && (
    <a
      href={`tel:${node.phone}`}
      className="flex items-center gap-2 hover:text-green-600"
    >
      <Phone size={14} />
      <span>{node.phone}</span>
    </a>
  )}

  {/* LOCATION */}
 {node.location && (
  <a
    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(node.location)}`}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center justify-center gap-1 hover:text-blue-600 cursor-pointer"
  >
    <MapPin size={12} />
    <span>{node.location}</span>
  </a>
)}

</div>



                    </div>
                </div>
            </div>

            {/* Connecting Lines */}
            {showChildren && (
                <div className="flex flex-col items-center animate-in fade-in slide-in-from-top-4 duration-300">
                    {/* Vertical line from parent */}
                    <div className="w-0.5 h-8 bg-slate-300"></div>

                    {/* Horizontal connector line */}
                    <div className="flex items-start justify-center relative">
                        {/* The absolute horizontal bar crossing all children */}
                        {node.children.length > 1 && (
                            <div className="absolute top-0 h-0.5 bg-slate-300 w-[calc(100%-16rem)] left-1/2 -translate-x-1/2"></div>
                        )}

                        <div className="flex gap-8 pt-0 relative">
                            {node.children.map((child: any, idx: number) => (
                                <div key={child.id} className="flex flex-col items-center relative">
                                    {/* Vertical line to child */}
                                    <div className="w-0.5 h-8 bg-slate-300 -mt-0.5 mb-2 relative">
                                        {/* Connector Dot */}
                                        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-slate-300"></div>
                                    </div>
                                    <OrgNode node={child} level={level + 1} searchQuery={searchQuery} />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default function OrgChartPage() {
    
    // ✅ STEP 1: state to store backend data
    type OrgNodeType = {
  id: number;
  name: string;
  role: string;
  children: OrgNodeType[];
};

const [orgData, setOrgData] = useState<OrgNodeType | null>(null);

    const [loading, setLoading] = useState(true);

    const [zoom, setZoom] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    // 🔹 NEW: toggle employee details
  const [showDetails, setShowDetails] = useState(true);

  // 🔹 NEW: enable move/drag
  const [dragEnabled, setDragEnabled] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragPos = useRef({ x: 0, y: 0 });


    // ✅ STEP 2: fetch data from Spring Boot
    useEffect(() => {
        fetch("http://localhost:8081/api/org-chart")
            .then(res => res.json())
            .then(data => {
                console.log("ORG DATA FROM BACKEND:",data);
                setOrgData(data.children[0]); // root node
                setLoading(false);
            })
            .catch(err => {
                console.error("Backend error:", err);
                setLoading(false);
            });
    }, []);

    // ✅ STEP 3: loading state
    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center text-xl font-bold">
                Loading Organization Chart...
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-2rem)] bg-slate-50/50 flex flex-col overflow-hidden relative">


            {/* Header / Toolbar overlay */}
            <div className="absolute top-6 left-6 z-50 bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-slate-200/50 flex flex-col md:flex-row items-center justify-between w-[calc(100%-3rem)] md:w-auto gap-8">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Organization Chart</h1>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Interactive Hierarchy</p>
                </div>

                {/* Search Bar */}
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Find employee..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                    />
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={() => setZoom(Math.max(0.5, zoom - 0.1))} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"><ZoomOut size={20} /></button>
                    <span className="font-mono font-bold text-slate-600 w-12 text-center">{Math.round(zoom * 100)}%</span>
                    <button onClick={() => setZoom(Math.min(2, zoom + 0.1))} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 transition-colors"><ZoomIn size={20} /></button>
                </div>
            </div>

            {/* Helper Floating Action */}
            <div className="absolute bottom-8 right-8 z-50 flex flex-col gap-3">
                <button className="w-12 h-12 bg-white rounded-full shadow-xl flex items-center justify-center text-slate-600 hover:text-blue-600 transition-colors">
                    <Layers size={20} />
                </button>
                <button className="w-12 h-12 bg-slate-900 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-transform">
                    <Move size={20} />
                </button>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 overflow-auto cursor-grab active:cursor-grabbing custom-scrollbar flex items-start justify-start pt-32 pb-20 px-40">

                <div
  style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
  className="transition-transform duration-200 ease-out inline-block min-w-max"
>

                   {orgData && <OrgNode node={orgData} searchQuery={searchQuery} />} 
                </div>
            </div>

            {/* Background Grid Pattern */}
            <div className="absolute inset-0 pointer-events-none -z-10 opacity-[0.03]" style={{
                backgroundImage: 'radial-gradient(#000 1px, transparent 1px)',
                backgroundSize: '20px 20px'
            }}></div>
        </div>
    );
}
