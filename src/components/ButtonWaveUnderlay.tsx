interface ButtonWaveUnderlayProps {
  active?: boolean;
  accentHex?: string;
}

export function ButtonWaveUnderlay({
  active = false,
  accentHex = '#FACC15',
}: ButtonWaveUnderlayProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-150 ${
        active
          ? 'opacity-95'
          : 'opacity-35 group-hover:opacity-95 group-focus-visible:opacity-95'
      }`}
    >
      <span
        className={`absolute inset-0 bg-[radial-gradient(88%_88%_at_50%_50%,rgba(250,204,21,0.18),transparent_72%)] transition-opacity duration-150 ${
          active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
        }`}
      />
      <svg
        viewBox="0 0 800 80"
        preserveAspectRatio="none"
        className={`h-full w-[200%] max-w-none ${
          active ? 'button-wave-track-active' : 'button-wave-track'
        }`}
      >
        <path
          d="M0 44 C100 18, 300 70, 400 44 C500 18, 700 70, 800 44"
          fill="none"
          stroke={accentHex}
          strokeWidth="1.75"
          strokeOpacity="0.92"
        />
        <path
          d="M0 36 C100 64, 300 12, 400 36 C500 64, 700 12, 800 36"
          fill="none"
          stroke="#FDE047"
          strokeWidth="1.25"
          strokeOpacity="0.72"
        />
        <path
          d="M0 52 C100 24, 300 72, 400 52 C500 24, 700 72, 800 52"
          fill="none"
          stroke="#9E9FB0"
          strokeWidth="1.2"
          strokeOpacity="0.52"
        />
        <path
          d="M0 28 C100 54, 300 10, 400 28 C500 54, 700 10, 800 28"
          fill="none"
          stroke="#E4E6EF"
          strokeWidth="1"
          strokeOpacity="0.4"
        />
        <path
          d="M0 58 C100 34, 300 70, 400 58 C500 34, 700 70, 800 58"
          fill="none"
          stroke="#6E7082"
          strokeWidth="0.9"
          strokeOpacity="0.42"
        />
        <path
          d="M0 20 C100 42, 300 4, 400 20 C500 42, 700 4, 800 20"
          fill="none"
          stroke="#E4E6EF"
          strokeWidth="0.7"
          strokeOpacity="0.28"
        />
      </svg>
      <span className="absolute inset-0 bg-gradient-to-r from-[#0B0A10]/60 via-transparent to-[#0B0A10]/50" />
    </span>
  );
}
