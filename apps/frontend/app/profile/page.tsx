'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { AppShell } from '@/components/layout/app-shell';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Profile } from '@/types';
import { ProfileAPI } from '@/lib/api';
import { useAuthSession } from '@/lib/session';

const profileSchema = z.object({
  user_id: z.string(),
  full_name: z.string().optional().nullable(),
  email: z.string().email(),
  avatar_url: z.string().optional().nullable(),
  bio: z.string().optional().nullable(),
  preferred_language: z.string().optional().nullable()
});

const ProfilePage = () => {
  const session = useAuthSession();

  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      user_id: '',
      full_name: '',
      email: '',
      avatar_url: '',
      bio: '',
      preferred_language: 'English'
    }
  });

  useEffect(() => {
    const loadProfile = async () => {
      if (!session?.user.id) return;
      form.reset({
        user_id: session.user.id,
        email: session.user.email ?? '',
        full_name: '',
        avatar_url: '',
        bio: '',
        preferred_language: 'English'
      });
      try {
        const profile = await ProfileAPI.get(session.user.id);
        form.reset({
          user_id: session.user.id,
          email: session.user.email ?? '',
          full_name: profile.full_name ?? '',
          avatar_url: profile.avatar_url ?? '',
          bio: profile.bio ?? '',
          preferred_language: profile.preferred_language ?? 'English'
        });
      } catch (error) {
        console.warn('No profile found yet', error);
      }
    };

    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);

  const handleSubmit = async (values: z.infer<typeof profileSchema>) => {
    await ProfileAPI.upsert({
      user_id: values.user_id,
      full_name: values.full_name,
      email: values.email,
      avatar_url: values.avatar_url,
      bio: values.bio,
      preferred_language: values.preferred_language
    } as Profile);
    alert('Profile updated successfully!');
  };

  return (
    <AppShell>
      <div className='space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle>Profile Management</CardTitle>
            <CardDescription>Update your profile information and settings.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className='grid gap-6 md:grid-cols-[200px,1fr]' onSubmit={form.handleSubmit(handleSubmit)}>
              <div className='flex flex-col items-center gap-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6'>
                <Avatar className='h-20 w-20 text-lg'>
                  <AvatarFallback>
                    {form.watch('full_name')?.split(' ').map((part) => part[0]?.toUpperCase()).join('') || 'FT'}
                  </AvatarFallback>
                </Avatar>
                <div className='space-y-2 text-center'>
                  <Label htmlFor='avatar_url' className='block text-sm font-medium text-slate-700'>
                    Profile Picture URL
                  </Label>
                  <Input id='avatar_url' placeholder='https://example.com/avatar.png' {...form.register('avatar_url')} />
                </div>
                <Button type='button' variant='outline' className='w-full'>
                  Upload new picture
                </Button>
              </div>
              <div className='space-y-4'>
                <div className='grid gap-4 md:grid-cols-2'>
                  <div className='space-y-2'>
                    <Label htmlFor='full_name'>First & Last Name</Label>
                    <Input id='full_name' placeholder='Jane Doe' {...form.register('full_name')} />
                  </div>
                  <div className='space-y-2'>
                    <Label htmlFor='email'>Email Address</Label>
                    <Input id='email' type='email' disabled {...form.register('email')} />
                  </div>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='bio'>Bio</Label>
                  <Textarea id='bio' rows={4} placeholder='Share a little about yourself' {...form.register('bio')} />
                </div>
                <div className='space-y-2'>
                  <Label htmlFor='preferred_language'>Preferred Language</Label>
                  <Input id='preferred_language' placeholder='English' {...form.register('preferred_language')} />
                </div>
                <div className='flex justify-end'>
                  <Button type='submit'>Save Changes</Button>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
};

export default ProfilePage;
