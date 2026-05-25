import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Link as LinkIcon, Check, Trash2, ShieldAlert } from 'lucide-react';

interface PresetImage {
  url: string;
  name: string;
  category: string;
}

const PRESET_IMAGES: PresetImage[] = [
  // Web & SaaS Group
  {
    url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
    name: "Corporate Web Portal",
    category: "Web & SaaS"
  },
  {
    url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
    name: "Modern Portfolio UI",
    category: "Web & SaaS"
  },
  {
    url: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?auto=format&fit=crop&w=800&q=80",
    name: "Creative Landing Page",
    category: "Web & SaaS"
  },
  // Code & Dev Group
  {
    url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
    name: "TypeScript Clean Syntax",
    category: "Code & Dev"
  },
  {
    url: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
    name: "Sleek Dev Workspace",
    category: "Code & Dev"
  },
  {
    url: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=80",
    name: "Server Grid Terminal",
    category: "Code & Dev"
  },
  // Dashboards Group
  {
    url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    name: "Business Intelligence",
    category: "Dashboards"
  },
  {
    url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
    name: "Cloud Network Fiber",
    category: "Dashboards"
  },
  {
    url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=800&q=80",
    name: "Tech Strategy Board",
    category: "Dashboards"
  },
  // Abstracts Group
  {
    url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
    name: "Neural Quantum Nodes",
    category: "Abstracts"
  },
  {
    url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    name: "Aesthetic Mesh Slate",
    category: "Abstracts"
  },
  {
    url: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80",
    name: "Cyber Security Streams",
    category: "Abstracts"
  }
];

interface ImageGallerySelectorProps {
  value: string;
  onChange: (url: string) => void;
  label: string;
  required?: boolean;
}

export default function ImageGallerySelector({ value, onChange, label, required = false }: ImageGallerySelectorProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'preset' | 'url'>('preset');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = ['All', 'Web & SaaS', 'Code & Dev', 'Dashboards', 'Abstracts'];

  const filteredPresets = filterCategory === 'All'
    ? PRESET_IMAGES
    : PRESET_IMAGES.filter(img => img.category === filterCategory);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    setUploadError('');
    if (!file.type.startsWith('image/')) {
      setUploadError('Only valid image files are supported (.png, .jpg, .jpeg, .webp, .svg)');
      return;
    }
    
    // File size safety check, restrict to roughly 4MB to prevent localstorage quota bloat
    if (file.size > 4.5 * 1024 * 1024) {
      setUploadError('Image exceeds size threshold (approx 4MB). Please select a compressed image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result && typeof event.target.result === 'string') {
        onChange(event.target.result);
      } else {
        setUploadError('Failed to parse image file to preview representation.');
      }
    };
    reader.onerror = () => {
      setUploadError('Error occurred reading the selected file assets.');
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const isBase64 = value?.startsWith('data:image/');

  return (
    <div className="flex flex-col gap-2.5 bg-slate-50/50 dark:bg-zinc-900/10 p-4 rounded-2xl border border-zinc-200/55 dark:border-zinc-850">
      <div className="flex items-center justify-between">
        <label className="text-[10px] font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[9px] font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer transition-all"
          >
            <Trash2 size={10} /> Clear Asset
          </button>
        )}
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-zinc-150 dark:border-zinc-800/60 pb-1 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('preset')}
          className={`flex items-center gap-1.5 pb-2 text-xs font-bold transition-all relative ${
            activeTab === 'preset'
              ? 'text-[#16c47f] font-extrabold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#16c47f]'
              : 'text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300'
          }`}
        >
          <ImageIcon size={13} /> Preset Gallery
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('upload')}
          className={`flex items-center gap-1.5 pb-2 text-xs font-bold transition-all relative ${
            activeTab === 'upload'
              ? 'text-[#16c47f] font-extrabold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#16c47f]'
              : 'text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300'
          }`}
        >
          <Upload size={13} /> Upload File
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('url')}
          className={`flex items-center gap-1.5 pb-2 text-xs font-bold transition-all relative ${
            activeTab === 'url'
              ? 'text-[#16c47f] font-extrabold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#16c47f]'
              : 'text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300'
          }`}
        >
          <LinkIcon size={13} /> Remote URL Link
        </button>
      </div>

      {/* Tab panel contents */}
      <div className="mt-2 min-h-[140px] flex flex-col justify-center">
        
        {/* Gallery presets */}
        {activeTab === 'preset' && (
          <div className="flex flex-col gap-3">
            {/* Gallery categories filter */}
            <div className="flex flex-wrap gap-1.5 pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer select-none ${
                    filterCategory === cat
                      ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-900'
                      : 'bg-zinc-100 dark:bg-zinc-805/60 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Presets Grid list */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 max-h-[180px] overflow-y-auto pr-1">
              {filteredPresets.map((img, idx) => {
                const isSelected = value === img.url;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onChange(img.url)}
                    className={`relative rounded-xl overflow-hidden aspect-video group cursor-pointer border-2 transition-all ${
                      isSelected ? 'border-[#16c47f] scale-[0.98]' : 'border-transparent hover:border-zinc-350 dark:hover:border-zinc-700'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={img.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-1.5">
                      <span className="text-[8px] font-bold text-white truncate w-full">{img.name}</span>
                    </div>
                    {isSelected && (
                      <div className="absolute top-1 right-1 bg-[#16c47f] text-white rounded-full p-0.5 shadow-sm">
                        <Check size={8} strokeWidth={4} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* File Drag and drop/select uploader */}
        {activeTab === 'upload' && (
          <div className="flex flex-col gap-2">
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                dragActive
                  ? 'border-[#16c47f] bg-[#16c47f]/5'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20 hover:border-zinc-400 dark:hover:border-zinc-700'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="h-9 w-9 bg-[#16c47f]/10 text-[#16c47f] rounded-lg flex items-center justify-center">
                <Upload size={18} />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-700 dark:text-zinc-200">
                  Drag and drop image here or <span className="text-[#16c47f]">browse gallery file</span>
                </p>
                <p className="text-[9px] text-zinc-400 mt-1">PNG, JPG, WEBP, or SVG up to 4MB. Converted securely to offline DB state.</p>
              </div>
            </div>

            {uploadError && (
              <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-450 rounded-xl text-[10px] font-bold flex items-center gap-1.5 mt-1">
                <ShieldAlert size={12} className="shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>
        )}

        {/* Direct url fallbacks */}
        {activeTab === 'url' && (
          <div className="flex flex-col gap-2">
            <p className="text-[10px] text-zinc-400 leading-snug">
              Input or paste any external web image link below. Make sure it allows cross-origin loading for proper grid previews.
            </p>
            <input
              type="url"
              value={isBase64 ? '' : value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="e.g. https://images.unsplash.com/photo-..."
              className="bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-3.5 py-2.5 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs outline-none focus:border-[#16c47f] font-mono text-[11px]"
            />
            {isBase64 && (
              <span className="text-[9px] font-bold text-teal-500 bg-teal-500/5 px-2 py-1 rounded w-max mt-1">
                ✓ Currently utilizing high-quality uploaded local asset
              </span>
            )}
          </div>
        )}

      </div>

      {/* Visual Live Selection Preview Box */}
      {value && (
        <div className="flex items-center gap-4 bg-white dark:bg-zinc-950 p-3 rounded-xl border border-zinc-150 dark:border-zinc-800/80 mt-2.5 animate-fadeIn">
          <div className="h-14 w-24 rounded-lg overflow-hidden border border-zinc-100 dark:border-zinc-900 bg-zinc-55 shrink-0">
            <img
              src={value}
              alt="Chosen thumbnail preview"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
              onError={(e) => {
                // simple fallback if image url is completely broken
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[8.5px] uppercase font-extrabold tracking-widest text-[#16c47f] block">
              Live Preview Loaded
            </span>
            <p className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 truncate mt-0.5 select-all">
              {value}
            </p>
            <span className="text-[9px] text-zinc-400 block mt-1 font-normal">
              Type: {isBase64 ? "Base64 Local Storage Data" : "Public Web Resource Asset"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
