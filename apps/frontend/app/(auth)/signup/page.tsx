'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AuthAPI } from '@/lib/api';

const passwordSchema = z
  .string()
  .min(8)
  .regex(/[A-Z]/, 'Must contain an uppercase letter')
  .regex(/[0-9]/, 'Must contain a number')
  .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Must contain a special character');

const registerSchema = z.object({
  email: z.string().email(),
  password: passwordSchema,
  confirmPassword: z.string()
});

export default function SignUpPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const formData = new FormData(event.currentTarget);
    const payload = {
      email: String(formData.get('email')),
      password: String(formData.get('password')),
      confirmPassword: String(formData.get('confirmPassword'))
    };

    try {
      const parsed = registerSchema.parse(payload);
      if (parsed.password !== parsed.confirmPassword) {
        throw new Error('Passwords do not match');
      }
      setLoading(true);
      await AuthAPI.signUp(parsed.email, parsed.password);
      router.push('/signin');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Unable to create your account.');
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
          <p className='text-sm text-slate-500'>Create your personal finance account</p>
        </div>
      </div>
      <div className='w-full max-w-md rounded-2xl border border-white/50 bg-white/80 p-8 shadow-xl backdrop-blur'>
        <div className='space-y-1 text-center'>
          <h2 className='text-2xl font-semibold text-slate-900'>Create an Account</h2>
          <p className='text-sm text-slate-500'>Start tracking your finances today</p>
        </div>
        <form className='mt-8 space-y-6' onSubmit={handleSubmit}>
          <div className='space-y-2'>
            <Label htmlFor='email'>Email</Label>
            <Input id='email' name='email' type='email' placeholder='name@example.com' required autoComplete='email' />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='password'>Password</Label>
            <Input id='password' name='password' type='password' placeholder='Create a password' required autoComplete='new-password' />
            <ul className='list-disc space-y-1 pl-5 text-xs text-slate-500'>
              <li>At least one uppercase letter</li>
              <li>At least one number</li>
              <li>At least one special character (!@#$%^&amp;*)</li>
            </ul>
          </div>
          <div className='space-y-2'>
            <Label htmlFor='confirmPassword'>Confirm Password</Label>
            <Input id='confirmPassword' name='confirmPassword' type='password' placeholder='Confirm your password' required autoComplete='new-password' />
          </div>
          {error && <p className='text-sm text-red-500'>{error}</p>}
          <Button type='submit' className='w-full' disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </form>
        <p className='mt-6 text-center text-sm text-slate-500'>
          Already have an account?{' '}
          <Link href='/signin' className='font-medium text-brand hover:underline'>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
