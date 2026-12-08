import LogoIcon from '~/icons/logo';

interface LogoProps {
  size?: 'sm' | 'md';
  className?: string;
}

const sizeClasses = {
  sm: {
    container: 'gap-1.5 text-base',
    icon: 'h-5 w-auto shrink-0',
  },
  md: {
    container: 'gap-2.5 text-[26px] sm:text-[30px]',
    icon: 'h-8 w-auto shrink-0',
  },
} as const;

export function Logo({ size = 'md', className = '' }: LogoProps) {
  const styles = sizeClasses[size];

  return (
    <span
      className={`inline-flex items-center font-extrabold tracking-[-0.04em] leading-none ${styles.container} ${className}`}
      style={{
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      <LogoIcon className={styles.icon} />
      <span>
        <span className='text-hike-dark'>Hike</span>{' '}
        <span className='text-hike-amber -ml-[0.16em]'>Fuel</span>
      </span>
    </span>
  );
}
