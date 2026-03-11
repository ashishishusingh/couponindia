import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, LayoutDashboard, Scan, Menu, X, Ticket, LogIn, LogOut, User, Bell, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useFirebase } from '../context/FirebaseContext';
import { auth, googleProvider, signInWithPopup, signOut, db, updateDoc, doc } from '../firebase';

const navItems = [
  { name: 'Marketplace', path: '/marketplace', icon: ShoppingBag },
  { name: 'Scanner', path: '/scanner', icon: Scan },
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const location = useLocation();
  const { user, profile, isAdmin, notifications } = useFirebase();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { isRead: true });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-neutral-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-emerald-600">
              <Ticket className="h-6 w-6" />
              <span>Coupon India</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-4">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    location.pathname === item.path
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  className={cn(
                    'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    location.pathname === '/admin'
                      ? 'bg-rose-50 text-rose-600'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  )}
                >
                  <Ticket className="h-4 w-4" />
                  Admin
                </Link>
              )}
              
              <div className="ml-4 flex items-center gap-4 border-l border-neutral-200 pl-4">
                {user ? (
                  <div className="flex items-center gap-3">
                    {/* Notifications */}
                    <div className="relative">
                      <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative rounded-full p-2 text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
                      >
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                            {unreadCount}
                          </span>
                        )}
                      </button>

                      <AnimatePresence>
                        {showNotifications && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl"
                          >
                            <div className="border-b border-neutral-100 p-4">
                              <h3 className="text-sm font-bold text-neutral-900">Notifications</h3>
                            </div>
                            <div className="max-h-96 overflow-y-auto">
                              {notifications.length > 0 ? (
                                notifications.map((n) => (
                                  <div 
                                    key={n.id} 
                                    onClick={() => markAsRead(n.id)}
                                    className={cn(
                                      "flex cursor-pointer gap-3 p-4 transition-colors hover:bg-neutral-50",
                                      !n.isRead && "bg-emerald-50/50"
                                    )}
                                  >
                                    <div className={cn(
                                      "mt-1 rounded-full p-1.5",
                                      n.type === 'success' ? "bg-emerald-100 text-emerald-600" :
                                      n.type === 'alert' ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"
                                    )}>
                                      {n.type === 'success' ? <CheckCircle2 className="h-3 w-3" /> :
                                       n.type === 'alert' ? <AlertCircle className="h-3 w-3" /> : <Info className="h-3 w-3" />}
                                    </div>
                                    <div>
                                      <div className="text-xs font-bold text-neutral-900">{n.title}</div>
                                      <div className="mt-0.5 text-[11px] leading-relaxed text-neutral-500">{n.message}</div>
                                      <div className="mt-1 text-[9px] text-neutral-400">{n.createdAt?.toDate?.().toLocaleString() || 'Just now'}</div>
                                    </div>
                                  </div>
                                ))
                              ) : (
                                <div className="py-8 text-center text-xs text-neutral-400">No notifications yet.</div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-neutral-900">{profile?.displayName}</span>
                        <span className={cn(
                          "rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase",
                          profile?.role === 'admin' ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
                        )}>
                          {profile?.role}
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-600 font-bold">₹{profile?.balance || 0}</span>
                    </div>
                    <img src={user.photoURL || ''} className="h-8 w-8 rounded-full border border-neutral-200" />
                    <button onClick={handleLogout} className="text-neutral-400 hover:text-rose-600">
                      <LogOut className="h-5 w-5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleLogin}
                    className="flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                  >
                    <LogIn className="h-4 w-4" />
                    Login
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-500 focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-neutral-200 bg-white"
          >
            <div className="space-y-1 px-2 pb-3 pt-2 sm:px-3">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-base font-medium transition-colors',
                    location.pathname === item.path
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-base font-medium transition-colors',
                    location.pathname === '/admin'
                      ? 'bg-rose-50 text-rose-600'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  )}
                >
                  <Ticket className="h-5 w-5" />
                  Admin
                </Link>
              )}
              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-base font-medium text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </button>
              ) : (
                <button
                  onClick={handleLogin}
                  className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-base font-medium text-emerald-600 hover:bg-emerald-50"
                >
                  <LogIn className="h-5 w-5" />
                  Login
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
