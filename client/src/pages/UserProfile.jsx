import { Flag } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import api from '../api';
import Comments from '../components/Comments';
import CreateTicket from '../components/CreateTicket';
import EditProfile from '../components/EditProfile';
import EditResume from '../components/EditResume';
import Notice from '../components/Notice';
import { Stars } from '../components/Stars';
import { useSession } from '../session';
import useApi from '../useApi';
import { formatDate, photoUrl, profilePath } from '../utils/format';

export default function UserProfile() {
  const { username } = useParams();
  const { user, setUser } = useSession();
  const navigate = useNavigate();
  const path = `/profiles/${encodeURIComponent(username)}`;
  const { data: profile, error, isLoading, setData: setProfile } = useApi(path);
  const [openForm, setOpenForm] = useState(null); // 'profile', 'resume', 'report' or null

  if (isLoading) return <Notice title="Loading…" />;
  if (error) return <Notice title={error} />;

  const isOwner = user?.username === profile.username;
  const photo = photoUrl(profile.username, isOwner ? user.photoVersion : 0);
  const closeForm = () => setOpenForm(null);

  function handleProfileSaved(savedUser) {
    closeForm();
    // The header shows the same photo, so both get the new version.
    setUser({ ...savedUser, photoVersion: (user.photoVersion ?? 0) + 1 });
    if (savedUser.username !== profile.username) {
      navigate(profilePath(savedUser.username), { replace: true });
    }
  }

  async function reloadRating() {
    const { rating } = await api.get(path);
    setProfile((old) => ({ ...old, rating }));
  }

  return (
    <>
      <section className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl bg-neutral-900 p-8 text-center">
        <img
          src={photo}
          alt=""
          className="size-28 rounded-full border-3 border-primary object-cover"
        />
        <h1 className="mt-4 break-all">{profile.username}</h1>
        <p className="text-neutral-400">Joined {formatDate(profile.createdAt)}</p>
        <div className="mt-2 flex items-center gap-2 text-neutral-300">
          {profile.rating > 0 ? (
            <>
              <Stars rating={profile.rating} /> {profile.rating.toFixed(1)}
            </>
          ) : (
            'No ratings yet'
          )}
        </div>

        {profile.resumeText && (
          <div className="mt-6 w-full text-left">
            <h2 className="text-lg font-bold text-primary">Resume</h2>
            <p className="mt-1 break-words whitespace-pre-wrap text-neutral-200">
              {profile.resumeText}
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {isOwner && (
            <>
              <button type="button" className="btn btn-green" onClick={() => setOpenForm('resume')}>
                {profile.resumeText ? 'Edit Resume' : 'Add Resume'}
              </button>
              <button type="button" className="btn btn-gray" onClick={() => setOpenForm('profile')}>
                Edit Profile
              </button>
            </>
          )}
          {user && !isOwner && (
            <button
              type="button"
              className="btn btn-small btn-gray"
              onClick={() => setOpenForm('report')}
            >
              <Flag size={16} aria-hidden /> Report
            </button>
          )}
        </div>
      </section>

      <Comments key={profile.username} username={profile.username} onChange={reloadRating} />

      {openForm === 'profile' && (
        <EditProfile
          username={profile.username}
          photo={photo}
          onClose={closeForm}
          onSaved={handleProfileSaved}
        />
      )}
      {openForm === 'resume' && (
        <EditResume
          resumeText={profile.resumeText}
          onClose={closeForm}
          onSaved={(resumeText) => {
            closeForm();
            setProfile((old) => ({ ...old, resumeText }));
          }}
        />
      )}
      {openForm === 'report' && (
        <CreateTicket subject={`Report: ${profile.username}`} onClose={closeForm} />
      )}
    </>
  );
}
