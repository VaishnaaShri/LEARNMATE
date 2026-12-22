import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Session, SupabaseClient } from '@supabase/supabase-js';

interface MaterialAccountProps {
  client: SupabaseClient;
  isTa: boolean;
  session: Session | null | undefined;
}

export function MaterialAccount({ client, isTa, session }: MaterialAccountProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const signInLabel = isTa ? 'உள்நுழை' : 'Sign in';
  const signOutLabel = isTa ? 'வெளியேறு' : 'Sign out';

  async function handleSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setError('');
    setBusy(true);

    try {
      const { error: signInError } = await client.auth.signInWithPassword({
        email: String(fields.get('email') ?? '').trim(),
        password: String(fields.get('password') ?? ''),
      });
      if (signInError) throw signInError;
      form.reset();
    } catch {
      setError(isTa ? 'உள்நுழைய முடியவில்லை. மின்னஞ்சலையும் கடவுச்சொல்லையும் சரிபார்க்கவும்.' : 'Could not sign in. Check your email and password, then try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setError('');
    setBusy(true);
    try {
      const { error: signOutError } = await client.auth.signOut({ scope: 'local' });
      if (signOutError) throw signOutError;
    } catch {
      setError(isTa ? 'வெளியேற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.' : 'Could not sign out. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="material-account-heading" className="lm-panel p-5 space-y-3">
      <h2 id="material-account-heading" className="text-lg font-semibold m-0">
        {isTa ? 'மாணவர் கணக்கு' : 'Student account'}
      </h2>
      {session === undefined ? (
        <p role="status" className="text-sm m-0">
          {isTa ? 'கணக்கைச் சரிபார்க்கிறது…' : 'Checking your account…'}
        </p>
      ) : session ? (
        <div className="flex flex-wrap items-center gap-3">
          <p role="status" className="text-sm m-0 break-all">
            {isTa ? 'உள்நுழைந்த கணக்கு' : 'Signed in as'} {session.user.email}
          </p>
          <button type="button" onClick={handleSignOut} disabled={busy} className="lm-btn-secondary px-3 py-2">
            {signOutLabel}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSignIn} aria-busy={busy} className="flex flex-wrap items-end gap-3">
          <label className="block text-sm space-y-1">
            <span>{isTa ? 'மின்னஞ்சல்' : 'Email'}</span>
            <input className="block lm-input px-3 py-2" name="email" type="email" autoComplete="username" required />
          </label>
          <label className="block text-sm space-y-1">
            <span>{isTa ? 'கடவுச்சொல்' : 'Password'}</span>
            <input className="block lm-input px-3 py-2" name="password" type="password" autoComplete="current-password" required />
          </label>
          <button type="submit" disabled={busy} className="lm-btn-primary px-3 py-2">
            {busy ? (isTa ? 'உள்நுழைகிறது…' : 'Signing in…') : signInLabel}
          </button>
        </form>
      )}
      {error && <p role="alert" className="text-sm m-0">{error}</p>}
    </section>
  );
}
