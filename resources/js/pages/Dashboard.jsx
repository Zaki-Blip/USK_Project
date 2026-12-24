import { useApp } from '../context/AppContext.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import PesertaDashboard from './PesertaDashboard.jsx';

export default function Dashboard() {
    const { account } = useApp();
    if (!account) return null;
    return account.role === 'admin' ? <AdminDashboard /> : <PesertaDashboard />;
}
