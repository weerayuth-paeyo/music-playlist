import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Play, Pause, Search, Music2, FolderPlus, X, Save } from "lucide-react";

/**
 * Music Playlist Application (single-file React demo)
 * - Search songs
 * - Create playlists
 * - Add/remove songs in playlists
 * - Persist playlists to localStorage
 *
 * How to use this file:
 * 1) In a Vite/CRA React project, create src/PlaylistApp.jsx and paste this file.
 * 2) Import and render <PlaylistApp /> in your App.jsx.
 * 3) Run: npm run dev (or npm start) and open http://localhost:5173 (or 3000 for CRA).
 */

const SAMPLE_SONGS = [
    { id: "1", title: "Shut Up and Dance", artist: "WALK THE MOON", album: "TALKING IS HARD", duration: 199 },
    { id: "2", title: "Cough Syrup", artist: "Young the Giant", album: "Young the Giant (SE)", duration: 250 },
    { id: "3", title: "Pumped Up Kicks", artist: "Foster the People", album: "Torches", duration: 239 },
    { id: "4", title: "Take a Walk", artist: "Passion Pit", album: "Gossamer", duration: 244 },
    { id: "5", title: "Work This Body", artist: "WALK THE MOON", album: "TALKING IS HARD", duration: 176 },
    { id: "6", title: "Radioactive", artist: "Imagine Dragons", album: "Night Visions", duration: 187 },
    { id: "7", title: "Everybody Talks", artist: "Neon Trees", album: "Picture Show (Deluxe)", duration: 177 },
    { id: "8", title: "Little Talks", artist: "Of Monsters and Men", album: "My Head Is an Animal", duration: 267 },
    { id: "9", title: "Tongue Tied", artist: "Grouplove", album: "Never Trust a Happy Song", duration: 222 },
    { id: "10", title: "Anna Sun", artist: "WALK THE MOON", album: "Walk the Moon", duration: 275 },
];

const fmt = (s) => {
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, "0")}`;
};

const loadPlaylists = () => {
    try {
        const raw = localStorage.getItem("mp_playlists");
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
};
const savePlaylists = (obj) => localStorage.setItem("mp_playlists", JSON.stringify(obj));

function TopBar({ onNew }) {
    return (
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-b from-zinc-900 to-zinc-800 border-b border-zinc-700">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-700 grid place-items-center"><Music2 /></div>
                <div>
                    <h1 className="text-2xl font-bold">Driving</h1>
                    <p className="text-xs text-zinc-300">Pop jams for the car • 28 songs</p>
                </div>
            </div>
            <div className="flex items-center gap-3">
                <button className="px-4 py-2 rounded-full bg-green-500 hover:bg-green-400 text-black font-semibold flex items-center gap-2">
                    <Play size={18}/> Play
                </button>
                <button onClick={onNew} className="px-3 py-2 rounded-full bg-zinc-700 hover:bg-zinc-600 text-sm flex items-center gap-2">
                    <FolderPlus size={18}/> New Playlist
                </button>
            </div>
        </div>
    );
}

function SearchBar({ value, onChange }) {
    return (
        <div className="px-6 py-3 border-b border-zinc-700 bg-zinc-800/70">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={18} />
                <input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="Filter"
                    className="w-full bg-zinc-900 rounded-xl pl-10 pr-4 py-2 outline-none border border-zinc-700 focus:border-zinc-400"
                />
            </div>
        </div>
    );
}

function SongRow({ song, onAdd, onRemove, inPlaylist }) {
    return (
        <div className="grid grid-cols-12 items-center px-6 py-2 hover:bg-zinc-800/60">
            <div className="col-span-5 flex items-center gap-3">
                <button
                    onClick={() => (inPlaylist ? onRemove(song) : onAdd(song))}
                    className={`p-1 rounded-full border border-zinc-600 hover:bg-zinc-700`}
                    title={inPlaylist ? "Remove from playlist" : "Add to playlist"}
                >
                    {inPlaylist ? <X size={16}/> : <Plus size={16} />}
                </button>
                <div>
                    <div className="font-medium">{song.title}</div>
                    <div className="text-xs text-zinc-400">{song.artist}</div>
                </div>
            </div>
            <div className="col-span-4 text-sm">{song.album}</div>
            <div className="col-span-2 text-sm text-zinc-400">{fmt(song.duration)}</div>
            <div className="col-span-1 flex justify-end pr-2">
                {inPlaylist && (
                    <button onClick={() => onRemove(song)} className="p-1 rounded hover:bg-zinc-700" title="Remove">
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        </div>
    );
}

function ColumnHeader() {
    return (
        <div className="grid grid-cols-12 px-6 py-2 text-xs uppercase tracking-wide text-zinc-400 border-y border-zinc-700 bg-zinc-900/60">
            <div className="col-span-5">Title</div>
            <div className="col-span-4">Album</div>
            <div className="col-span-2">Time</div>
            <div className="col-span-1 text-right pr-2">Actions</div>
        </div>
    );
}

function PlaylistSidebar({ playlists, current, onSelect, onSaveAll }) {
    const keys = Object.keys(playlists);
    return (
        <div className="w-64 border-r border-zinc-700 bg-zinc-900/60 h-full flex flex-col">
            <div className="p-4 font-semibold">Your Playlists</div>
            <div className="flex-1 overflow-auto">
                {keys.length === 0 && <div className="px-4 text-sm text-zinc-400">No playlists yet</div>}
                {keys.map((k) => (
                    <button key={k} onClick={() => onSelect(k)} className={`w-full text-left px-4 py-2 hover:bg-zinc-800 ${current===k?"bg-zinc-800" : ""}`}>
                        {k} <span className="text-xs text-zinc-400">({playlists[k].length})</span>
                    </button>
                ))}
            </div>
            <div className="p-3 border-t border-zinc-700">
                <button onClick={onSaveAll} className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-sm"><Save size={16}/> Save</button>
            </div>
        </div>
    );
}

function NewPlaylistModal({ open, onClose, onCreate }) {
    const [name, setName] = useState("");
    useEffect(()=>{ if(open) setName("") },[open]);
    return (
        <AnimatePresence>
            {open && (
                <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 bg-black/60 grid place-items-center">
                    <motion.div initial={{scale:0.95, opacity:0}} animate={{scale:1, opacity:1}} exit={{scale:0.95, opacity:0}} className="w-full max-w-md bg-zinc-900 rounded-2xl border border-zinc-700 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="font-semibold text-lg">New Playlist</div>
                            <button onClick={onClose} className="p-1 rounded hover:bg-zinc-800"><X/></button>
                        </div>
                        <input value={name} onChange={(e)=>setName(e.target.value)} placeholder="Playlist name" className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 outline-none"/>
                        <div className="mt-4 flex justify-end gap-2">
                            <button onClick={onClose} className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700">Cancel</button>
                            <button disabled={!name.trim()} onClick={()=>{onCreate(name.trim()); onClose();}} className="px-3 py-2 rounded-xl bg-green-500 text-black font-semibold disabled:opacity-50">Create</button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default function PlaylistApp() {
    const [query, setQuery] = useState("");
    const [songs] = useState(SAMPLE_SONGS);
    const [playlists, setPlaylists] = useState(() => loadPlaylists());
    const [current, setCurrent] = useState(Object.keys(loadPlaylists())[0] || "My First Playlist");
    const [modal, setModal] = useState(false);

    // ensure current playlist exists
    useEffect(() => {
        setPlaylists((p) => {
            if (!p[current]) {
                const next = { ...p, [current]: [] };
                savePlaylists(next);
                return next;
            }
            return p;
        });
    }, [current]);

    const filtered = useMemo(() => {
        const q = query.toLowerCase();
        return songs.filter(
            (s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) || s.album.toLowerCase().includes(q)
        );
    }, [songs, query]);

    const inCurrent = (songId) => (playlists[current] || []).some((s) => s.id === songId);

    const addToPlaylist = (song) => {
        setPlaylists((p) => {
            const list = p[current] || [];
            if (list.some((i) => i.id === song.id)) return p; // no duplicates
            const next = { ...p, [current]: [...list, song] };
            savePlaylists(next);
            return next;
        });
    };

    const removeFromPlaylist = (song) => {
        setPlaylists((p) => {
            const list = p[current] || [];
            const next = { ...p, [current]: list.filter((i) => i.id !== song.id) };
            savePlaylists(next);
            return next;
        });
    };

    const createPlaylist = (name) => {
        setPlaylists((p) => {
            const next = { ...p, [name]: p[name] || [] };
            savePlaylists(next);
            return next;
        });
        setCurrent(name);
    };

    const onSaveAll = () => savePlaylists(playlists);

    const currentList = playlists[current] || [];

    return (
        <div className="min-h-screen text-zinc-100 bg-gradient-to-b from-zinc-950 to-zinc-900">
            <NewPlaylistModal open={modal} onClose={() => setModal(false)} onCreate={createPlaylist} />
            <TopBar onNew={() => setModal(true)} />

            <div className="flex h-[calc(100vh-88px)]">
                <PlaylistSidebar playlists={playlists} current={current} onSelect={setCurrent} onSaveAll={onSaveAll} />

                <div className="flex-1 flex flex-col">
                    <SearchBar value={query} onChange={setQuery} />

                    <div className="px-6 py-2 text-xs text-zinc-400">{filtered.length} results • Playlist: <span className="text-zinc-200 font-medium">{current}</span></div>

                    <ColumnHeader />
                    <div className="flex-1 overflow-auto">
                        {filtered.map((s) => (
                            <SongRow key={s.id} song={s} onAdd={addToPlaylist} onRemove={removeFromPlaylist} inPlaylist={inCurrent(s.id)} />
                        ))}
                    </div>

                    <div className="border-t border-zinc-700 p-4 flex items-center justify-between bg-zinc-900/60">
                        <div className="text-sm text-zinc-300">{currentList.length} songs • {fmt(currentList.reduce((a,b)=>a+b.duration,0))}</div>
                        <div className="flex gap-2">
                            <button className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center gap-2"><Pause size={16}/> Pause</button>
                            <button onClick={onSaveAll} className="px-3 py-2 rounded-xl bg-green-500 text-black font-semibold flex items-center gap-2"><Save size={16}/> Save Playlist</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
