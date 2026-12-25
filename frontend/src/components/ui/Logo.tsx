export default function Logo({ className, size = 36 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="96 94 320 320" aria-hidden="true" focusable="false">
      <path d="M172 104 H296 L352 160 V392 Q352 404 340 404 H172 Q160 404 160 392 V116 Q160 104 172 104 Z" fill="#1663F2" />
      <path d="M296 104 V148 Q296 160 308 160 H352 Z" fill="#8DB5FF" />
      <rect x="188" y="186" width="136" height="24" rx="3" fill="#fff" />
      <path d="M222 186v24M256 186v24M290 186v24" stroke="#1663F2" strokeWidth="4" />
      <path d="M188 238H324M188 266H324M188 294H324M188 322H324M222 210V340M256 210V340M290 210V340" stroke="#A9C7FF" strokeWidth="4" fill="none" />
    </svg>
  );
}
