'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Panel } from '@/components/ui/Panel';
import { ROUTES } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { useNotice } from '@/hooks/useNotice';
import { errorMessageFor } from '@/lib/error-messages';
import { useLoginMutation, useRegisterMutation } from '../hooks';
import { loginFormSchema, registerFormSchema } from '../schemas';

export function AuthForm({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || ROUTES.PROFILE;
  const { setAuthUser } = useAuth();
  const { notify } = useNotice();
  const loginMutation = useLoginMutation();
  const registerMutation = useRegisterMutation();

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const activeMutation = isRegister ? registerMutation : loginMutation;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFieldErrors({});
    setServerError('');

    const schema = isRegister ? registerFormSchema : loginFormSchema;
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    try {
      const payload = isRegister
        ? { name: parsed.data.name, email: parsed.data.email, password: parsed.data.password }
        : { email: parsed.data.email, password: parsed.data.password };
      const data = await activeMutation.mutateAsync(payload);
      setAuthUser(data.user);
      notify(isRegister ? 'Welcome to Manor! Account created.' : `Welcome back, ${data.user.name}!`);
      router.push(nextUrl.startsWith('/') ? nextUrl : ROUTES.PROFILE);
    } catch (err) {
      setServerError(errorMessageFor(err, 'Authentication failed.'));
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Panel className="space-y-5">
        <div className="text-center">
          <img
            src="/brand/manor-wood.png"
            alt="Manor crest"
            className="mx-auto h-16 w-16 object-contain"
          />
          <h1 className="mt-3 font-display text-3xl font-semibold text-foreground">
            {isRegister ? 'Create Your Account' : 'Welcome Back'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {isRegister
              ? 'Join the realm and start planning your stay.'
              : 'Sign in with your Manor credentials to continue.'}
          </p>
        </div>

        {serverError ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive bg-destructive-light px-4 py-3 text-sm font-medium text-foreground"
          >
            {serverError}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {isRegister ? (
            <Input
              label="Full name"
              name="name"
              value={values.name}
              onChange={handleChange}
              error={fieldErrors.name}
              autoComplete="name"
              required
            />
          ) : null}
          <Input
            label="Email address"
            name="email"
            type="email"
            value={values.email}
            onChange={handleChange}
            error={fieldErrors.email}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={values.password}
            onChange={handleChange}
            error={fieldErrors.password}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            required
          />
          {isRegister ? (
            <Input
              label="Confirm password"
              name="confirm"
              type="password"
              value={values.confirm}
              onChange={handleChange}
              error={fieldErrors.confirm}
              autoComplete="new-password"
              required
            />
          ) : null}

          <Button type="submit" className="w-full" disabled={activeMutation.isPending}>
            {activeMutation.isPending
              ? 'Processing…'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted">
          {isRegister ? 'Already a member? ' : 'New to the realm? '}
          <Link
            href={`${isRegister ? ROUTES.LOGIN : ROUTES.REGISTER}?next=${encodeURIComponent(nextUrl)}`}
            className="font-semibold text-primary underline"
          >
            {isRegister ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </Panel>
    </div>
  );
}
