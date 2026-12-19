/** Full screen Empire Plaza loading effect, used while a page is opening. */
export default function EmpireLoader() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#FCFAF3]/95 animate-in fade-in duration-150"
    >
      <div className="relative w-44 h-44 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border-[3px] border-[#EADBCA]" />
        <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#D9A441] border-r-[#D9A441] animate-spin" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/empireplaza.webp" alt="Empire Plaza" className="w-32 h-auto animate-pulse" />
      </div>
    </div>
  );
}
