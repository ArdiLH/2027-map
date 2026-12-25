export default function Brand({ tagline = false }: { tagline?: boolean }) {
  return <div className="flex items-center gap-2.5">
    <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" className="w-10 h-10" />
    <div className="leading-tight">
      <b className="block text-xl font-extrabold tracking-tight">LEOVIA</b>
      {tagline && <span className="block text-[10px] font-medium opacity-60">Your Life. Your Journey.</span>}
    </div>
  </div>
}