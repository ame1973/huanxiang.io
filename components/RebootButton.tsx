'use client';

export default function RebootButton() {
  return (
    <button
      type="button"
      className="icon-btn reboot-btn"
      aria-label="Reboot — replay the shutdown and boot sequence"
      title="reboot"
      onClick={() => window.dispatchEvent(new Event('portal-reboot'))}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M20.5 12a8.5 8.5 0 1 1-2.5-6" />
        <path d="M21 3v5h-5" />
      </svg>
    </button>
  );
}
