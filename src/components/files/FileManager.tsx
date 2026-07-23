import React, { useState } from 'react';
import { FileItem, FileCategory } from '../../types';
import { formatBytes } from '../../lib/crypto';
import { Search, Grid, List, Image, Video, Music, FileText, Package, Archive, Folder, Trash2, Send, Eye, Download, Plus } from 'lucide-react';
import { soundEffects } from '../../lib/sound';

interface FileManagerProps {
  files: FileItem[];
  onSelectSendFiles: (files: FileItem[]) => void;
  onPreviewFile: (file: FileItem) => void;
  onDeleteFiles: (fileIds: string[]) => void;
  onAddFiles: (files: FileList) => void;
}

export const FileManager: React.FC<FileManagerProps> = ({
  files,
  onSelectSendFiles,
  onPreviewFile,
  onDeleteFiles,
  onAddFiles,
}) => {
  const [activeCategory, setActiveCategory] = useState<FileCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  const categories: { id: FileCategory; label: string; icon: any }[] = [
    { id: 'all', label: 'All Files', icon: Folder },
    { id: 'image', label: 'Images', icon: Image },
    { id: 'video', label: 'Videos', icon: Video },
    { id: 'audio', label: 'Music', icon: Music },
    { id: 'document', label: 'Documents', icon: FileText },
    { id: 'apk', label: 'APKs', icon: Package },
    { id: 'archive', label: 'Archives', icon: Archive },
  ];

  const filteredFiles = files.filter((f) => {
    const matchesCategory = activeCategory === 'all' || f.category === activeCategory;
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleSelectFile = (id: string) => {
    setSelectedFileIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
    soundEffects.playTap();
  };

  const handleSendSelected = () => {
    const selectedObj = files.filter((f) => selectedFileIds.includes(f.id));
    onSelectSendFiles(selectedObj);
    setSelectedFileIds([]);
  };

  const handleDeleteSelected = () => {
    onDeleteFiles(selectedFileIds);
    setSelectedFileIds([]);
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Category Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white">
            File Library ({filteredFiles.length})
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Local device files ready for offline sharing
          </p>
        </div>

        {/* Add File Input */}
        <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm cursor-pointer transition-all active:scale-95">
          <Plus className="w-4 h-4" />
          <span>Add Local File</span>
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && onAddFiles(e.target.files)}
          />
        </label>
      </div>

      {/* Category Pills & Search Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => {
                  soundEffects.playTap();
                  setActiveCategory(cat.id);
                }}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search & View Mode Switcher */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by file name or type..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex p-1 rounded-2xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-xl transition-all ${
                viewMode === 'grid' ? 'bg-white dark:bg-neutral-900 shadow-sm text-blue-600' : 'text-neutral-400'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-xl transition-all ${
                viewMode === 'list' ? 'bg-white dark:bg-neutral-900 shadow-sm text-blue-600' : 'text-neutral-400'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Batch Action Bar */}
      {selectedFileIds.length > 0 && (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 animate-fade-in text-xs font-semibold text-blue-900 dark:text-blue-100">
          <span>{selectedFileIds.length} files selected</span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDeleteSelected}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
            <button
              onClick={handleSendSelected}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 text-white font-bold shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              Send Batch
            </button>
          </div>
        </div>
      )}

      {/* Files Display Grid / List */}
      {filteredFiles.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-neutral-900 amoled:bg-neutral-950 rounded-3xl border border-neutral-200 dark:border-neutral-800 p-8 space-y-3">
          <Folder className="w-12 h-12 mx-auto text-neutral-400 opacity-60" />
          <h4 className="text-base font-bold text-neutral-800 dark:text-neutral-200">
            No Files Found
          </h4>
          <p className="text-xs text-neutral-500">
            Add local files or change category search filter.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {filteredFiles.map((file) => {
            const isSelected = selectedFileIds.includes(file.id);

            return (
              <div
                key={file.id}
                onClick={() => toggleSelectFile(file.id)}
                className={`group relative p-3 rounded-2xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border transition-all cursor-pointer flex flex-col justify-between h-40 ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/20'
                    : 'border-neutral-200/80 dark:border-neutral-800 hover:border-blue-400'
                }`}
              >
                {/* Thumbnail / Icon */}
                <div className="w-full h-20 rounded-xl bg-neutral-100 dark:bg-neutral-800 overflow-hidden flex items-center justify-center relative">
                  {file.dataUrl ? (
                    <img src={file.dataUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <FileText className="w-8 h-8 text-blue-500" />
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEffects.playTap();
                      onPreviewFile(file);
                    }}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                  >
                    <Eye className="w-5 h-5" />
                  </button>
                </div>

                {/* Info */}
                <div className="mt-2 min-w-0">
                  <p className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                    {file.name}
                  </p>
                  <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {formatBytes(file.size)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredFiles.map((file) => {
            const isSelected = selectedFileIds.includes(file.id);

            return (
              <div
                key={file.id}
                onClick={() => toggleSelectFile(file.id)}
                className={`p-3 rounded-2xl bg-white dark:bg-neutral-900 amoled:bg-neutral-950 border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/20'
                    : 'border-neutral-200/80 dark:border-neutral-800 hover:border-blue-400'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-blue-500" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                      {file.name}
                    </p>
                    <p className="text-[10px] text-neutral-500 font-mono">
                      {formatBytes(file.size)} • {file.category.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      soundEffects.playTap();
                      onPreviewFile(file);
                    }}
                    className="p-2 rounded-xl text-neutral-500 hover:text-blue-600 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
