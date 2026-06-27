'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Sprout, User, LogOut, PlusCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function Header() {
  const [currentUser, setCurrentUser] = useState(null);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  // Watch for auth changes
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setCurrentUser(session?.user ?? null);
    };
    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCurrentUser(session?.user ?? null);
      router.refresh(); // Refresh Server Components to update data
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth, router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <header className="header">
      <div className="container header-container">
        <Link href="/" className="logo">
          <Sprout size={28} strokeWidth={2.5} />
          <span>TreeFi</span>
        </Link>

        <nav className="nav-links">
          <Link href="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
            Explore Spaces
          </Link>
          <Link href="/#how-it-works" className="nav-link">
            How It Works
          </Link>
          
          {currentUser && (
            <Link href="/dashboard" className={`nav-link ${pathname.startsWith('/dashboard') ? 'active' : ''}`}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="user-menu">
          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link href="/listings/new">
                <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  <PlusCircle size={16} />
                  <span>List Space</span>
                </button>
              </Link>
              
              <div 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  fontSize: '0.85rem',
                  color: 'var(--text-muted)',
                  borderLeft: '1px solid var(--border)',
                  paddingLeft: '12px'
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap' }}>
                  {currentUser.user_metadata?.full_name || currentUser.email.split('@')[0]}
                </span>
                <button 
                  onClick={handleLogout}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer', 
                    color: 'var(--text-muted)', 
                    display: 'flex', 
                    alignItems: 'center' 
                  }}
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          ) : (
            <Link href="/login">
              <button 
                className="btn btn-primary" 
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                <User size={16} />
                <span>Login as Fundraiser</span>
              </button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
