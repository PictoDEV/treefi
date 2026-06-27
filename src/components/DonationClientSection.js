'use client';

import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Heart, ArrowRight, CheckCircle, Smartphone, Monitor, Info, Loader2 } from 'lucide-react';
import { submitContribution } from '@/app/actions';

export default function DonationClientSection({ listing }) {
  const [step, setStep] = useState('select'); // 'select', 'pay', 'done'
  const [amount, setAmount] = useState('500');
  const [customAmount, setCustomAmount] = useState('');
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [transactionRef, setTransactionRef] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const finalAmount = amount === 'custom' ? customAmount : amount;

  // Generate UPI Deep Link / QR payload
  const upiUrl = listing.user?.upiId
    ? `upi://pay?pa=${listing.user.upiId}&pn=${encodeURIComponent(listing.user.upiName || 'TreeFi Fundraiser')}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent(`TreeFi - ${listing.title.substring(0, 20)}`)}`
    : '';

  const handleStartPayment = (e) => {
    e.preventDefault();
    const parsed = parseFloat(finalAmount);
    if (isNaN(parsed) || parsed <= 0) {
      setError('Please enter a valid donation amount.');
      return;
    }
    if (!donorName.trim()) {
      setError('Please enter your name.');
      return;
    }
    setError('');
    setStep('pay');
  };

  // After scanning & paying, donor clicks "I have paid"
  // They enter their UTR just as a reference record — no approval needed.
  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!transactionRef.trim()) {
      setError('Please enter your UPI Transaction Reference number.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await submitContribution({
      listingId: listing.id,
      amountStr: finalAmount,
      donorName,
      donorEmail,
      transactionRef
    });

    setLoading(false);

    if (result.success) {
      setStep('done');
    } else {
      setError(result.error || 'Something went wrong. Please try again.');
    }
  };

  // If fundraiser hasn't set up UPI yet
  if (!listing.user?.upiId) {
    return (
      <div className="card" style={{ border: '1px solid var(--border)', position: 'sticky', top: '100px' }}>
        <div style={{ display: 'flex', gap: '10px', color: 'var(--primary)', marginBottom: '12px' }}>
          <Info size={20} />
          <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Payments not yet configured</h3>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          The fundraiser has not linked their UPI ID yet. Please check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ position: 'sticky', top: '100px' }}>
      {/* STEP 1 — SELECT AMOUNT */}
      {step === 'select' && (
        <form onSubmit={handleStartPayment} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)' }}>
            <Heart size={18} fill="var(--primary)" />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Support this Space</h3>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
            100% goes directly to <strong style={{ color: 'var(--text-main)' }}>{listing.user.upiName}</strong>'s bank account. TreeFi charges no fees.
          </p>

          {error && <p style={{ fontSize: '0.8rem', color: 'var(--error)' }}>{error}</p>}

          {/* Quick amount pills */}
          <div className="form-group">
            <span className="form-label">Amount</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {['200', '500', '2000'].map((val) => (
                <button
                  type="button"
                  key={val}
                  className={`btn ${amount === val ? 'btn-primary' : 'btn-outline'}`}
                  style={{ padding: '9px 0', fontSize: '0.85rem' }}
                  onClick={() => { setAmount(val); setError(''); }}
                >
                  ₹{val}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`btn ${amount === 'custom' ? 'btn-primary' : 'btn-outline'}`}
              style={{ width: '100%', marginTop: '8px', padding: '9px 0', fontSize: '0.85rem' }}
              onClick={() => { setAmount('custom'); setError(''); }}
            >
              Custom Amount
            </button>
            {amount === 'custom' && (
              <div style={{ position: 'relative', marginTop: '8px' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>₹</span>
                <input
                  type="number"
                  placeholder="Enter amount"
                  className="form-input"
                  style={{ paddingLeft: '28px' }}
                  min="1"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="donorName">Your Name</label>
            <input
              type="text"
              id="donorName"
              placeholder="e.g. Aarav Sharma"
              className="form-input"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="donorEmail">Email (optional)</label>
            <input
              type="email"
              id="donorEmail"
              placeholder="aarav@gmail.com"
              className="form-input"
              value={donorEmail}
              onChange={(e) => setDonorEmail(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', height: '46px' }}>
            <span>Continue to Pay ₹{parseInt(finalAmount || 0).toLocaleString('en-IN')}</span>
            <ArrowRight size={16} />
          </button>
        </form>
      )}

      {/* STEP 2 — SCAN & PAY */}
      {step === 'pay' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', marginBottom: '4px' }}>Scan & Pay via UPI</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Paying <strong style={{ color: 'var(--text-main)' }}>₹{parseInt(finalAmount).toLocaleString('en-IN')}</strong> to {listing.user.upiName}
            </p>
          </div>

          {error && <p style={{ fontSize: '0.8rem', color: 'var(--error)' }}>{error}</p>}

          {/* QR Code */}
          <div style={{ textAlign: 'center' }}>
            <div className="flex-center" style={{
              backgroundColor: '#fff',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              display: 'inline-flex',
              marginBottom: '8px'
            }}>
              <QRCodeSVG value={upiUrl} size={176} level="M" fgColor="#111111" includeMargin={false} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <Monitor size={13} />
              <span>Scan with GPay, PhonePe, Paytm, or BHIM</span>
            </div>
          </div>

          {/* Mobile deep link */}
          <div>
            <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px' }}>— or —</div>
            <a href={upiUrl}>
              <button className="btn btn-secondary" style={{ width: '100%' }}>
                <Smartphone size={15} />
                <span>Open in UPI App</span>
              </button>
            </a>
          </div>

          {/* After paying — enter UTR as receipt reference */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '18px' }}>
            <p style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px' }}>After paying, enter your Transaction ID</p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px', lineHeight: 1.4 }}>
              Found in your bank app under payment history. This confirms your donation and instantly updates the goal.
            </p>

            <form onSubmit={handleConfirmPayment} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input
                type="text"
                placeholder="UPI Transaction ID / UTR (e.g. 306012345678)"
                className="form-input"
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setStep('select')}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={loading}>
                  {loading ? <><Loader2 size={15} className="animate-spin" /> Saving...</> : 'I have paid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STEP 3 — DONE */}
      {step === 'done' && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px', padding: '8px 0' }}>
          <div className="flex-center" style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <CheckCircle size={32} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>Thank you, {donorName}!</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
              Your donation of <strong>₹{parseInt(finalAmount).toLocaleString('en-IN')}</strong> has been recorded and the goal has been updated.
            </p>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', backgroundColor: 'var(--bg-secondary)', padding: '10px 14px', borderRadius: 'var(--radius-md)', lineHeight: 1.4 }}>
            Ref: <strong>{transactionRef}</strong>
          </div>
          <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => { setStep('select'); setTransactionRef(''); }}>
            Donate Again
          </button>
        </div>
      )}
    </div>
  );
}
