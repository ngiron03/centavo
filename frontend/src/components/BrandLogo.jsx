export function BrandLogo() {
  return (
    <div className="brand">
      <span className="brand-mark" aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2v20" />
          <path d="M17 6.5a4.5 4.5 0 0 0-4.5-2.5H10a3.5 3.5 0 0 0 0 7h4a3.5 3.5 0 0 1 0 7h-2.5A4.5 4.5 0 0 1 7 15.5" />
        </svg>
      </span>
      <span>Centavo</span>
    </div>
  );
}
