import supabaseAdmin from "@/lib/supabase/admin";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Tag, Calendar, User, Clock, Check } from "lucide-react";
import DonationClientSection from "@/components/DonationClientSection";

// Disable static caching for live database query updates
export const revalidate = 0;

function mapUser(dbUser) {
  if (!dbUser) return null;
  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    upiId: dbUser.upi_id,
    upiName: dbUser.upi_name,
    createdAt: dbUser.created_at,
    updatedAt: dbUser.updated_at
  };
}

function mapListing(dbListing) {
  if (!dbListing) return null;
  return {
    id: dbListing.id,
    title: dbListing.title,
    description: dbListing.description,
    type: dbListing.type,
    location: dbListing.location,
    imageUrl: dbListing.image_url,
    fundingGoal: dbListing.funding_goal,
    currentFunding: dbListing.current_funding,
    createdAt: dbListing.created_at,
    updatedAt: dbListing.updated_at,
    facebookUrl: dbListing.facebook_url,
    instagramUrl: dbListing.instagram_url,
    youtubeUrl: dbListing.youtube_url,
    userId: dbListing.user_id,
    user: mapUser(dbListing.users)
  };
}

function mapContribution(dbContribution) {
  if (!dbContribution) return null;
  return {
    id: dbContribution.id,
    amount: dbContribution.amount,
    donorName: dbContribution.donor_name,
    donorEmail: dbContribution.donor_email,
    transactionRef: dbContribution.transaction_ref,
    status: dbContribution.status,
    createdAt: dbContribution.created_at,
    listingId: dbContribution.listing_id,
    donorId: dbContribution.donor_id
  };
}

export default async function ListingDetails({ params }) {
  // Await the params for dynamic route parameters (required in Next.js 15/16)
  const resolvedParams = await params;
  const { id } = resolvedParams;

  // 1. Fetch listing details and owner info
  const { data: dbListing, error: listingError } = await supabaseAdmin
    .from('listings')
    .select('*, users(*)')
    .eq('id', id)
    .maybeSingle();

  if (listingError || !dbListing) {
    return notFound();
  }

  const listing = mapListing(dbListing);

  // 2. Fetch recent contributions
  const { data: dbContributions, error: contribsError } = await supabaseAdmin
    .from('contributions')
    .select('*')
    .eq('listing_id', id)
    .order('created_at', { ascending: false });

  const contributions = (dbContributions || []).map(mapContribution);

  const progressPercent = Math.min(
    Math.round((listing.currentFunding / listing.fundingGoal) * 100),
    100
  );

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {/* Back button */}
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '32px', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} />
        <span>Back to Explore</span>
      </Link>

      {/* Main Header Card */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '40px',
          alignItems: 'start',
        }} className="responsive-listing-grid">
          
          {/* Left Column: Details & Images */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Title & Meta Info */}
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <span className="badge badge-green">{listing.type.toLowerCase()}</span>
                <span style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '4px', 
                  fontSize: '0.85rem', 
                  color: 'var(--text-muted)' 
                }}>
                  <MapPin size={14} />
                  {listing.location}
                </span>
              </div>
              
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px' }}>{listing.title}</h1>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <User size={16} />
                  <span>Created by <strong>{listing.user?.name || 'Anonymous Fundraiser'}</strong></span>
                </div>
                <span>•</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={16} />
                  <span>Listed on {new Date(listing.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </div>
              </div>
            </div>

            {/* Listing Cover Image */}
            <div style={{ 
              width: '100%', 
              height: '420px', 
              borderRadius: 'var(--radius-lg)', 
              overflow: 'hidden', 
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              {listing.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={listing.imageUrl} 
                  alt={listing.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div className="flex-center" style={{ width: '100%', height: '100%', flexDirection: 'column', gap: '12px', color: 'var(--primary)' }}>
                  <Tag size={48} />
                  <span style={{ fontWeight: 600 }}>{listing.type}</span>
                </div>
              )}
            </div>

            {/* Description Card */}
            <div className="card" style={{ padding: '32px' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '16px', fontFamily: 'var(--font-title)' }}>About this Green Initiative</h2>
              <div style={{ 
                color: 'var(--text-muted)', 
                lineHeight: 1.7, 
                fontSize: '1rem',
                whiteSpace: 'pre-wrap'
              }}>
                {listing.description}
              </div>
            </div>

            {/* Social Media Links */}
            {(listing.facebookUrl || listing.instagramUrl || listing.youtubeUrl) && (
              <div className="card" style={{ padding: '24px 32px' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '16px', fontFamily: 'var(--font-title)' }}>Connect & Follow</h2>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  {listing.facebookUrl && (
                    <a 
                      href={listing.facebookUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-outline" 
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', textDecoration: 'none', borderRadius: 'var(--radius-md)' }}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#1877F2' }}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
                      <span style={{ fontWeight: 500 }}>Facebook</span>
                    </a>
                  )}
                  {listing.instagramUrl && (
                    <a 
                      href={listing.instagramUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-outline" 
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', textDecoration: 'none', borderRadius: 'var(--radius-md)' }}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#E4405F' }}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                      <span style={{ fontWeight: 500 }}>Instagram</span>
                    </a>
                  )}
                  {listing.youtubeUrl && (
                    <a 
                      href={listing.youtubeUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="btn btn-outline" 
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', textDecoration: 'none', borderRadius: 'var(--radius-md)' }}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#FF0000' }}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
                      <span style={{ fontWeight: 500 }}>YouTube</span>
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Contribution History Ledger */}
            <div className="card" style={{ padding: '32px' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', fontFamily: 'var(--font-title)' }}>Contribution History</h2>
              
              {contributions.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {contributions.map((c) => (
                    <div 
                      key={c.id} 
                      style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        padding: '16px',
                        backgroundColor: c.status === 'PENDING' ? 'var(--bg-primary)' : 'var(--bg-secondary)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="flex-center" style={{ 
                          width: '40px', 
                          height: '40px', 
                          borderRadius: 'var(--radius-full)', 
                          backgroundColor: c.status === 'PENDING' ? 'var(--border)' : 'var(--primary-light)', 
                          color: c.status === 'PENDING' ? 'var(--text-muted)' : 'var(--primary)' 
                        }}>
                          {c.status === 'PENDING' ? <Clock size={16} /> : <Check size={16} />}
                        </div>
                        <div>
                          <strong style={{ fontSize: '0.95rem', color: 'var(--text-main)' }}>{c.donorName}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {new Date(c.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} • UPI Ref: {c.transactionRef}
                          </div>
                        </div>
                      </div>
                      
                      <div style={{ textAlign: 'right' }}>
                        <strong style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>₹{c.amount.toLocaleString('en-IN')}</strong>
                        <div style={{ fontSize: '0.7rem', fontWeight: 600, color: c.status === 'PENDING' ? 'var(--text-muted)' : 'var(--primary)' }}>
                          {c.status === 'PENDING' ? 'VERIFYING' : 'VERIFIED'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  No donations reported yet. Be the first to back this green space!
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Donation Form & Goal Tracker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            
            {/* Goal Card */}
            <div className="card" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>
                  ₹{listing.currentFunding.toLocaleString('en-IN')}
                </span>
                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  raised of ₹{listing.fundingGoal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="progress-container" style={{ height: '10px' }}>
                <div className="progress-bar" style={{ width: `${progressPercent}%` }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>{progressPercent}% Complete</span>
                <span>{contributions.filter(c => c.status === 'VERIFIED').length} supporters</span>
              </div>
            </div>

            {/* Donation Sidebar Client Section */}
            <DonationClientSection listing={listing} />
          </div>

        </div>
      </div>
    </div>
  );
}
