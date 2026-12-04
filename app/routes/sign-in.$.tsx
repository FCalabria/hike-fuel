import { Link } from 'react-router';

export default function SignInPage() {
  return (
    <div className='max-w-md mx-auto mt-8 p-6 bg-hike-surface border border-hike-pebble rounded-lg shadow-sm text-center'>
      <h2 className='text-2xl font-display font-bold text-hike-dark mb-4'>
        Inicio de sesión
      </h2>
      <p className='text-hike-muted mb-6'>
        La autenticación con Supabase estará disponible próximamente.
      </p>
      <Link to='/' className='btn btn-primary inline-block'>
        Volver al inicio
      </Link>
    </div>
  );
}
