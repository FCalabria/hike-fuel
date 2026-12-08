import { Logo } from '~/components/logo';

export function Footer() {
  return (
    <footer className='border-t border-hike-pebble bg-hike-surface/60 mt-auto'>
      <div className='max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between'>
        <Logo className='h-5 w-auto' />
      </div>
    </footer>
  );
}
