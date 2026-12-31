import { useState, type ReactNode } from "react";
import { useText } from "./state.js";

const TOKENS = /(\/\/.*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(?<![.\w])(import|from|export|default|function|return|const|await|async|new|for|let|if|type|keyof|typeof)\b|(<\/?[A-Z]\w*|(?<=<\/?)[a-z]+(?=[\s>]))|\b(\d+(?:\.\d+)?)\b/g;
const KINDS = ["comment", "string", "keyword", "tag", "number"] as const;

function paint(code: string) {
  const out: ReactNode[] = [];
  let end = 0;
  for (const m of code.matchAll(TOKENS)) {
    const kind = KINDS[m.slice(1).findIndex((v) => v !== undefined)];
    out.push(code.slice(end, m.index), <span key={m.index} className={`t-${kind}`}>{m[0]}</span>);
    end = m.index + m[0].length;
  }
  out.push(code.slice(end));
  return out;
}

export function Code({ children, label }: { children: string; label?: string }) {
  const t = useText();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="code">
      <button type="button" className="code-copy" onClick={() => void copy()} aria-live="polite">
        {copied ? t(["Copied", "복사됨"]) : t(["Copy", "복사"])}
      </button>
      <pre tabIndex={0} aria-label={label}><code>{paint(children)}</code></pre>
    </div>
  );
}
