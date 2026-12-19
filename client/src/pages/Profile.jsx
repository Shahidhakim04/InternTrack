import { Mail, ShieldCheck, UserRound } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/useAuth';

export default function Profile() {
  const { user } = useAuth();
  const displayName = user?.name || 'InternTrack member';
  const displayEmail = user?.email || 'Not provided';

  return (
    <DashboardLayout title="Profile">
      <section className="page-intro-row">
        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h2>A little about you.</h2>
          <p>Your account information from InternTrack.</p>
        </div>
      </section>
      <section className="profile-grid">
        <article className="panel profile-card">
          <div className="profile-identity">
            <span className="profile-avatar" aria-hidden="true">{displayName.charAt(0).toUpperCase()}</span>
            <div>
              <p className="eyebrow">PROFILE</p>
              <h2>{displayName}</h2>
              <p>InternTrack member</p>
            </div>
          </div>
          <div className="profile-detail-list">
            <div className="profile-detail">
              <span className="profile-detail-icon"><UserRound size={17} aria-hidden="true" /></span>
              <div><span className="detail-label">Full name</span><strong>{displayName}</strong></div>
            </div>
            <div className="profile-detail">
              <span className="profile-detail-icon"><Mail size={17} aria-hidden="true" /></span>
              <div><span className="detail-label">Email address</span><strong>{displayEmail}</strong></div>
            </div>
          </div>
        </article>
        <aside className="panel profile-info-card">
          <span className="profile-info-icon"><ShieldCheck size={20} aria-hidden="true" /></span>
          <p className="eyebrow">ACCOUNT SECURITY</p>
          <h2>Your account is connected.</h2>
          <p>Your profile is loaded from the server. Your authenticated session is held in a secure, HttpOnly cookie.</p>
        </aside>
      </section>
    </DashboardLayout>
  );
}
