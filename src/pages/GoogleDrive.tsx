import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder, 
  File, 
  Upload, 
  Trash2, 
  Plus, 
  ArrowLeft, 
  Search, 
  Grid, 
  List, 
  ExternalLink, 
  Loader, 
  FolderPlus, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Video,
  Image as ImageIcon,
  HardDrive,
  Download,
  Info,
  ChevronRight,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  webViewLink?: string;
  iconLink?: string;
  thumbnailLink?: string;
}

interface FolderBreadcrumb {
  id: string;
  name: string;
}

export default function GoogleDrive() {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [breadcrumbs, setBreadcrumbs] = useState<FolderBreadcrumb[]>([{ id: 'root', name: 'My Drive' }]);
  
  // Controls & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState<'all' | 'folders' | 'documents' | 'sheets' | 'media'>('all');
  const [selectedFile, setSelectedFile] = useState<DriveFile | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Modals / Create controls
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Upload Management
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const dragCounter = useRef(0);

  // Toast System
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Authenticate Workspace Google Drive
  const handleConnectDrive = async () => {
    setConnecting(true);
    setErrorStatus(null);
    try {
      if (!isSupabaseConfigured) {
        setToken("simulated-drive-token");
        triggerToast("Workspace Drive access session (Simulated) authenticated!");
        return;
      }
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          scopes: 'https://www.googleapis.com/auth/drive',
          redirectTo: window.location.origin + '/admin'
        }
      });
      if (error) throw error;
    } catch (err: any) {
      console.error("Drive authorization failure:", err);
      setErrorStatus(err.message || "Failed to secure access credentials from account login.");
    } finally {
      setConnecting(false);
    }
  };

  // Fetch Files
  const fetchFiles = async () => {
    if (!token) return;
    setLoading(true);
    setErrorStatus(null);
    try {
      if (token === "simulated-drive-token") {
        let cached = localStorage.getItem('supabase_simulated_drive');
        if (!cached) {
          const defaults = [
            {
              id: 'folder-1',
              name: 'Website Designs',
              parentId: 'root',
              mimeType: 'application/vnd.google-apps.folder',
              createdTime: '2026-03-10T11:20:00Z'
            },
            {
              id: 'folder-2',
              name: 'Tech Bulletins',
              parentId: 'root',
              mimeType: 'application/vnd.google-apps.folder',
              createdTime: '2026-04-12T09:15:30Z'
            },
            {
              id: 'file-1',
              name: 'Client RFP Specs.pdf',
              parentId: 'root',
              mimeType: 'application/pdf',
              size: '1432000',
              createdTime: '2026-05-15T14:40:22Z',
              webViewLink: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000'
            },
            {
              id: 'file-2',
              name: 'KedreTech Dashboard Mockup.png',
              parentId: 'root',
              mimeType: 'image/png',
              size: '2540000',
              createdTime: '2026-05-20T10:05:00Z',
              webViewLink: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1000'
            }
          ];
          localStorage.setItem('supabase_simulated_drive', JSON.stringify(defaults));
          cached = JSON.stringify(defaults);
        }

        let parsedList: any[] = JSON.parse(cached);

        // Filter by parent folder ID
        parsedList = parsedList.filter(f => f.parentId === currentFolderId);

        // Filter mapping
        if (filterType === 'folders') {
          parsedList = parsedList.filter(f => f.mimeType === 'application/vnd.google-apps.folder');
        } else if (filterType === 'documents') {
          parsedList = parsedList.filter(f => f.mimeType.includes('document') || f.mimeType.includes('pdf') || f.mimeType.includes('text'));
        } else if (filterType === 'sheets') {
          parsedList = parsedList.filter(f => f.mimeType.includes('spreadsheet') || f.mimeType.includes('sheet') || f.mimeType.includes('csv'));
        } else if (filterType === 'media') {
          parsedList = parsedList.filter(f => f.mimeType.includes('image') || f.mimeType.includes('video') || f.mimeType.includes('audio'));
        }

        if (searchQuery.trim()) {
          parsedList = parsedList.filter(f => f.name.toLowerCase().includes(searchQuery.trim().toLowerCase()));
        }

        setFiles(parsedList);
        setLoading(false);
        return;
      }

      // Build search query constraints
      let queryParts = [`'${currentFolderId}' in parents`, 'trashed = false'];
      
      // Filter mapping
      if (filterType === 'folders') {
        queryParts.push("mimeType = 'application/vnd.google-apps.folder'");
      } else if (filterType === 'documents') {
        queryParts.push("(mimeType contains 'document' or mimeType contains 'pdf' or mimeType contains 'text')");
      } else if (filterType === 'sheets') {
        queryParts.push("(mimeType contains 'spreadsheet' or mimeType contains 'sheet' or mimeType contains 'csv')");
      } else if (filterType === 'media') {
        queryParts.push("(mimeType contains 'image' or mimeType contains 'video' or mimeType contains 'audio')");
      }

      if (searchQuery.trim()) {
        queryParts.push(`name contains '${searchQuery.trim()}'`);
      }

      const q = queryParts.join(' and ');
      const fields = 'files(id,name,mimeType,size,createdTime,webViewLink,iconLink,thumbnailLink)';
      const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=${encodeURIComponent(fields)}&orderBy=folder,name`;
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        if (res.status === 401) {
          setToken(null);
          throw new Error("Session expired. Please re-authenticate your Google Drive connection.");
        }
        throw new Error(`Drive API failure: Code ${res.status}`);
      }

      const data = await res.json();
      setFiles(data.files || []);
    } catch (err: any) {
      console.error("Error fetching drive files:", err);
      setErrorStatus(err.message || "Failed to retrieve file listings.");
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch files whenever parameters fluctuate
  useEffect(() => {
    if (token) {
      fetchFiles();
      setSelectedFile(null);
    }
  }, [token, currentFolderId, filterType]);

  // Handle Search Execution
  const handleSearchCommit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFiles();
  };

  // Create New Folder
  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || !token) return;
    setCreateLoading(true);
    try {
      if (token === "simulated-drive-token") {
        const cached = localStorage.getItem('supabase_simulated_drive') || '[]';
        const parsedList = JSON.parse(cached);
        const folder = {
          id: `folder-${Date.now()}`,
          name: newFolderName.trim(),
          parentId: currentFolderId,
          mimeType: 'application/vnd.google-apps.folder',
          createdTime: new Date().toISOString()
        };
        parsedList.push(folder);
        localStorage.setItem('supabase_simulated_drive', JSON.stringify(parsedList));
        triggerToast(`Folder "${newFolderName}" constructed inside drive!`);
        setNewFolderName('');
        setIsCreatingFolder(false);
        fetchFiles();
        return;
      }

      const folderMetadata = {
        name: newFolderName.trim(),
        mimeType: 'application/vnd.google-apps.folder',
        parents: currentFolderId !== 'root' ? [currentFolderId] : undefined
      };

      const res = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(folderMetadata)
      });

      if (!res.ok) throw new Error("Could not construct cloud folder.");

      triggerToast(`Folder "${newFolderName}" constructed inside drive!`);
      setNewFolderName('');
      setIsCreatingFolder(false);
      fetchFiles();
    } catch (err: any) {
      console.error("Construct folder failure:", err);
      triggerToast(err.message || "Could not successfully initialize cloud folder.");
    } finally {
      setCreateLoading(false);
    }
  };

  // Permanent Delete File with Confirmation (Workspace constraint)
  const handleDeleteFile = async (fileId: string, fileName: string) => {
    const isConfirmed = window.confirm(
      `⚠️ CRITICAL USER ACTION: Are you sure you want to permanently delete "${fileName}" from your Google Drive? This action is immediate and cannot be undone.`
    );
    if (!isConfirmed) return;

    setLoading(true);
    try {
      if (token === "simulated-drive-token") {
        const cached = localStorage.getItem('supabase_simulated_drive') || '[]';
        let parsedList = JSON.parse(cached);
        parsedList = parsedList.filter((f: any) => f.id !== fileId);
        localStorage.setItem('supabase_simulated_drive', JSON.stringify(parsedList));
        triggerToast(`Successfully removed file resource: ${fileName}`);
        setSelectedFile(null);
        fetchFiles();
        return;
      }

      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error(`Could not remove file. Server status code: ${res.status}`);

      triggerToast(`Successfully removed file resource: ${fileName}`);
      setSelectedFile(null);
      fetchFiles();
    } catch (err: any) {
      console.error("Delete file failed:", err);
      triggerToast(err.message || "Failed to complete deletion process.");
    } finally {
      setLoading(false);
    }
  };

  // Upload File handler
  const processFileUpload = async (fileToUpload: File) => {
    if (!token) return;
    setUploadProgress(`Encoding and uploading "${fileToUpload.name}"...`);
    try {
      if (token === "simulated-drive-token") {
        const cached = localStorage.getItem('supabase_simulated_drive') || '[]';
        const parsedList = JSON.parse(cached);
        const newFile = {
          id: `file-${Date.now()}`,
          name: fileToUpload.name,
          parentId: currentFolderId,
          mimeType: fileToUpload.type || 'application/octet-stream',
          size: fileToUpload.size.toString(),
          createdTime: new Date().toISOString(),
          webViewLink: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=1000'
        };
        parsedList.push(newFile);
        localStorage.setItem('supabase_simulated_drive', JSON.stringify(parsedList));
        triggerToast(`Uploaded "${fileToUpload.name}" successfully!`);
        fetchFiles();
        return;
      }

      const metadata = {
        name: fileToUpload.name,
        mimeType: fileToUpload.type,
        parents: currentFolderId !== 'root' ? [currentFolderId] : undefined
      };

      const boundary = 'kedre_tech_drive_boundary';
      const delimiter = `\r\n--${boundary}\r\n`;
      const close_delimiter = `\r\n--${boundary}--`;

      const fileContent = await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = (e) => reject(e);
        reader.readAsArrayBuffer(fileToUpload);
      });

      const encoder = new TextEncoder();
      const headerPart = encoder.encode(
        `${delimiter}Content-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n${delimiter}Content-Type: ${fileToUpload.type || 'application/octet-stream'}\r\n\r\n`
      );
      const footerPart = encoder.encode(close_delimiter);
      
      const payload = new Blob([headerPart, new Uint8Array(fileContent), footerPart], {
        type: `multipart/related; boundary=${boundary}`
      });

      const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: payload
      });

      if (!res.ok) throw new Error(`Upload server responded with code ${res.status}`);

      triggerToast(`Uploaded "${fileToUpload.name}" successfully!`);
      fetchFiles();
    } catch (err: any) {
      console.error("File upload error:", err);
      triggerToast(err.message || "Failed to store custom asset inside drive.");
    } finally {
      setUploadProgress(null);
    }
  };

  // Drop File handler
  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    dragCounter.current = 0;
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      processFileUpload(droppedFile);
    }
  };

  // File Selector Input Change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFileUpload(e.target.files[0]);
    }
  };

  // Drag listeners to maintain drag-drop state elegantly
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragging(false);
    }
  };

  // Breadcrumbs Navigation Action
  const navigateToBreadcrumb = (index: number) => {
    const target = breadcrumbs[index];
    setCurrentFolderId(target.id);
    setBreadcrumbs(breadcrumbs.slice(0, index + 1));
  };

  // Handle Double Click or Enter Folder Click
  const handleItemInteraction = (file: DriveFile) => {
    if (file.mimeType === 'application/vnd.google-apps.folder') {
      // Enter folder directory
      const newPath = [...breadcrumbs, { id: file.id, name: file.name }];
      setBreadcrumbs(newPath);
      setCurrentFolderId(file.id);
    } else {
      // Highlight / Open Detail Modal
      setSelectedFile(file);
    }
  };

  // Utility to format sizes
  const formatFileSize = (bytesStr?: string) => {
    if (!bytesStr) return '—';
    const bytes = parseInt(bytesStr, 10);
    if (isNaN(bytes)) return '—';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Helper file icon renderer based on mimeType
  const renderItemIcon = (mimeType: string, isFolder: boolean) => {
    if (isFolder) return <Folder className="text-amber-500 fill-amber-500/20" size={20} />;
    
    if (mimeType.includes('pdf')) {
      return <FileText className="text-red-500 fill-red-500/10" size={20} />;
    }
    if (mimeType.includes('document') || mimeType.includes('word') || mimeType.includes('text')) {
      return <FileText className="text-blue-500 fill-blue-500/10" size={20} />;
    }
    if (mimeType.includes('spreadsheet') || mimeType.includes('sheet') || mimeType.includes('csv')) {
      return <File className="text-emerald-500 fill-emerald-500/10" size={20} />;
    }
    if (mimeType.includes('image')) {
      return <ImageIcon className="text-purple-500 fill-purple-500/10" size={20} />;
    }
    if (mimeType.includes('video')) {
      return <Video className="text-rose-500 fill-rose-500/10" size={20} />;
    }
    return <File className="text-zinc-400" size={20} />;
  };

  return (
    <div 
      className="p-1 md:p-3 relative min-h-[500px]"
      onDragEnter={handleDragEnter}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={handleDragLeave}
      onDrop={handleFileDrop}
    >
      {/* Toast Alert Banner overlay */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-24 right-6 z-[100] bg-zinc-900 border border-zinc-800 text-white rounded-2xl px-4 py-3 shadow-xl backdrop-blur-md flex items-center gap-3 max-w-sm text-left border-l-4 border-l-[#16c47f]"
          >
            <CheckCircle className="text-[#16c47f] shrink-0" size={18} />
            <span className="text-xs font-medium font-sans">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drag & Drop Visual overlay */}
      <AnimatePresence>
        {isDragging && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#16c47f]/10 dark:bg-[#16c47f]/5 border-2 border-dashed border-[#16c47f] rounded-3xl z-40 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center select-none"
          >
            <div className="h-16 w-16 bg-[#16c47f]/20 text-[#16c47f] rounded-2xl flex items-center justify-center mb-4 border border-[#16c47f]/40 animate-bounce">
              <Upload size={32} />
            </div>
            <h3 className="font-sans font-black text-xl text-zinc-900 dark:text-white tracking-tight">Drop files to upload</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-xs">Drop your custom briefs, designs, or documentation right here to store them immediately in drive.</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AUTHENTICATION PROMPT */}
      {!token ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
          <div className="h-20 w-20 bg-zinc-100 dark:bg-zinc-900 text-[#16c47f] rounded-3xl flex items-center justify-center mb-6 border border-zinc-200 dark:border-zinc-850 shadow-md">
            <HardDrive size={38} className="animate-pulse" />
          </div>
          <h3 className="font-display font-bold text-2xl text-zinc-900 dark:text-white tracking-tight">
            Connect Google Drive Workspace
          </h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto mt-2 leading-relaxed">
            Link your Google Drive account, with permission, to easily view, upload, and safely manage briefs, screenshots, and custom assets directly from your Kedre Tech dashboard.
          </p>

          <button
            onClick={handleConnectDrive}
            disabled={connecting}
            className="gsi-material-button mt-8 shadow-xl cursor-pointer hover:scale-102 transition-all"
            id="drive-connect-btn"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper">
              <div className="gsi-material-button-icon">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents font-medium">Continue with Google Account</span>
            </div>
          </button>

          {connecting && (
            <span className="text-[11px] text-zinc-500 mt-4 flex items-center gap-1.5 font-mono">
              <Loader size={12} className="animate-spin text-[#16c47f]" /> Establishing credentials token gateway...
            </span>
          )}

          {errorStatus && (
            <div className="mt-6 flex items-start gap-2.5 max-w-sm rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-left text-xs text-rose-600 dark:bg-rose-950/15 dark:border-rose-900/50 dark:text-rose-400">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Authorization Alert</p>
                <p className="mt-0.5 leading-relaxed text-[11px]">{errorStatus}</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* DRIVE APPLICATION LAYOUT */
        <div id="workspace-drive-viewport" className="flex flex-col gap-6 text-left">
          
          {/* Header Action Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-150 dark:border-zinc-850 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <HardDrive className="text-[#16c47f]" size={20} />
                <h3 className="font-sans font-black text-xl text-zinc-900 dark:text-white">Kedre Workspace Files</h3>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">Secure, authenticated cloud assets synchronized inside your client pipeline.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Manual Upload Trigger */}
              <label className="px-4 py-2.5 bg-[#16c47f] hover:bg-[#14b071] text-white font-extrabold text-xs rounded-xl shadow-sm hover:shadow-md cursor-pointer transition-all flex items-center gap-1.5 select-none">
                <Upload size={14} />
                Upload New File
                <input
                  type="file"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </label>

              {/* Create Folder Trigger */}
              <button
                onClick={() => setIsCreatingFolder(true)}
                className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-850 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-800 font-bold text-xs rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
              >
                <FolderPlus size={14} className="text-amber-500" />
                New Folder
              </button>

              {/* Refresh control */}
              <button
                onClick={fetchFiles}
                title="Refresh listings"
                className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-white cursor-pointer hover:bg-zinc-100/50"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Breadcrumbs line */}
          <div className="flex items-center flex-wrap gap-1 border border-zinc-150/60 dark:border-zinc-900/60 bg-zinc-50/50 dark:bg-zinc-950/20 rounded-xl px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.id}>
                {idx > 0 && <ChevronRight size={13} className="text-zinc-400 mx-0.5" />}
                <button
                  onClick={() => navigateToBreadcrumb(idx)}
                  className={`hover:text-[#16c47f] hover:underline cursor-pointer ${
                    idx === breadcrumbs.length - 1 ? 'text-zinc-950 dark:text-white font-bold' : 'text-zinc-500'
                  }`}
                >
                  {crumb.name}
                </button>
              </React.Fragment>
            ))}
          </div>

          {/* Controls & Search filters row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Search input form */}
            <form onSubmit={handleSearchCommit} className="relative w-full max-w-sm flex items-center">
              <Search className="absolute left-3.5 text-zinc-400 select-none pointer-events-none" size={15} />
              <input
                type="text"
                placeholder="Search resources inside parent folder..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-zinc-950 pl-10 pr-10 py-2.5 border border-zinc-200 dark:border-zinc-850 rounded-xl text-xs outline-none focus:border-[#16c47f] focus:ring-1 focus:ring-[#16c47f]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTimeout(fetchFiles, 0);
                  }}
                  className="absolute right-3 text-zinc-400 hover:text-zinc-650 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Filter buttons & views switcher */}
            <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
              <div className="flex items-center bg-zinc-100 dark:bg-zinc-950 px-1 py-1 rounded-xl border border-zinc-200/60 dark:border-zinc-900">
                {(['all', 'folders', 'documents', 'sheets', 'media'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      filterType === t 
                        ? 'bg-white dark:bg-zinc-900 shadow-sm text-[#16c47f] border border-zinc-200/40 dark:border-zinc-800' 
                        : 'text-zinc-500 hover:text-zinc-800'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              {/* Grid / List switches */}
              <div className="flex items-center bg-zinc-100 dark:bg-zinc-950 rounded-xl px-1 py-1 border border-zinc-200/60 dark:border-zinc-900 select-none">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'grid' ? 'bg-white dark:bg-zinc-900 text-[#16c47f] shadow-sm' : 'text-zinc-500'
                  }`}
                  title="Grid view"
                >
                  <Grid size={14} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'list' ? 'bg-white dark:bg-zinc-900 text-[#16c47f] shadow-sm' : 'text-zinc-500'
                  }`}
                  title="List view"
                >
                  <List size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Folder constructors box */}
          <AnimatePresence>
            {isCreatingFolder && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border border-amber-200/50 bg-amber-500/5 dark:bg-amber-950/10 dark:border-amber-950/30 p-4 rounded-2xl flex flex-col gap-3"
              >
                <h4 className="font-sans font-black text-xs text-zinc-900 dark:text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <FolderPlus size={14} className="text-amber-500" /> Specify Folder Title
                </h4>
                <form onSubmit={handleCreateFolderSubmit} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Enter folder title (e.g. Wireframes, System Specs)..."
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    className="flex-grow bg-white dark:bg-zinc-950 border border-zinc-250 dark:border-zinc-850 px-4 py-2 rounded-xl text-xs outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                  />
                  <button
                    type="submit"
                    disabled={createLoading}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs rounded-xl cursor-pointer shadow-sm transition-all flex items-center gap-1.5"
                  >
                    {createLoading ? <Loader size={12} className="animate-spin" /> : <Plus size={12} />}
                    Create Folder
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewFolderName('');
                      setIsCreatingFolder(false);
                    }}
                    className="px-3 py-2 bg-zinc-100 dark:bg-zinc-900 text-zinc-650 hover:bg-zinc-200 rounded-xl text-xs font-bold"
                  >
                    Cancel
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active upload progression banner */}
          <AnimatePresence>
            {uploadProgress && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-2xl flex items-center justify-between z-30"
              >
                <div className="flex items-center gap-3">
                  <Loader className="animate-spin text-emerald-500" size={16} />
                  <span className="text-xs font-sans font-bold leading-none">{uploadProgress}</span>
                </div>
                <span className="text-[10px] font-mono font-black uppercase bg-emerald-500 text-white px-2 py-1 rounded-md">
                  Encrypting Payload
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CORE CONTENT EXPLORER VIEWS */}
          {loading ? (
            <div className="py-24 text-center text-zinc-500 dark:text-zinc-400 flex flex-col items-center justify-center gap-3">
              <Loader size={26} className="animate-spin text-[#16c47f]" />
              <p className="text-xs font-mono font-bold uppercase tracking-wider">Syncing with Google Drive backend...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="border border-dashed border-zinc-200 dark:border-zinc-850 rounded-3xl p-16 text-center text-zinc-550 w-full bg-white dark:bg-zinc-950/20">
              <HardDrive size={40} className="mx-auto text-zinc-300 dark:text-zinc-700 mb-4" />
              <p className="text-sm font-semibold text-zinc-850 dark:text-white">This Folder is Empty</p>
              <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">Upload a file or drag elements anywhere into this panel to synchronize them inside Drive.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
              
              {/* Files panel structure */}
              <div className={`${selectedFile ? 'lg:col-span-3' : 'lg:col-span-4'}`}>
                {viewMode === 'grid' ? (
                  /* GRID VIEW */
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {files.map((file) => {
                      const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                      return (
                        <div
                          key={file.id}
                          onClick={() => handleItemInteraction(file)}
                          className={`p-4 bg-white dark:bg-zinc-950/40 border rounded-2xl cursor-pointer transition-all hover:shadow-md hover:border-zinc-350 dark:hover:border-zinc-800 text-left relative flex flex-col gap-3 group ${
                            selectedFile?.id === file.id ? 'border-[#16c47f] ring-1 ring-[#16c47f]/40' : 'border-zinc-150 dark:border-zinc-900/60'
                          }`}
                        >
                          {/* Visual thumbnail or Icon */}
                          <div className="h-28 aspect-video w-full rounded-xl overflow-hidden bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-900 flex items-center justify-center relative">
                            {file.thumbnailLink && !isFolder ? (
                              <img src={file.thumbnailLink} alt={file.name} className="h-full w-full object-cover group-hover:scale-102 transition-transform" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="p-4 bg-zinc-100/50 dark:bg-zinc-950 rounded-2xl flex items-center justify-center">
                                {renderItemIcon(file.mimeType, isFolder)}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col min-w-0 pr-1">
                            <h4 className="font-sans font-extrabold text-xs text-zinc-900 dark:text-white truncate" title={file.name}>
                              {file.name}
                            </h4>
                            <span className="text-[10px] font-mono text-zinc-450 dark:text-zinc-500 mt-1 block uppercase">
                              {isFolder ? 'Folder' : formatFileSize(file.size)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* LIST VIEW */
                  <div className="bg-white dark:bg-zinc-950/20 border border-zinc-150 dark:border-zinc-900 rounded-3xl overflow-hidden shadow-sm">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="bg-zinc-50/70 dark:bg-zinc-900/30 text-[10px] font-mono uppercase text-zinc-400 font-bold border-b border-zinc-150 dark:border-zinc-900 tracking-wider">
                          <th className="p-4">Name</th>
                          <th className="p-4 hidden sm:table-cell">Kind</th>
                          <th className="p-4">Size</th>
                          <th className="p-4 hidden md:table-cell">Constructed</th>
                          <th className="p-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-150 dark:divide-zinc-900">
                        {files.map((file) => {
                          const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                          return (
                            <tr
                              key={file.id}
                              onClick={() => handleItemInteraction(file)}
                              className={`hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 cursor-pointer transition-colors ${
                                selectedFile?.id === file.id ? 'bg-[#16c47f]/5 dark:bg-[#16c47f]/10' : ''
                              }`}
                            >
                              <td className="p-4 font-bold text-zinc-900 dark:text-white flex items-center gap-3">
                                <div className="shrink-0">{renderItemIcon(file.mimeType, isFolder)}</div>
                                <span className="truncate max-w-xs">{file.name}</span>
                              </td>
                              <td className="p-4 text-zinc-500 hidden sm:table-cell truncate max-w-[150px]">
                                {isFolder ? 'Cloud Folder' : file.mimeType.split('/').pop()?.toUpperCase() || 'File'}
                              </td>
                              <td className="p-4 font-mono text-zinc-500">
                                {isFolder ? '—' : formatFileSize(file.size)}
                              </td>
                              <td className="p-4 text-zinc-400 hidden md:table-cell font-mono">
                                {file.createdTime ? new Date(file.createdTime).toLocaleDateString() : '—'}
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                                  {file.webViewLink && (
                                    <a
                                      href={file.webViewLink}
                                      target="_blank"
                                      rel="noreferrer"
                                      title="Open in Drive Viewer"
                                      className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
                                    >
                                      <ExternalLink size={14} />
                                    </a>
                                  )}
                                  <button
                                    onClick={() => handleDeleteFile(file.id, file.name)}
                                    title="Delete file permanently"
                                    className="p-1 text-zinc-400 hover:text-rose-500 cursor-pointer"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* DETAILS SIDE-PANEL BAR */}
              <AnimatePresence>
                {selectedFile && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200/80 dark:border-zinc-900 rounded-3xl p-5 flex flex-col gap-5 text-left sticky top-24"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-850 pb-3">
                      <span className="text-[10px] font-mono font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                        <Info size={11} /> File Properties
                      </span>
                      <button
                        onClick={() => setSelectedFile(null)}
                        className="text-zinc-400 hover:text-zinc-600 dark:hover:text-white cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </div>

                    <div className="flex flex-col gap-4">
                      {/* File Icon visualization preview */}
                      <div className="aspect-video w-full rounded-2xl bg-zinc-100 dark:bg-zinc-950 flex items-center justify-center border border-zinc-200 dark:border-zinc-900 overflow-hidden relative">
                        {selectedFile.thumbnailLink ? (
                          <img src={selectedFile.thumbnailLink} alt={selectedFile.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="p-4 bg-white dark:bg-zinc-900 rounded-2xl flex items-center justify-center border border-zinc-100 dark:border-zinc-800">
                            {renderItemIcon(selectedFile.mimeType, selectedFile.mimeType === 'application/vnd.google-apps.folder')}
                          </div>
                        )}
                      </div>

                      <div className="mt-1">
                        <h4 className="font-sans font-black text-sm text-zinc-900 dark:text-white break-all leading-tight">
                          {selectedFile.name}
                        </h4>
                        <span className="text-[10px] font-mono select-all bg-zinc-100 dark:bg-zinc-950 text-zinc-400 dark:text-zinc-500 px-2 py-1 rounded-md mt-2 block w-max max-w-full truncate">
                          ID: {selectedFile.id}
                        </span>
                      </div>

                      {/* Detail property blocks */}
                      <div className="flex flex-col gap-2 bg-white dark:bg-zinc-950/20 border border-zinc-150 dark:border-zinc-900/60 p-3.5 rounded-2xl text-xs">
                        <div className="flex justify-between">
                          <span className="text-zinc-400">Content Type:</span>
                          <span className="font-medium text-zinc-850 dark:text-zinc-300 truncate max-w-[120px]">{selectedFile.mimeType.split('/').pop()?.toUpperCase() || 'Unknown'}</span>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-zinc-400">Resource Size:</span>
                          <span className="font-mono text-zinc-850 dark:text-zinc-300">{selectedFile.mimeType === 'application/vnd.google-apps.folder' ? '—' : formatFileSize(selectedFile.size)}</span>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-zinc-400">Created At:</span>
                          <span className="font-mono text-zinc-850 dark:text-zinc-300">{selectedFile.createdTime ? new Date(selectedFile.createdTime).toLocaleDateString() : '—'}</span>
                        </div>
                      </div>

                      {/* Action buttons list */}
                      <div className="flex flex-col gap-2 mt-2">
                        {selectedFile.webViewLink && (
                          <a
                            href={selectedFile.webViewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-3 bg-[#16c47f] hover:bg-[#14b071] text-white font-extrabold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                          >
                            <ExternalLink size={13} />
                            View in Google Drive
                          </a>
                        )}

                        <button
                          onClick={() => handleDeleteFile(selectedFile.id, selectedFile.name)}
                          className="w-full py-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-900/20 text-rose-500 border border-rose-200 dark:border-rose-900/50 font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 size={13} />
                          Delete Resource
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
