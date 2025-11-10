'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthAPI } from '@/lib/api';

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

export default function SignInPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    const payload = {
      email: String(formData.get('email')),
      password: String(formData.get('password'))
    };

    try {
      const parsed = credentialsSchema.parse(payload);
      setLoading(true);
      const session = await AuthAPI.signIn(parsed.email, parsed.password);
      localStorage.setItem('fintracker.session', JSON.stringify(session));
      router.push('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Unable to sign in with the provided credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-slate-200 px-4'>
      <div className='mb-10 flex items-center gap-3 text-brand'>
        <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-md'>
          <span className='text-2xl font-bold'>₣</span>
        </div>
        <div>
          <h1 className='text-2xl font-bold text-slate-900'>FinTracker</h1>
          <p className='text-sm text-slate-500'>Your personal finance co-pilot</p>
        </div>
      </div>
      <div className='w-full max-w-md rounded-2xl border border-white/50 bg-white/80 p-8 shadow-xl backdrop-blur'>
        <div className='space-y-1 text-center'>
          <h2 className='text-2xl font-semibold text-slate-900'>Welcome Back</h2>
          <p className='text-sm text-slate-500'>Sign in to continue to your dashboard</p>
        </div>
        <form className='mt-8 space-y-6' onSubmit={handleSubmit}>
          <div className='space-y-2'>
            <Label htmlFor='email'>Email</Label>
            <Input id='email' name='email' type='email' placeholder='name@example.com' required autoComplete='email' />
          </div>
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='password'>Password</Label>
              <Link href='#' className='text-sm font-medium text-brand hover:underline'>
                Forgot password?
              </Link>
            </div>
            <Input id='password' name='password' type='password' placeholder='Enter your password' required autoComplete='current-password' />
          </div>
          {error && <p className='text-sm text-red-500'>{error}</p>}
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
        <div className='mt-8 space-y-3'>
          <Button variant='outline' className='w-full'>
            Continue with Google
          </Button>
          <Button variant='outline' className='w-full'>
            Continue with Facebook
          </Button>
        </div>
        <p className='mt-6 text-center text-sm text-slate-500'>
          Don&apos;t have an account?{' '}
          <Link href='/signup' className='font-medium text-brand hover:underline'>
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
