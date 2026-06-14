type Props = { msg: string; type: 'ok' | 'err' }

export function Toast({ msg, type }: Props) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 font-mono text-xs tracking-wide
      px-4 py-3 rounded shadow-lg max-w-xs animate-fade-up
      ${type === 'ok' ? 'bg-accent text-black' : 'bg-fire text-white'}`}>
      {msg}
    </div>
  )
}