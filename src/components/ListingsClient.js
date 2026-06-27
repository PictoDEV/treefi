'use client';

import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Search } from 'lucide-react';

export default function ListingsClient({ initialListings }) {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('ALL');

  const types = ['ALL', 'FARM', 'GARDEN', 'NURSERY', 'PARK'];

  const filteredListings = initialListings.filter((listing) => {
    const matchesSearch = 
      listing.title.toLowerCase().includes(search.toLowerCase()) ||
      listing.location.toLowerCase().includes(search.toLowerCase()) ||
      listing.description.toLowerCase().includes(search.toLowerCase());

    const matchesType = selectedType === 'ALL' || listing.type === selectedType;

    return matchesSearch && matchesType;
  });

  return (
    <section style={{ padding: '40px 0' }}>
      <div className="container">
        {/* Filters and Search Bar */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '16px',
          marginBottom: '32px'
        }}>
          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: '4px', overflowX: 'auto' }}>
            {types.map((type) => (
              <button
                key={type}
                className={`btn ${selectedType === type ? 'btn-primary' : 'btn-outline'}`}
                style={{ 
                  padding: '6px 12px', 
                  fontSize: '0.8rem',
                  borderRadius: 'var(--radius-sm)'
                }}
                onClick={() => setSelectedType(type)}
              >
                {type.charAt(0) + type.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '280px' }}>
            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search space..."
              className="form-input"
              style={{ paddingLeft: '32px', fontSize: '0.85rem' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Listings Grid */}
        {filteredListings.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '24px'
          }}>
            {filteredListings.map((listing) => {
              const progressPercent = Math.min(
                Math.round((listing.currentFunding / listing.fundingGoal) * 100),
                100
              );
              
              return (
                <Link key={listing.id} href={`/listings/${listing.id}`}>
                  <div className="card card-hover" style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    height: '100%', 
                    padding: '0', 
                    overflow: 'hidden',
                    cursor: 'pointer'
                  }}>
                    {/* Thumbnail Image */}
                    <div style={{ position: 'relative', width: '100%', height: '180px', backgroundColor: 'var(--bg-secondary)' }}>
                      {listing.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img 
                          src={listing.imageUrl} 
                          alt={listing.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div className="flex-center" style={{ width: '100%', height: '100%', color: 'var(--text-muted)' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>{listing.type}</span>
                        </div>
                      )}
                      
                      <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
                        <span className="badge badge-green" style={{ textTransform: 'lowercase', backgroundColor: 'var(--bg-primary)' }}>
                          {listing.type.toLowerCase()}
                        </span>
                      </div>
                    </div>

                    {/* Card Description */}
                    <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                        <MapPin size={12} />
                        <span>{listing.location}</span>
                      </div>

                      <h3 style={{ fontSize: '1.15rem', marginBottom: '8px', fontWeight: 650 }}>{listing.title}</h3>
                      
                      <p style={{ 
                        fontSize: '0.85rem', 
                        color: 'var(--text-muted)', 
                        marginBottom: '16px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        flex: 1
                      }}>
                        {listing.description}
                      </p>

                      {/* Progress bar */}
                      <div style={{ marginTop: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 500, marginBottom: '4px' }}>
                          <span>₹{listing.currentFunding.toLocaleString('en-IN')} raised</span>
                          <span>{progressPercent}%</span>
                        </div>
                        
                        <div className="progress-container">
                          <div className="progress-bar" style={{ width: `${progressPercent}%` }} />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                          <span>Goal: ₹{listing.fundingGoal.toLocaleString('en-IN')}</span>
                        </div>

                        <div style={{ 
                          color: 'var(--text-main)', 
                          fontWeight: 600, 
                          display: 'inline-flex', 
                          alignItems: 'center', 
                          gap: '4px', 
                          fontSize: '0.85rem',
                          paddingTop: '4px' 
                        }}>
                          <span>Support space</span>
                          <span>&rarr;</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="card flex-center" style={{ padding: '48px 24px', flexDirection: 'column', gap: '12px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.15rem' }}>No spaces found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '300px' }}>
              We could not find any active spaces matching your parameters.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
