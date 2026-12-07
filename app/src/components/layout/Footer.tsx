import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Api } from '../../api/generated/api';
import { useAppDispatch, useAppSelector } from '../../store';
import { signedOut } from '../../store/authSlice';

const authApi = new Api().api;

type NavLink = {
  to: string;
  label: string;
};

export default function Footer({ links = [] }: { links?: NavLink[] }) {
  const dispatch = useAppDispatch();
  const authenticated = useAppSelector((state) => state.auth.status === 'authenticated');
  const [pending, setPending] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);

  async function handleLogout() {
    if (pending) return;
    setPending(true);
    setLogoutFailed(false);

    try {
      await authApi.logoutApiAuthLogoutPost();
      dispatch(signedOut());
    } catch {
      setLogoutFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <footer className="footer">
      <div className="container">
        {logoutFailed && <p className="logout-error" role="alert">Не удалось выйти. Попробуйте ещё раз.</p>}
        <nav className="navigation">
          {links.map(({ to, label }) => (
            <Link key={label} to={to}>{label}</Link>
          ))}
          {authenticated ? (
            <button type="button" onClick={handleLogout} disabled={pending}>
              {pending ? 'Выход…' : 'Выход'}
            </button>
          ) : (
            <Link to="/login">Вход</Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
