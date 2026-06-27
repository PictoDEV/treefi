'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Sprout, Mail, ArrowRight, Loader2, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function Login() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (!email) {
      setError('Please enter a valid email address.');
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (authError) {
        throw authError;
      }

      setMessage('We sent a secure login link to your email. Please check your inbox and click the link to sign in.');
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '64px 24px', maxWidth: '480px', minHeight: 'calc(100vh - 180px)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div className="card fade-in" style={{ padding: '40px', boxShadow: 'var(--shadow-lg)' }}>
        
        {/* Logo/Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div className="flex-center" style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', margin: '0 auto 16px auto' }}>
            <Sprout size={28} strokeWidth={2.5} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>Fundraiser Portal</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '6px' }}>
            Sign in to create campaign listings and manage your UPI configuration.
          </p>
        </div>

        {error && (
          <div style={{ 
            padding: '12px 16px', 
            backgroundColor: 'var(--error-light)', 
            border: '1px solid var(--error)', 
            color: 'var(--error)', 
            borderRadius: 'var(--radius-sm)', 
            marginBottom: '24px',
            fontSize: '0.85rem' 
          }}>
            {error}
          </div>
        )}

        {message ? (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
            <div className="flex-center" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
              <CheckCircle size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '6px' }}>Check Your Email</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.5 }}>
                {message}
              </p>
            </div>
            <button className="btn btn-outline" style={{ marginTop: '12px', width: '100%' }} onClick={() => setMessage('')}>
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  id="email"
                  required
                  placeholder="name@gmail.com"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '6px', display: 'block' }}>
                We will email you a passwordless single-use sign-in link.
              </span>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '46px' }} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Sending Link...</span>
                </>
              ) : (
                <>
                  <span>Send Magic Link</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>
        )}

      </div>
      
      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <Link href="/" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: 'none' }}>
          &larr; Back to Explore Spaces
        </Link>
      </div>
    </div>
  );
}
