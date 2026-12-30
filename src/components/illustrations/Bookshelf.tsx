/** Ilustração original e decorativa: livros, globo e troféu em uma estante. */
export function Bookshelf({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 260"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <rect x="8" y="8" width="344" height="244" rx="24" fill="var(--surface-muted)" />
      <g fill="var(--primary)">
        <rect x="40" y="46" width="22" height="70" rx="4" />
        <rect x="68" y="58" width="16" height="58" rx="4" opacity=".65" />
        <rect x="90" y="40" width="26" height="76" rx="4" opacity=".85" />
        <rect x="124" y="62" width="18" height="54" rx="4" transform="rotate(14 133 89)" />
      </g>
      <g stroke="var(--primary)" strokeWidth="6" strokeLinecap="round">
        <circle cx="262" cy="76" r="30" />
        <path d="M232 76h60M262 46c-20 18-20 42 0 60M262 46c20 18 20 42 0 60M262 106v10M244 116h36" />
      </g>
      <g fill="var(--accent)">
        <path d="M68 150h52v22c0 18-12 30-26 30s-26-12-26-30v-22Z" />
        <rect x="88" y="202" width="12" height="14" />
        <rect x="74" y="214" width="40" height="10" rx="3" />
        <rect x="52" y="156" width="16" height="8" rx="4" />
        <rect x="120" y="156" width="16" height="8" rx="4" />
      </g>
      <g fill="var(--primary)">
        <rect x="200" y="200" width="104" height="24" rx="5" />
        <rect x="210" y="176" width="88" height="22" rx="5" opacity=".65" />
      </g>
      <rect x="232" y="150" width="54" height="24" rx="5" fill="var(--accent)" />
      <g fill="var(--text-muted)">
        <rect x="28" y="116" width="304" height="10" rx="5" />
        <rect x="28" y="224" width="304" height="10" rx="5" />
      </g>
    </svg>
  );
}
