import React, { useMemo, useRef } from 'react';
import { RotateCcw } from 'lucide-react';

interface CodeEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRun?: () => void;
  language: 'javascript' | 'python' | 'cpp';
  readOnly?: boolean;
  minHeight?: number;
}

const JS_KEYWORDS = new Set([
  'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while', 'of', 'in',
  'break', 'continue', 'new', 'true', 'false', 'null', 'undefined', 'Infinity', 'typeof',
  'throw', 'try', 'catch', 'class', 'this',
]);

const PY_KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or',
  'True', 'False', 'None', 'class', 'break', 'continue', 'import', 'from', 'as',
]);

const CPP_KEYWORDS = new Set([
  'int', 'long', 'bool', 'void', 'const', 'auto', 'return', 'if', 'else', 'for', 'while',
  'vector', 'unordered_map', 'unordered_set', 'string', 'true', 'false', 'nullptr', 'size_t',
]);

interface HighlightToken {
  className: string;
  text: string;
}

function tokenizeLine(line: string, language: 'javascript' | 'python' | 'cpp'): HighlightToken[] {
  const commentPrefix = language === 'python' ? '#' : '//';
  const keywords = language === 'python' ? PY_KEYWORDS : language === 'cpp' ? CPP_KEYWORDS : JS_KEYWORDS;

  const tokens: HighlightToken[] = [];
  let i = 0;
  while (i < line.length) {
    if (line.startsWith(commentPrefix, i)) {
      tokens.push({ className: 'text-slate-500 italic', text: line.slice(i) });
      break;
    }
    const ch = line[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ className: 'text-emerald-300', text: line.slice(i, j) });
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[0-9._]/.test(line[j])) j++;
      tokens.push({ className: 'text-amber-300', text: line.slice(i, j) });
      i = j;
      continue;
    }
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i + 1;
      while (j < line.length && /[a-zA-Z0-9_$]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (keywords.has(word)) {
        tokens.push({ className: 'text-sky-300 font-medium', text: word });
      } else if (line[j] === '(') {
        tokens.push({ className: 'text-indigo-200', text: word });
      } else {
        tokens.push({ className: 'text-slate-100', text: word });
      }
      i = j;
      continue;
    }
    tokens.push({ className: 'text-slate-300', text: ch });
    i++;
  }
  return tokens.length > 0 ? tokens : [{ className: 'text-slate-100', text: ' ' }];
}

export function CodeEditor({
  value,
  onChange,
  onRun,
  language,
  readOnly = false,
  minHeight = 320,
}: CodeEditorProps) {
  const gutterRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lines = useMemo(() => value.split('\n'), [value]);
  const tokenizedLines = useMemo(
    () => lines.map((line) => tokenizeLine(line, language)),
    [lines, language]
  );

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && onRun && !readOnly) {
      e.preventDefault();
      onRun();
      return;
    }
    if (readOnly) return;

    const ta = e.currentTarget;
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const next = value.slice(0, start) + '  ' + value.slice(end);
      onChange(next);
      window.requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
      return;
    }

    if (e.key === 'Enter') {
      const start = ta.selectionStart;
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = value.slice(lineStart, start);
      const indentMatch = currentLine.match(/^\s*/);
      let indent = indentMatch ? indentMatch[0] : '';
      if (currentLine.trimEnd().endsWith('{') || currentLine.trimEnd().endsWith(':')) {
        indent += '  ';
      }
      e.preventDefault();
      const next = value.slice(0, start) + '\n' + indent + value.slice(ta.selectionEnd);
      onChange(next);
      window.requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 1 + indent.length;
      });
    }
  };

  return (
    <div
      className="relative flex bg-[#0F172A] text-slate-100 overflow-hidden select-text"
      style={{ minHeight }}
    >
      {/* Line number gutter */}
      <div
        ref={gutterRef}
        aria-hidden="true"
        className="w-12 shrink-0 py-4 pr-3 text-right font-mono text-[13px] leading-6 text-slate-500 bg-[#0B1222] border-r border-slate-800 overflow-hidden tabular-nums select-none"
      >
        {lines.map((_, idx) => (
          <div key={idx}>{idx + 1}</div>
        ))}
      </div>

      {/* Layered syntax highlight + transparent editing surface */}
      <div className="relative flex-1 overflow-hidden">
        <pre
          ref={preRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-0 p-4 font-mono text-[13px] leading-6 whitespace-pre overflow-hidden editor-scroll"
        >
          {tokenizedLines.map((tokens, lineIdx) => (
            <div key={lineIdx} className="leading-6">
              {tokens.map((tok, tokIdx) => (
                <span key={tokIdx} className={tok.className}>
                  {tok.text}
                </span>
              ))}
            </div>
          ))}
        </pre>
        <textarea
          ref={textareaRef}
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label="Code editor"
          className="editor-textarea editor-scroll relative z-10 w-full h-full min-h-[inherit] resize-none bg-transparent p-4 text-[13px] leading-6 text-transparent whitespace-pre overflow-auto focus:outline-none"
          style={{ minHeight }}
        />
      </div>
    </div>
  );
}

export function EditorHeaderBar({
  language,
  onLanguageChange,
  hasPython,
  hasCpp,
  onReset,
}: {
  language: 'javascript' | 'python' | 'cpp';
  onLanguageChange: (lang: 'javascript' | 'python' | 'cpp') => void;
  hasPython: boolean;
  hasCpp: boolean;
  onReset: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-[#0B1222] border-b border-slate-800">
      <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-md">
        <button
          type="button"
          onClick={() => onLanguageChange('javascript')}
          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
            language === 'javascript' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          JavaScript (Runnable)
        </button>
        {hasPython && (
          <button
            type="button"
            onClick={() => onLanguageChange('python')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              language === 'python' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Python Ref
          </button>
        )}
        {hasCpp && (
          <button
            type="button"
            onClick={() => onLanguageChange('cpp')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
              language === 'cpp' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            C++ Ref
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={onReset}
        disabled={language !== 'javascript'}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reset
      </button>
    </div>
  );
}
