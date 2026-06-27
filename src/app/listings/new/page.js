'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Image as ImageIcon, UploadCloud, Sprout, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { createListing } from '@/app/actions';

export default function NewListing() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const router = useRouter();

  // Instant local file preview for premium UX
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.target);
    
    const result = await createListing(formData);
    setLoading(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'Something went wrong. Please check your input.');
    }
  };

  return (
    <div className="container" style={{ padding: '48px 24px', maxWidth: '680px' }}>
      {/* Back button */}
      <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>
        <ArrowLeft size={16} />
        <span>Back to Explore</span>
      </Link>

      <div className="card fade-in" style={{ padding: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
          <div className="flex-center" style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Sprout size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>List Your Green Space</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Share your ecological goals and raise direct funding.</p>
          </div>
        </div>

        {error && (
          <div style={{ 
            padding: '16px', 
            backgroundColor: 'var(--error-light)', 
            border: '1px solid var(--error)', 
            color: 'var(--error)', 
            borderRadius: 'var(--radius-sm)', 
            marginBottom: '24px',
            fontSize: '0.9rem' 
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="title">Space Name</label>
            <input 
              type="text" 
              id="title" 
              name="title" 
              required 
              placeholder="e.g. Indiranagar Community Garden" 
              className="form-input" 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="type">Type of Space</label>
              <select id="type" name="type" className="form-select" required>
                <option value="GARDEN">Community Garden</option>
                <option value="FARM">Green Farm</option>
                <option value="NURSERY">Tree Nursery</option>
                <option value="PARK">Public Park</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fundingGoal">Funding Goal (₹)</label>
              <input 
                type="number" 
                id="fundingGoal" 
                name="fundingGoal" 
                required 
                min="100" 
                placeholder="e.g. 50000" 
                className="form-input" 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="location">Location</label>
            <input 
              type="text" 
              id="location" 
              name="location" 
              required 
              placeholder="e.g. Indiranagar, Bengaluru" 
              className="form-input" 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Description & Goals</label>
            <textarea 
              id="description" 
              name="description" 
              required 
              rows="5" 
              placeholder="Describe your green space. What will this funding purchase? (e.g. soil amendments, native tree saplings, tools, water conservation tanks)" 
              className="form-textarea" 
            />
          </div>

          {/* Image Upload Area with Preview */}
          <div className="form-group">
            <span className="form-label">Cover Image</span>
            <div style={{ 
              border: '2px dashed var(--border)', 
              borderRadius: 'var(--radius-md)', 
              padding: '24px', 
              textAlign: 'center',
              backgroundColor: 'var(--bg-secondary)',
              position: 'relative',
              cursor: 'pointer',
              overflow: 'hidden',
              minHeight: '160px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {imagePreview ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', top: 0, left: 0 }}
                  />
                  <div style={{ 
                    position: 'absolute', 
                    bottom: '12px', 
                    right: '12px', 
                    backgroundColor: 'rgba(20, 35, 26, 0.7)', 
                    color: 'white', 
                    padding: '6px 12px', 
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    backdropFilter: 'blur(4px)'
                  }}>
                    Change Image
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                  <UploadCloud size={32} style={{ color: 'var(--primary)' }} />
                  <div>
                    <span style={{ fontWeight: 600, color: 'var(--primary)' }}>Click to upload</span> or drag and drop
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PNG, JPG or JPEG (Max 5MB)</span>
                </div>
              )}
              <input 
                type="file" 
                id="image" 
                name="image" 
                accept="image/*" 
                onChange={handleImageChange}
                style={{ position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, opacity: 0, cursor: 'pointer' }} 
              />
            </div>
          </div>

          {/* Social Media Handles */}
          <div style={{ 
            borderTop: '1px solid var(--border)', 
            paddingTop: '20px', 
            marginTop: '10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-main)' }}>Social Links (Optional)</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '-8px' }}>
              Link your social channels so donors can verify and follow your updates.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="facebookUrl">Facebook Link</label>
                <input 
                  type="url" 
                  id="facebookUrl" 
                  name="facebookUrl" 
                  placeholder="https://facebook.com/yourpage" 
                  className="form-input" 
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="instagramUrl">Instagram Link</label>
                <input 
                  type="url" 
                  id="instagramUrl" 
                  name="instagramUrl" 
                  placeholder="https://instagram.com/yourhandle" 
                  className="form-input" 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="youtubeUrl">YouTube Channel Link</label>
              <input 
                type="url" 
                id="youtubeUrl" 
                name="youtubeUrl" 
                placeholder="https://youtube.com/@yourchannel" 
                className="form-input" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', height: '48px', marginTop: '12px' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Publishing Space...</span>
              </>
            ) : (
              <span>Publish Green Space</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
