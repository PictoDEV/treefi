'use client';

import { useState } from 'react';
import { LayoutGrid, Settings, Plus, IndianRupee, MapPin, ShieldAlert, Sparkles, Loader2, History } from 'lucide-react';
import { updateUpiSettings } from '@/app/actions';
import Link from 'next/link';

export default function DashboardClient({ user, listings, allContributions }) {
  const [activeTab, setActiveTab] = useState('spaces');
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    setSettingsLoading(true);
    setSettingsError('');
    setSettingsSuccess(false);

    const formData = new FormData(e.target);
    // Pass the current userId so the action knows who to update
    formData.append('userId', user.id);
    const result = await updateUpiSettings(formData);
    setSettingsLoading(false);

    if (result.success) {
      setSettingsSuccess(true);
    } else {
      setSettingsError(result.error || 'Failed to update settings.');
    }
  };

  const totalRaised = listings.reduce((sum, item) => sum + item.currentFunding, 0);

  return (
    <div style={{ paddingBottom: '64px' }}>
      {/* Header & Stats */}
      <section style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', padding: '40px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '32px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem', marginBottom: '8px' }}>
                <Sparkles size={15} />
                <span>Fundraiser Dashboard</span>
              </div>
              <h1 style={{ fontSize: '2rem', fontWeight: 700 }}>Welcome, {user.name?.split(' ')[0]}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Manage your green spaces and configure your UPI payment settings.</p>
            </div>
            <Link href="/listings/new">
              <button className="btn btn-primary">
                <Plus size={16} />
                <span>New Green Space</span>
              </button>
            </Link>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
              <div className="flex-center" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', flexShrink: 0 }}>
                <IndianRupee size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Raised</span>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 700 }}>₹{totalRaised.toLocaleString('en-IN')}</h3>
              </div>
            </div>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
              <div className="flex-center" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', flexShrink: 0 }}>
                <LayoutGrid size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Spaces</span>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 700 }}>{listings.length}</h3>
              </div>
            </div>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
              <div className="flex-center" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', flexShrink: 0 }}>
                <History size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Donations</span>
                <h3 style={{ fontSize: '1.6rem', fontWeight: 700 }}>{allContributions.length}</h3>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <section style={{ marginTop: '40px' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '40px' }}>

            {/* Sidebar nav */}
            <aside style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { id: 'spaces', icon: <LayoutGrid size={16} />, label: 'My Green Spaces' },
                { id: 'history', icon: <History size={16} />, label: 'Donation History' },
                { id: 'settings', icon: <Settings size={16} />, label: 'UPI Settings' },
              ].map(tab => (
                <button
                  key={tab.id}
                  className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}
                  style={{ width: '100%', justifyContent: 'flex-start', border: activeTab === tab.id ? '' : '1px solid transparent' }}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </aside>

            {/* Content */}
            <main>
              {/* My Green Spaces */}
              {activeTab === 'spaces' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '20px' }}>My Green Spaces</h2>
                  {listings.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {listings.map((listing) => {
                        const progress = Math.min(Math.round((listing.currentFunding / listing.fundingGoal) * 100), 100);
                        return (
                          <div key={listing.id} className="card" style={{ display: 'flex', padding: '0', overflow: 'hidden' }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={listing.imageUrl || "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?q=80&w=300"}
                              alt={listing.title}
                              style={{ width: '180px', height: '140px', objectFit: 'cover', flexShrink: 0 }}
                            />
                            <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                              <div>
                                <h3 style={{ fontSize: '1.05rem', marginBottom: '4px' }}>{listing.title}</h3>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                  <MapPin size={12} />
                                  <span>{listing.location}</span>
                                  <span>•</span>
                                  <span className="badge badge-green" style={{ fontSize: '0.68rem', padding: '1px 7px' }}>{listing.type.toLowerCase()}</span>
                                </div>
                              </div>
                              <div style={{ marginTop: '10px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 600, marginBottom: '4px' }}>
                                  <span>₹{listing.currentFunding.toLocaleString('en-IN')} / ₹{listing.fundingGoal.toLocaleString('en-IN')}</span>
                                  <span>{progress}%</span>
                                </div>
                                <div className="progress-container" style={{ margin: 0 }}>
                                  <div className="progress-bar" style={{ width: `${progress}%` }} />
                                </div>
                              </div>
                            </div>
                            <div style={{ padding: '18px', display: 'flex', alignItems: 'center', borderLeft: '1px solid var(--border)' }}>
                              <Link href={`/listings/${listing.id}`}>
                                <button className="btn btn-outline" style={{ padding: '7px 14px', fontSize: '0.8rem' }}>View</button>
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="card flex-center" style={{ padding: '56px 24px', flexDirection: 'column', gap: '14px', textAlign: 'center' }}>
                      <LayoutGrid size={40} style={{ color: 'var(--primary)', opacity: 0.35 }} />
                      <h3>No spaces yet</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '320px' }}>
                        Publish your first listing to start receiving donations.
                      </p>
                      <Link href="/listings/new">
                        <button className="btn btn-primary">Create Listing</button>
                      </Link>
                    </div>
                  )}
                </div>
              )}

              {/* Donation History (auto-verified, no approval needed) */}
              {activeTab === 'history' && (
                <div>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '20px' }}>Donation History</h2>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                    All donations are automatically counted when donors submit their UPI Transaction ID. No manual approval needed.
                  </p>
                  {allContributions.length > 0 ? (
                    <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '12px 16px' }}>Donor</th>
                            <th style={{ padding: '12px 16px' }}>Space</th>
                            <th style={{ padding: '12px 16px' }}>Amount</th>
                            <th style={{ padding: '12px 16px' }}>UTR / Ref</th>
                            <th style={{ padding: '12px 16px' }}>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allContributions.map((c) => (
                            <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}>
                              <td style={{ padding: '12px 16px' }}>
                                <strong>{c.donorName}</strong>
                                {c.donorEmail && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{c.donorEmail}</div>}
                              </td>
                              <td style={{ padding: '12px 16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.listing?.title}</td>
                              <td style={{ padding: '12px 16px', fontWeight: 600 }}>₹{c.amount.toLocaleString('en-IN')}</td>
                              <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.transactionRef}</td>
                              <td style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="card flex-center" style={{ padding: '56px 24px', flexDirection: 'column', gap: '14px', textAlign: 'center' }}>
                      <History size={40} style={{ color: 'var(--primary)', opacity: 0.35 }} />
                      <h3>No donations yet</h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Once donors contribute to your spaces, their records will appear here.</p>
                    </div>
                  )}
                </div>
              )}

              {/* UPI Settings */}
              {activeTab === 'settings' && (
                <div className="card" style={{ padding: '32px', maxWidth: '520px' }}>
                  <h2 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '8px' }}>UPI Payment Settings</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
                    TreeFi uses your UPI ID to generate QR codes and payment links on your listings. Keep this accurate.
                  </p>

                  {!user.upiId && (
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-start', color: 'var(--error)', backgroundColor: 'var(--error-light)', border: '1px solid rgba(223,59,59,0.15)', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', fontWeight: 500, marginBottom: '20px' }}>
                      <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                      <span>You have not linked a UPI ID yet. Donors cannot pay until this is set up.</span>
                    </div>
                  )}

                  {settingsSuccess && (
                    <div style={{ padding: '12px', backgroundColor: 'var(--primary-light)', border: '1px solid rgba(0,135,90,0.3)', color: 'var(--primary)', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.85rem', fontWeight: 500 }}>
                      ✓ UPI settings saved. Your listings are now active for donations.
                    </div>
                  )}

                  {settingsError && (
                    <div style={{ padding: '12px', backgroundColor: 'var(--error-light)', border: '1px solid rgba(223,59,59,0.2)', color: 'var(--error)', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.85rem' }}>
                      {settingsError}
                    </div>
                  )}

                  <form onSubmit={handleSettingsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="upiId">UPI ID (VPA)</label>
                      <input
                        type="text"
                        id="upiId"
                        name="upiId"
                        required
                        placeholder="e.g. yourname@okaxis"
                        className="form-input"
                        defaultValue={user.upiId || ''}
                      />
                      <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                        Find this in GPay / PhonePe → Profile. Formats: name@okaxis, name@ybl, name@ibl
                      </span>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="upiName">Display Name (Account Holder)</label>
                      <input
                        type="text"
                        id="upiName"
                        name="upiName"
                        required
                        placeholder="e.g. Rajesh Kumar"
                        className="form-input"
                        defaultValue={user.upiName || ''}
                      />
                      <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                        Name shown to donors during UPI checkout screen.
                      </span>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ height: '44px', width: '160px' }} disabled={settingsLoading}>
                      {settingsLoading ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : 'Save Settings'}
                    </button>
                  </form>
                </div>
              )}
            </main>
          </div>
        </div>
      </section>
    </div>
  );
}
