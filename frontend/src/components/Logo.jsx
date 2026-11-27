const Logo = ({ variant = "dark" }) => {
  const isLight = variant === "light";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-sm ${
          isLight
            ? "bg-amber-500 text-white"
            : "bg-gradient-to-br from-amber-500 to-amber-600 text-white"
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-6 w-6"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="6.5" cy="8.5" r="2" />
          <circle cx="10.2" cy="5.8" r="2" />
          <circle cx="14.5" cy="5.8" r="2" />
          <circle cx="18" cy="8.8" r="2" />
          <path d="M12.2 10.2c-2.9 0-5.4 2.4-5.4 5.2 0 1.8 1.3 3.1 3.1 3.1.9 0 1.6-.3 2.3-.3s1.4.3 2.3.3c1.8 0 3.1-1.3 3.1-3.1 0-2.8-2.5-5.2-5.4-5.2z" />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`block font-bold tracking-tight text-lg ${
            isLight ? "text-white" : "text-stone-900"
          }`}
          style={{ fontFamily: "var(--font-display)" }}
        >
          Huellas de Amor
        </span>
        <span
          className={`block text-[11px] font-medium tracking-wide uppercase ${
            isLight ? "text-amber-300" : "text-teal-700"
          }`}
        >
          Adopción Canina
        </span>
      </div>
    </div>
  );
};

export default Logo;
