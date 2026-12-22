import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

const AdminDashboard = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900">Admin Console — {user?.name}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Leave request filters and approve/reject controls will be added next.
        </p>
      </main>
    </div>
  );
};

export default AdminDashboard;
