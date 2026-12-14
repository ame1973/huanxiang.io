'use client';

export default function RebootButton() {
  return (
    <button
      type="button"
      className="crt-toggle reboot-btn"
      onClick={() => window.dispatchEvent(new Event('portal-reboot'))}
    >
      reboot
    </button>
  );
}
