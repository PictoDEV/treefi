import supabaseAdmin from "@/lib/supabase/admin";
import ListingsClient from "@/components/ListingsClient";

// Disable static caching for live database queries
export const revalidate = 0;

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
    userId: dbListing.user_id
  };
}

export default async function Home() {
  // Query all active listings from Supabase
  const { data, error } = await supabaseAdmin
    .from('listings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching listings from Supabase:", error);
  }

  const listings = (data || []).map(mapListing);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section style={{ 
        padding: '64px 0 56px 0',
        textAlign: 'center',
        backgroundColor: 'var(--bg-primary)'
      }}>
        <div className="container" style={{ maxWidth: '720px' }}>

          {/* Animated Tree Image with Branch Navigation */}
          <div style={{ position: 'relative', width: '260px', margin: '0 auto 16px auto' }}>
            {/* The tree illustration */}
            <style>{`
              @keyframes treefloat {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
              }
              .hero-tree-img {
                animation: treefloat 4s ease-in-out infinite;
              }
            `}</style>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero-tree.png"
              alt="A green tree representing TreeFi's mission"
              className="hero-tree-img"
              style={{ width: '260px', height: '260px', objectFit: 'contain', display: 'block', margin: '0 auto' }}
            />

            {/* Navigation pills floating around the tree */}
            <a href="#explore" style={{
              position: 'absolute',
              bottom: '40px',
              left: '-64px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 14px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem',
              fontWeight: 500,
              color: 'var(--text-muted)',
              textDecoration: 'none',
              transition: 'var(--transition)',
              whiteSpace: 'nowrap'
            }}>
              🌿 Explore spaces
            </a>

            <a href="#how-it-works" style={{
              position: 'absolute',
              top: '30px',
              right: '-72px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 14px',
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem',
              fontWeight: 500,
              color: 'var(--text-muted)',
              textDecoration: 'none',
              transition: 'var(--transition)',
              whiteSpace: 'nowrap'
            }}>
              💡 How it works
            </a>

            <a href="/dashboard" style={{
              position: 'absolute',
              bottom: '40px',
              right: '-80px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 14px',
              backgroundColor: 'var(--primary)',
              border: '1px solid var(--primary)',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.78rem',
              fontWeight: 500,
              color: '#fff',
              textDecoration: 'none',
              transition: 'var(--transition)',
              whiteSpace: 'nowrap'
            }}>
              🌱 Fundraiser login
            </a>
          </div>

          <h1 style={{ 
            fontSize: '2.5rem', 
            letterSpacing: '-0.03em', 
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: '14px',
            color: 'var(--text-main)'
          }}>
            Direct funding for local green spaces.
          </h1>

          <p style={{ 
            fontSize: '1rem', 
            color: 'var(--text-muted)', 
            maxWidth: '520px', 
            margin: '0 auto',
            lineHeight: 1.6
          }}>
            Back community gardens, tree nurseries, farms and urban parks across India. 100% of your support goes directly to the fundraiser's bank account via peer-to-peer UPI.
          </p>
        </div>
      </section>


      {/* 2. HOW IT WORKS (SPACIOUS & ROUNDED RECTANGLES) */}

      <section id="how-it-works" style={{ 
        padding: '80px 0', 
        borderTop: '1px solid var(--border)',
        backgroundColor: 'var(--bg-secondary)',
        textAlign: 'center'
      }}>
        <div className="container">
          <h2 style={{ 
            fontSize: '2rem', 
            fontWeight: 700, 
            letterSpacing: '-0.02em', 
            marginBottom: '12px',
            color: 'var(--text-main)'
          }}>
            How TreeFi Works
          </h2>
          <p style={{ 
            fontSize: '0.95rem', 
            color: 'var(--text-muted)', 
            maxWidth: '480px', 
            margin: '0 auto 48px auto',
            lineHeight: 1.5
          }}>
            A transparent, commission-free process designed to route 100% of the funds directly to ecological projects.
          </p>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '24px',
            textAlign: 'left'
          }}>
            {/* Step 1 */}
            <div className="card" style={{ 
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '32px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ 
                fontFamily: 'var(--font-title)', 
                fontSize: '2.5rem', 
                fontWeight: 800, 
                color: 'var(--primary)',
                opacity: 0.8,
                lineHeight: 1
              }}>
                01
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 650, marginBottom: '6px' }}>Link & List</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  Fundraisers describe their ecological project and register their UPI VPA (ID) in settings to enable direct bank deposits.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="card" style={{ 
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '32px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ 
                fontFamily: 'var(--font-title)', 
                fontSize: '2.5rem', 
                fontWeight: 800, 
                color: 'var(--primary)',
                opacity: 0.8,
                lineHeight: 1
              }}>
                02
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 650, marginBottom: '6px' }}>Scan & Pay</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  Donors choose their backing amount and scan the dynamic QR code on screen to send funds directly via GPay, PhonePe, or Paytm.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="card" style={{ 
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '32px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ 
                fontFamily: 'var(--font-title)', 
                fontSize: '2.5rem', 
                fontWeight: 800, 
                color: 'var(--primary)',
                opacity: 0.8,
                lineHeight: 1
              }}>
                03
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 650, marginBottom: '6px' }}>Report & Verify</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  Donors enter their transaction reference ID. Fundraisers review their bank details and verify receipt to update the campaign.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* 3. EXPLORE GRID SECTION */}
      <div id="explore" style={{ borderTop: '1px solid var(--border)', backgroundColor: 'var(--bg-primary)', scrollMarginTop: '64px' }}>
        <ListingsClient initialListings={listings} />
      </div>
    </div>
  );
}
