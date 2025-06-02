import React, { useEffect, useRef, useState } from 'react';
import Quill from 'quill';
import DOMPurify from 'dompurify';
import "@/styles/render-field/quil-editor.css";
import 'quill/dist/quill.snow.css';

interface QuillEditorProps {
  value: string;
  onChange?: (content: string) => void;
  onBlur?: (content: string) => void;
  readOnly: boolean;
  placeholder?: string;
  sanitize?: boolean;
}
interface ExtendedEventListenerOptions extends EventListenerOptions {
  passive?: boolean;
}
const QuillEditor: React.FC<QuillEditorProps> = ({ 
  value, 
  onChange, 
  onBlur,
  readOnly, 
  placeholder,
  sanitize = true
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const initializedRef = useRef(false);
  const isUpdatingRef = useRef(false);
  const [isFocused, setIsFocused] = useState(false);

  const sanitizeContent = (content: string): string => {
    if (!sanitize) return content;
    
    DOMPurify.addHook('beforeSanitizeAttributes', (node) => {
      if (node instanceof HTMLElement && node.hasAttribute('style')) {
        const styles = node.style;
        const allowedStyles = [
          'text-align', 'margin', 'padding',
          'font-weight', 'font-style', 'text-decoration',
          'background-color', 'color', 'font-family',
          'font-size'
        ];
        
        for (let i = styles.length - 1; i >= 0; i--) {
          const style = styles.item(i);
          if (style && !allowedStyles.includes(style)) {
            styles.removeProperty(style);
          }
        }
      }
    });

    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: [
        'p', 'br', 'div',
        'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'strong', 'em', 'u', 's', 'b', 'i',
        'ol', 'ul', 'li',
        'blockquote',
        'pre', 'code',
        'a', 'img',
        'span', 'sub', 'sup'
      ],
      ALLOWED_ATTR: [
        'class', 'style', 'href', 'target',
        'src', 'alt', 'width', 'height'
      ],
      FORBID_TAGS: ['script', 'style', 'iframe', 'frame', 'object', 'embed'],
      FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'],
      SANITIZE_DOM: true,
      WHOLE_DOCUMENT: false,
      RETURN_DOM_FRAGMENT: false,
      RETURN_DOM: false
    });
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleTextChange = () => {
    if (!isUpdatingRef.current && onChange) {
      const editor = editorRef.current?.querySelector('.ql-editor');
      if (editor) {
        const content = editor.innerHTML;
        onChange(content);
      }
    }
  };

  const updateEditorValue = (newValue?: string) => {
    if (quillRef.current && newValue !== undefined) {
      const editor = quillRef.current.root;
      const currentContent = editor.innerHTML;
      if (newValue !== currentContent) {
        isUpdatingRef.current = true;
        quillRef.current.clipboard.dangerouslyPasteHTML(newValue || '');
        isUpdatingRef.current = false;
      }
    }
  };

  const updateReadOnlyState = () => {
    if (quillRef.current) {
      quillRef.current.enable(!readOnly);
      
      const toolbar = editorRef.current?.querySelector('.ql-toolbar');
      if (toolbar instanceof HTMLElement) {
        toolbar.style.pointerEvents = readOnly ? 'none' : 'auto';
        toolbar.style.opacity = readOnly ? '0.7' : '1';
      }
    }
  };

  const initializeEditor = () => {
    if (!editorRef.current || initializedRef.current) return;

    const toolbarOptions = [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      // [{ 'script': 'sub' }, { 'script': 'super' }],
      [{ 'indent': '-1' }, { 'indent': '+1' }],
      // [{ 'size': ['small', false, 'large', 'huge'] }],
      // [{ 'color': [] }, { 'background': [] }],
      // [{ 'font': [] }],
      [{ 'align': ['', 'center', 'right', 'justify'] }],
      ['link'],
      ['clean']
    ];

    const editorConfig = {
      theme: 'snow',
      placeholder: placeholder || 'Enter Description',
      readOnly: readOnly,
      modules: {
        toolbar: toolbarOptions,
        clipboard: { matchVisual: false, suppressPassiveWarnings: true },
        keyboard: {
          bindings: {
            tab: {
              key: 9,
              handler: () => true
            }
          }
        }
      },
    };

    quillRef.current = new Quill(editorRef.current, editorConfig);

     if (value) {
      const sanitizedValue = sanitizeContent(value);
      updateEditorValue(sanitizedValue);
    }

    if (!readOnly && quillRef.current) {
      const options: ExtendedEventListenerOptions = { passive: true };
      quillRef.current.root.addEventListener('focus', handleFocus, options);
      quillRef.current.root.addEventListener('blur', handleBlur, options);
      quillRef.current.on('text-change', handleTextChange);
    }

    initializedRef.current = true;
  };

  const cleanupEditor = () => {
    if (quillRef.current) {
      const options: ExtendedEventListenerOptions = { passive: true };
      quillRef.current.root.removeEventListener('focus', handleFocus, options);
      quillRef.current.root.removeEventListener('blur', handleBlur, options);
      quillRef.current.off('text-change');
      DOMPurify.removeHook('beforeSanitizeAttributes');
      quillRef.current = null;
      initializedRef.current = false;
    }
  };

  useEffect(() => {
    initializeEditor();
    return cleanupEditor;
  }, [placeholder, readOnly]);

  useEffect(() => {
    if (initializedRef.current) {
      updateEditorValue(value);
      updateReadOnlyState();
    }
  }, [value, readOnly]);

  return (
    <div className={`quill-editor-wrapper ${isFocused ? 'focused' : ''} ${readOnly ? 'readonly' : ''}`}>
      <div ref={editorRef} className="quill-editor" />
    </div>
  );
};

export default QuillEditor;