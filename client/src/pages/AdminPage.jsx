import { useAuth } from '../context/AuthContext';
import Login from '../components/admin/Login';
import AdminLayout from '../components/admin/AdminLayout';
import '../styles/admin.css';

export default function AdminPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg-dark)', color: 'var(--color-cream)', fontFamily: 'var(--font-heading)', fontSize: '1.5rem'
      }}>
        Loading...
      </div>
    );
  }

  if (!user) return <Login />;
  return <AdminLayout />;
}
