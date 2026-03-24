import React from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { LogOut, User as UserIcon, Shield, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background text-text font-sans">
      <nav className="bg-surface/80 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="text-primary" />
              <span className="font-bold text-xl tracking-tight">AppDashboard</span>
            </div>
            <div className="flex items-center gap-4">
              {user?.role === 'admin' && (
                <Link to="/admin" className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1">
                  <Shield size={16} /> <span className="hidden sm:inline">Admin Panel</span>
                </Link>
              )}
              <div className="flex items-center gap-2 bg-slate-800/80 rounded-full py-1.5 px-3 border border-slate-700">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold uppercase shrink-0">
                  {user?.name?.charAt(0)}
                </div>
                <span className="text-sm text-slate-300 font-medium hidden sm:inline">{user?.name?.split(' ')[0]}</span>
              </div>
              <button 
                onClick={logout}
                className="text-slate-400 hover:text-red-400 transition-colors bg-slate-800 hover:bg-slate-700 p-2 rounded-lg"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface rounded-2xl shadow-xl overflow-hidden border border-slate-700/50 divide-y divide-slate-700/50"
        >
          <div className="p-8 sm:px-10">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Welcome back, {user?.name}!
            </h1>
            <p className="mt-2 text-slate-400">Here is your account overview and status.</p>
          </div>
          
          <div className="px-8 py-6 sm:px-10 bg-slate-900/30">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-slate-500 flex items-center gap-2">
                  <UserIcon size={16} /> Full Name
                </dt>
                <dd className="mt-1 text-lg text-slate-200 font-semibold">{user?.name}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-slate-500">Email Address</dt>
                <dd className="mt-1 text-lg text-slate-200 font-semibold">{user?.email}</dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-slate-500">Account Role</dt>
                <dd className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${
                    user?.role === 'admin' ? 'bg-purple-500/10 text-purple-400' : 'bg-primary/10 text-primary'
                  }`}>
                    {user?.role}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default Dashboard;
