import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { ThemeToggle } from '../context/ThemeContext';
import { limitsFor } from '../lib/plans';

export default function BillingPage() {
  const { user, isLoaded } = useUser();
  const plan = isLoaded && user ? ((user.publicMetadata as any)?.plan as string || 'free') : 'free';
  const auditCount = isLoaded && user ? ((user.publicMetadata as any)?.audit_count as number || 0) : 0;
  const fixCount = isLoaded && user ? ((user.publicMetadata as any)?.fix_count as number || 0) : 0;

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [proCheckoutUrl, setProCheckoutUrl] = useState('');
  const [agencyCheckoutUrl, setAgencyCheckoutUrl] = useState('');

  useEffect(() => {
    if (isLoaded && user) {
      // Reload user data to ensure latest metadata from Clerk is active
      user.reload().catch(() => {});

      const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://gravityrank-backend.onrender.com';
      const emailParam = user.primaryEmailAddress?.emailAddress ? `&email=${encodeURIComponent(user.primaryEmailAddress.emailAddress)}` : '';
      const returnUrlParam = `&return_url=${encodeURIComponent(`${window.location.origin}/dashboard/billing?payment=success`)}`;
      
      fetch(`${API_URL}/api/payments/dodo/checkout-url?user_id=${user.id}${emailParam}${returnUrlParam}&plan=pro`)
        .then(res => res.json())
        .then(data => { if (data?.checkout_url) setProCheckoutUrl(data.checkout_url); })
        .catch(err => console.error("Failed to load Pro checkout URL", err));

      fetch(`${API_URL}/api/payments/dodo/checkout-url?user_id=${user.id}${emailParam}${returnUrlParam}&plan=agency`)
        .then(res => res.json())
        .then(data => { if (data?.checkout_url) setAgencyCheckoutUrl(data.checkout_url); })
        .catch(err => console.error("Failed to load Agency checkout URL", err));
    }
  }, [isLoaded, user]);

  const planLimits = limitsFor(plan);
  const maxAudits = planLimits.auditsPerMonth ?? 999;
  const auditPercent = planLimits.auditsPerMonth === null ? 100 : Math.min(100, Math.round((auditCount / maxAudits) * 100));

  const maxFixes = planLimits.fixesPerMonth ?? 999;
  const fixPercent = maxFixes > 0 ? Math.min(100, Math.round((fixCount / maxFixes) * 100)) : 0;

  // Active plan labels
  const planDisplayName = 
    plan === 'agency' 
      ? 'Agency — Business Plan' 
      : plan === 'pro' 
      ? 'Pro — Satellite Plan' 
      : 'Discover — Free';

  const planDisplayPrice = 
    plan === 'agency' 
      ? (billingCycle === 'annual' ? '$56.75 / month (billed annually)' : '$71 / month')
      : plan === 'pro' 
      ? (billingCycle === 'annual' ? '$14.33 / month (billed annually)' : '$18 / month')
      : '$0 / month';

  const proPriceText = billingCycle === 'annual' ? '$14.33' : '$18';
  const agencyPriceText = billingCycle === 'annual' ? '$56.75' : '$71';

  return (
    <div className="billing-wrap animate-page-in">
      {/* Header with Title & Theme Switcher */}
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <p className="billing-eyebrow">Billing</p>
          <h1 className="billing-h1">Plan &amp; usage</h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle showLabel={true} />
        </div>
      </div>

      <p className="billing-sub">
        Track this month's audit allowance and compare what each plan unlocks.
      </p>

      {/* Usage summary card */}
      <div className="billing-usage-card">
        <div className="billing-usage-top">
          <div>
            <div className="billing-plan-name-row">
              <span className="billing-plan-name">{planDisplayName}</span>
              <span className="billing-badge">Current plan</span>
            </div>
            <div className="billing-price-tag">{planDisplayPrice}</div>
          </div>
          <div className="billing-toggle-group">
            <button 
              type="button" 
              className={billingCycle === 'monthly' ? 'active' : ''}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </button>
            <button 
              type="button" 
              className={billingCycle === 'annual' ? 'active' : ''}
              onClick={() => setBillingCycle('annual')}
            >
              Annual <span className="billing-save-chip">Save 20%</span>
            </button>
          </div>
        </div>

        <div className="billing-usage-rows">
          {/* Domain audits progress row */}
          <div className="billing-usage-row">
            <div className="billing-usage-row-top">
              <span className="label">Domain audits this month</span>
              <span className="value">
                {plan === 'agency' ? 'Unlimited Domains' : `${auditCount} / ${maxAudits} used`}
              </span>
            </div>
            <div className="billing-bar-track">
              <div 
                className="billing-bar-fill" 
                style={{ width: `${plan === 'agency' ? 100 : auditPercent}%` }}
              />
            </div>
          </div>

          {/* AI Fix Generator progress row - Only displayed for paid plans */}
          {plan !== 'free' && (
            <div className="billing-usage-row">
              <div className="billing-usage-row-top">
                <span className="label">AI Fix Generator</span>
                <span className="value">
                  {plan === 'agency' 
                    ? 'Unlimited fixes'
                    : `${fixCount} / 15 used`}
                </span>
              </div>
              <div className="billing-bar-track">
                <div 
                  className="billing-bar-fill" 
                  style={{ width: `${plan === 'agency' ? 100 : fixPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Comparison table */}
      <div className="billing-compare-wrap" id="compare-section">
        <table className="billing-table">
          <thead>
            <tr>
              <th></th>
              {/* Discover Column */}
              <th className={`plan-col ${plan === 'free' ? 'current' : ''}`}>
                <div className="billing-col-plan-name">Discover</div>
                <div className="billing-col-plan-price">$0</div>
                <div className="billing-col-plan-sub">Good for a first look</div>
                {plan === 'free' ? (
                  <button className="billing-col-cta current" disabled>Current plan</button>
                ) : (
                  <button className="billing-col-cta" disabled>Free Tier</button>
                )}
              </th>

              {/* Pro Column */}
              <th id="pro-column" className={`plan-col ${plan === 'pro' ? 'current' : ''}`}>
                <div className="billing-col-plan-name">Pro</div>
                <div className="billing-col-plan-price">
                  {proPriceText}<span>/mo</span>
                </div>
                <div className="billing-col-plan-sub">For solo founders &amp; freelancers</div>
                {plan === 'pro' ? (
                  <button className="billing-col-cta current" disabled>Current plan</button>
                ) : plan === 'agency' ? (
                  <button className="billing-col-cta" disabled>Included in Agency</button>
                ) : (
                  <a 
                    href={proCheckoutUrl || '#'} 
                    className="billing-col-cta primary"
                    onClick={(e) => {
                      if (!proCheckoutUrl) {
                        e.preventDefault();
                        alert("Checkout is initializing. Please try again in a moment.");
                      }
                    }}
                  >
                    Upgrade to Pro
                  </a>
                )}
              </th>

              {/* Agency Column */}
              <th className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>
                <div className="billing-col-plan-name">Agency</div>
                <div className="billing-col-plan-price">
                  {agencyPriceText}<span>/mo</span>
                </div>
                <div className="billing-col-plan-sub">For teams running client sites</div>
                {plan === 'agency' ? (
                  <button className="billing-col-cta current" disabled>Current plan</button>
                ) : (
                  <a 
                    href={agencyCheckoutUrl || '#'} 
                    className="billing-col-cta"
                    onClick={(e) => {
                      if (!agencyCheckoutUrl) {
                        e.preventDefault();
                        alert("Checkout is initializing. Please try again in a moment.");
                      }
                    }}
                  >
                    Upgrade to Agency
                  </a>
                )}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="feature-label">Domains tracked</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''} billing-cell-mono`}>1</td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''} billing-cell-mono`}>10</td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''} billing-cell-mono`}>15+</td>
            </tr>
            <tr>
              <td className="feature-label">AI engines tracked</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''} billing-cell-mono`}>1 of 4</td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''} billing-cell-mono`}>4 of 4</td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''} billing-cell-mono`}>4 of 4</td>
            </tr>
            <tr>
              <td className="feature-label">Refresh frequency</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''}`}>Weekly</td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''}`}>Daily</td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>Daily</td>
            </tr>
            <tr>
              <td className="feature-label">Priority Action Queue</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''}`}>Top 3 issues</td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''}`}>Full queue</td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>Full queue</td>
            </tr>
            <tr>
              <td className="feature-label">AI Fix Generator</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''}`}>
                <span className="billing-dash">—</span>
              </td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''} billing-cell-mono`}>
                15 / mo
              </td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>
                Unlimited
              </td>
            </tr>
            <tr>
              <td className="feature-label">Competitor comparison</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''}`}>
                <span className="billing-dash">—</span>
              </td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''} billing-cell-mono`}>
                2 competitors
              </td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>
                Unlimited
              </td>
            </tr>
            <tr>
              <td className="feature-label">Reports</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''}`}>Watermarked</td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''}`}>Clean PDF export</td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>White-labeled</td>
            </tr>
            <tr>
              <td className="feature-label">CLI / API access</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''}`}>
                <span className="billing-dash">—</span>
              </td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''}`}>
                <span className="billing-dash">—</span>
              </td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>
                <span className="billing-check">Included</span>
              </td>
            </tr>
            <tr>
              <td className="feature-label">Support</td>
              <td className={`plan-col ${plan === 'free' ? 'current' : ''}`}>Community</td>
              <td className={`plan-col ${plan === 'pro' ? 'current' : ''}`}>Email</td>
              <td className={`plan-col ${plan === 'agency' ? 'current' : ''}`}>Priority, 24/7</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Security footer note */}
      <div className="billing-footer-note">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L4 6V11C4 16 7.5 20.5 12 22C16.5 20.5 20 16 20 11V6L12 2Z" stroke="currentColor" strokeWidth="1.6"/>
        </svg>
        <span>
          Invoicing and payments are handled securely with 256-bit SSL encryption. You can cancel or change plans anytime — changes apply from your next billing date.
        </span>
      </div>
    </div>
  );
}
