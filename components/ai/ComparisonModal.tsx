'use client';

import { useState, useMemo } from 'react';
import Button from '@/components/ui/Button';

interface ComparisonModalProps {
  isOpen: boolean;
  originalContent: string;
  enhancedContent: string;
  onAccept: () => void;
  onReject: () => void;
}

// Simple diff utility - finds added/removed lines
function computeDiff(original: string, enhanced: string): {
  original: string[];
  enhanced: string[];
} {
  const originalLines = original.split('\n').filter(line => line.trim());
  const enhancedLines = enhanced.split('\n').filter(line => line.trim());
  
  // Find lines that are in enhanced but not in original (additions)
  const addedLines = enhancedLines.filter(line => !originalLines.includes(line));
  
  // Find lines that are in original but not in enhanced (removals)
  const removedLines = originalLines.filter(line => !enhancedLines.includes(line));
  
  return {
    original: removedLines,
    enhanced: addedLines,
  };
}

// Compute word-level diff for highlighting
function computeWordDiff(original: string, enhanced: string): { additions: Set<string>; removals: Set<string> } {
  // Extract words from both versions
  const originalWords = new Set(
    original.toLowerCase()
      .replace(/<[^>]*>/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 3)
  );
  
  const enhancedWords = new Set(
    enhanced.toLowerCase()
      .replace(/<[^>]*>/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 3)
  );
  
  const additions = new Set<string>();
  const removals = new Set<string>();
  
  // Find words that are only in enhanced (additions)
  enhancedWords.forEach(word => {
    if (!originalWords.has(word)) {
      additions.add(word);
    }
  });
  
  // Find words that are only in original (removals)
  originalWords.forEach(word => {
    if (!enhancedWords.has(word)) {
      removals.add(word);
    }
  });
  
  return { additions, removals };
}

// Highlight changes in HTML content with proper highlighting
function highlightChangesInHtml(html: string, additions: Set<string>, removals: Set<string>): string {
  if (additions.size === 0 && removals.size === 0) {
    return html;
  }
  
  let result = html;
  
  // Highlight additions in green
  additions.forEach(word => {
    const regex = new RegExp(`\\b(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'gi');
    result = result.replace(regex, '<mark class="bg-green-200 text-green-800 px-0.5 rounded">$1</mark>');
  });
  
  // Highlight removals in red
  removals.forEach(word => {
    const regex = new RegExp(`\\b(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'gi');
    result = result.replace(regex, '<mark class="bg-red-200 text-red-800 px-0.5 rounded line-through">$1</mark>');
  });
  
  return result;
}

export default function ComparisonModal({
  isOpen,
  originalContent,
  enhancedContent,
  onAccept,
  onReject,
}: ComparisonModalProps) {
  const [activeTab, setActiveTab] = useState<'side-by-side' | 'unified'>('side-by-side');
  
  // Compute diff and highlights using useMemo for efficiency
  const { diff, highlightedOriginal, highlightedEnhanced } = useMemo(() => {
    const diffResult = computeDiff(originalContent, enhancedContent);
    const { additions, removals } = computeWordDiff(originalContent, enhancedContent);
    
    // Generate highlighted versions
    const hOriginal = highlightChangesInHtml(originalContent, new Set(), removals);
    const hEnhanced = highlightChangesInHtml(enhancedContent, additions, new Set());
    
    return {
      diff: diffResult,
      highlightedOriginal: hOriginal,
      highlightedEnhanced: hEnhanced,
    };
  }, [originalContent, enhancedContent]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 transition-opacity"
        onClick={onReject}
      />

      {/* Modal */}
      <div className="fixed inset-4 md:inset-10 bg-white rounded-xl shadow-2xl z-50 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Hasil Penyempurnaan AI
            </h2>
            <p className="text-sm text-gray-600">
              Bandingkan versi asli dengan versi yang disempurnakan
            </p>
          </div>
          <button
            onClick={onReject}
            className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
            aria-label="Tutup"
          >
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Legend for highlighting */}
        <div className="flex items-center gap-4 px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs">
          <span className="text-gray-600">Legenda:</span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 bg-green-200 rounded"></span>
            <span className="text-gray-700">Teks ditambahkan</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 bg-red-200 rounded"></span>
            <span className="text-gray-700">Teks dihapus</span>
          </span>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-200 px-4">
          <button
            onClick={() => setActiveTab('side-by-side')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'side-by-side'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Side by Side
          </button>
          <button
            onClick={() => setActiveTab('unified')}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'unified'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Semua Perubahan
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {activeTab === 'side-by-side' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
              {/* Original Content */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-gray-100 px-4 py-2 border-b border-gray-200">
                  <h3 className="font-medium text-gray-700 flex items-center gap-2">
                    <span className="w-3 h-3 bg-gray-400 rounded-full"></span>
                    Versi Asli
                  </h3>
                </div>
                <div className="p-4 bg-white prose max-w-none max-h-[400px] overflow-auto">
                  {diff.original.length > 0 ? (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-red-600 mb-2">
                        Bagian yang diubah:
                      </h4>
                      {diff.original.slice(0, 5).map((line, idx) => (
                        <p key={idx} className="text-sm text-red-800 bg-red-50 p-2 rounded">
                          {line.length > 100 ? line.substring(0, 100) + '...' : line}
                        </p>
                      ))}
                      {diff.original.length > 5 && (
                        <p className="text-xs text-gray-500">
                          ...dan {diff.original.length - 5} perubahan lainnya
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">Tidak ada perubahan signifikan</p>
                  )}
                  <div 
                    className="mt-4 text-gray-800"
                    dangerouslySetInnerHTML={{ __html: highlightedOriginal }}
                  />
                </div>
              </div>

              {/* Enhanced Content */}
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="bg-green-50 px-4 py-2 border-b border-green-200">
                  <h3 className="font-medium text-green-700 flex items-center gap-2">
                    <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                    Versi Disempurnakan
                  </h3>
                </div>
                <div className="p-4 bg-white prose max-w-none max-h-[400px] overflow-auto">
                  {diff.enhanced.length > 0 ? (
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold text-green-600 mb-2">
                        Perubahan yang diusulkan:
                      </h4>
                      {diff.enhanced.slice(0, 5).map((line, idx) => (
                        <p key={idx} className="text-sm text-green-800 bg-green-50 p-2 rounded">
                          {line.length > 100 ? line.substring(0, 100) + '...' : line}
                        </p>
                      ))}
                      {diff.enhanced.length > 5 && (
                        <p className="text-xs text-gray-500">
                          ...dan {diff.enhanced.length - 5} perubahan lainnya
                        </p>
                      )}
                    </div>
                  ) : null}
                  <div 
                    className="mt-4 text-gray-800"
                    dangerouslySetInnerHTML={{ __html: highlightedEnhanced }}
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Unified View - All Changes */
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-indigo-50 px-4 py-2 border-b border-indigo-200">
                <h3 className="font-medium text-indigo-700">
                  Semua Perubahan
                </h3>
              </div>
              <div className="p-4 bg-white prose max-w-none max-h-[400px] overflow-auto">
                {diff.original.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-red-600 mb-2">
                      ✗ Bagian yang diubah dari asli:
                    </h4>
                    <ul className="space-y-1">
                      {diff.original.map((line, idx) => (
                        <li key={idx} className="text-sm text-red-700 bg-red-50 p-2 rounded">
                          {line.length > 150 ? line.substring(0, 150) + '...' : line}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {diff.enhanced.length > 0 && (
                  <div>
                    <h4 className="text-sm font-semibold text-green-600 mb-2">
                      ✓ Penambahan/Perubahan baru:
                    </h4>
                    <ul className="space-y-1">
                      {diff.enhanced.map((line, idx) => (
                        <li key={idx} className="text-sm text-green-700 bg-green-50 p-2 rounded">
                          {line.length > 150 ? line.substring(0, 150) + '...' : line}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {diff.original.length === 0 && diff.enhanced.length === 0 && (
                  <p className="text-gray-500">Tidak ada perubahan signifikan yang terdeteksi.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            <span className="font-medium">Kuota digunakan:</span> 1x
          </div>
          <div className="flex gap-3">
            <Button
              onClick={onReject}
              variant="outline"
              className="min-w-[120px]"
            >
              Tolak
            </Button>
            <Button
              onClick={onAccept}
              className="min-w-[120px] bg-green-600 hover:bg-green-700"
            >
              Terima Perubahan
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}