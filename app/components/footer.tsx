export function Footer() {
  return (
    <footer className='border-t border-hike-pebble bg-hike-surface/60 mt-auto'>
      <div className='max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-hike-muted'>
        <span className='font-display font-semibold text-hike-dark'>
          Hike Fuel
        </span>
        <p className='text-center sm:text-right'>
          Valores nutricionales orientativos. Consulta con un especialista para
          planificación nutricional en montaña.
        </p>
      </div>
    </footer>
  );
}
