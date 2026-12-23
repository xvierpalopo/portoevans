export function PlayIcon({ playing = false }: { playing?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4 flex-none fill-current" aria-hidden="true">
      {playing ? <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" /> : <path d="M4 2l10 6-10 6z" />}
    </svg>
  );
}
