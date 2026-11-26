'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { useEffect, useState } from 'react';

// Document sections as per the specification (Appendix B)
const DOCUMENT_SECTIONS = [
  { id: 'judul', label: 'Halaman Judul' },
  { id: 'identitas-guru', label: 'Identitas Guru' },
  { id: 'kalender', label: 'Kalender Pendidikan' },
  { id: 'struktur', label: 'Struktur Kurikulum' },
  { id: 'cp', label: 'Capaian Pembelajaran (CP)' },
  { id: 'tujuan', label: 'Tujuan Pembelajaran' },
  { id: 'materi', label: 'Materi Pembelajaran' },
  { id: 'metode', label: 'Metode Pembelajaran' },
  { id: 'media', label: 'Media Pembelajaran' },
  { id: 'sumber', label: 'Sumber Belajar' },
  { id: 'karakteristik', label: 'Karakteristik Peserta Didik' },
  { id: 'desain', label: 'Desain Pembelajaran Mendalam' },
  { id: 'penilaian', label: 'Rencana Penilaian' },
  { id: 'ttd', label: 'Ruang Tanda Tangan' },
];

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  onSectionSelect?: (sectionId: string) => void;
  readOnly?: boolean;
}

interface ToolbarButtonProps {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title: string;
}

function ToolbarButton({ onClick, active, disabled, children, title }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={active}
      className={`min-h-11 min-w-11 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
        active
          ? 'bg-indigo-100 text-indigo-700'
          : 'text-gray-700 hover:bg-gray-100'
      } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      {children}
    </button>
  );
}

export default function RichTextEditor({ 
  content, 
  onChange, 
  onSectionSelect,
  readOnly = false 
}: RichTextEditorProps) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showSectionNav, setShowSectionNav] = useState(true);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
    ],
    content: content,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Update editor content when prop changes
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  const handleSectionClick = (sectionId: string) => {
    setActiveSection(sectionId);
    
    if (!editor) return;
    
    // Find the heading with this section text
    const section = DOCUMENT_SECTIONS.find(s => s.id === sectionId);
    if (!section) return;
    
    const doc = editor.state.doc;
    let found = false;
    
    doc.descendants((node, pos) => {
      if (found) return;
      if (node.type.name === 'heading') {
        const text = node.textContent.toLowerCase();
        if (text.includes(section.label.toLowerCase())) {
          editor.commands.focus();
          editor.commands.setTextSelection({ from: pos, to: pos + node.nodeSize });
          found = true;
        }
      }
    });
    
    if (onSectionSelect) {
      onSectionSelect(sectionId);
    }
  };

  if (!editor) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      {/* Section Navigation Sidebar */}
      {showSectionNav && (
        <div className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-lg border border-gray-200 p-4 sticky top-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">Bagian Dokumen</h3>
              <button
                type="button"
                onClick={() => setShowSectionNav(false)}
                className="min-h-11 min-w-11 text-gray-600 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                title="Sembunyikan navigasi"
                aria-label="Sembunyikan navigasi bagian"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav aria-label="Bagian dokumen" className="space-y-1 max-h-[400px] overflow-y-auto">
              {DOCUMENT_SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  aria-current={activeSection === section.id ? 'location' : undefined}
                  onClick={() => handleSectionClick(section.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    activeSection === section.id
                      ? 'bg-indigo-50 text-indigo-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {section.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Editor Area */}
      <div className="flex-1">
        {/* Show Section Nav Toggle */}
        {!showSectionNav && (
          <button
            type="button"
            onClick={() => setShowSectionNav(true)}
            className="mb-3 flex min-h-11 items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            Tampilkan navigasi bagian
          </button>
        )}

        {/* Toolbar */}
        {!readOnly && (
          <div className="bg-white rounded-t-lg border border-gray-200 border-b-0 p-2 flex flex-wrap gap-1">
            {/* Text Formatting */}
            <div className="flex items-center gap-1 pr-2 border-r border-gray-200">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBold().run()}
                active={editor.isActive('bold')}
                title="Tebal (Bold)"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
                </svg>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().toggleItalic().run()}
                active={editor.isActive('italic')}
                title="Miring (Italic)"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 4h4m-2 0v16m-4 0h8" transform="skewX(-10)" />
                </svg>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                active={editor.isActive('underline')}
                title="Garis Bawah (Underline)"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v7a5 5 0 0010 0V4M5 20h14" />
                </svg>
              </ToolbarButton>
            </div>

            {/* Headings */}
            <div className="flex items-center gap-1 pr-2 border-r border-gray-200">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                active={editor.isActive('heading', { level: 1 })}
                title="Heading 1"
              >
                <span className="font-bold text-sm">H1</span>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                active={editor.isActive('heading', { level: 2 })}
                title="Heading 2"
              >
                <span className="font-bold text-sm">H2</span>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                active={editor.isActive('heading', { level: 3 })}
                title="Heading 3"
              >
                <span className="font-bold text-sm">H3</span>
              </ToolbarButton>
            </div>

            {/* Text Alignment */}
            <div className="flex items-center gap-1 pr-2 border-r border-gray-200">
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign('left').run()}
                active={editor.isActive({ textAlign: 'left' })}
                title="Rata Kiri"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8M4 18h16" />
                </svg>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign('center').run()}
                active={editor.isActive({ textAlign: 'center' })}
                title="Rata Tengah"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M8 12h8M4 18h16" />
                </svg>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign('right').run()}
                active={editor.isActive({ textAlign: 'right' })}
                title="Rata Kanan"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M12 12h8M4 18h16" />
                </svg>
              </ToolbarButton>
            </div>

            {/* Lists */}
            <div className="flex items-center gap-1 pr-2 border-r border-gray-200">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                active={editor.isActive('bulletList')}
                title="Daftar Bullet"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                active={editor.isActive('orderedList')}
                title="Daftar Berurutan"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20h14M7 12h14M7 4h14M3 20v-2m0 0V16a2 2 0 012-2h2m6 0V12a2 2 0 00-2-2H9m6 0V4a2 2 0 00-2-2H9" />
                </svg>
              </ToolbarButton>
            </div>

            {/* Block */}
            <div className="flex items-center gap-1">
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                active={editor.isActive('blockquote')}
                title="Kutipan"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </ToolbarButton>

              <ToolbarButton
                onClick={() => editor.chain().focus().setParagraph().run()}
                active={editor.isActive('paragraph')}
                title="Paragraf Biasa"
              >
                <span className="text-sm">¶</span>
              </ToolbarButton>
            </div>
          </div>
        )}

        {/* Editor Content */}
        <div className={`bg-white border border-gray-200 ${readOnly ? '' : 'rounded-b-lg'} min-h-[500px]`}>
          <EditorContent 
            editor={editor} 
            className="prose prose-sm sm:prose max-w-none p-4 focus:outline-none min-h-[500px]"
          />
        </div>
      </div>
    </div>
  );
}
