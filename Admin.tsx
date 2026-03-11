import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Tag, 
  Users, 
  CreditCard, 
  ShieldAlert, 
  Bell, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  Trash2, 
  Plus,
  Search,
  Filter,
  Loader2,
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  Clock,
  Ban,
  Unlock,
  Eye,
  Check,
  Ticket
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  db, 
  collection, 
  onSnapshot, 
  query, 
  where, 
  doc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  Timestamp, 
  serverTimestamp,
  orderBy,
  OperationType, 
  handleFirestoreError 
} from '../firebase';
import { Coupon, UserProfile, Category, Transaction, Notification, CouponCode } from '../types';
import { useFirebase } from '../context/FirebaseContext';

type AdminTab = 'dashboard' | 'categories' | 'coupons' | 'users' | 'payments' | 'fraud' | 'notifications';

export default function Admin() {
  const { user, profile, isAdmin, loading: authLoading } = useFirebase();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [loading, setLoading] = useState(true);
  
  // Data States
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Real-time listeners
  useEffect(() => {
    if (!isAdmin) return;

    const unsubCoupons = onSnapshot(collection(db, 'coupons'), (snap) => {
      setCoupons(snap.docs.map(d => ({ id: d.id, ...d.data() } as Coupon)));
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      setUsers(snap.docs.map(d => ({ uid: d.id, ...d.data() } as unknown as UserProfile)));
    });

    const unsubCats = onSnapshot(collection(db, 'categories'), (snap) => {
      setCategories(snap.docs.map(d => ({ id: d.id, ...d.data() } as Category)));
    });

    const unsubTrans = onSnapshot(collection(db, 'transactions'), (snap) => {
      setTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as Transaction)));
    });

    setLoading(false);

    return () => {
      unsubCoupons();
      unsubUsers();
      unsubCats();
      unsubTrans();
    };
  }, [isAdmin]);

  if (authLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-emerald-600" /></div>;

  if (!isAdmin) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center text-center">
        <ShieldAlert className="mb-4 h-16 w-16 text-rose-500" />
        <h1 className="text-2xl font-bold text-neutral-900">Access Denied</h1>
        <p className="mt-2 text-neutral-500">You do not have permission to view this page.</p>
      </div>
    );
  }

  const stats = {
    totalCoupons: coupons.length,
    activeCoupons: coupons.filter(c => c.status === 'active').length,
    expiredCoupons: coupons.filter(c => c.status === 'expired').length,
    pendingApprovals: coupons.filter(c => c.status === 'pending').length,
    totalUsers: users.length,
    totalRevenue: transactions.filter(t => t.type === 'buy' && t.status === 'success').reduce((acc, t) => acc + t.amount, 0),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Admin Control Panel</h1>
          <p className="text-neutral-500">Manage your platform, users, and content.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-emerald-600">
          <ShieldAlert className="h-5 w-5" />
          <span className="text-sm font-bold">Admin Mode</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-1 rounded-2xl border border-neutral-200 bg-white p-4">
            {[
              { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
              { id: 'categories', name: 'Categories', icon: Tag },
              { id: 'coupons', name: 'Coupon Management', icon: ShoppingBag },
              { id: 'users', name: 'User Management', icon: Users },
              { id: 'payments', name: 'Payments & Revenue', icon: CreditCard },
              { id: 'fraud', name: 'Fraud Detection', icon: ShieldAlert },
              { id: 'notifications', name: 'Notifications', icon: Bell },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as AdminTab)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  activeTab === item.id 
                    ? 'bg-neutral-900 text-white shadow-lg' 
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <DashboardStats stats={stats} coupons={coupons} />}
              {activeTab === 'categories' && <CategoryManager categories={categories} />}
              {activeTab === 'coupons' && <CouponModerator coupons={coupons} />}
              {activeTab === 'users' && <UserManager users={users} />}
              {activeTab === 'payments' && <PaymentTracker transactions={transactions} />}
              {activeTab === 'fraud' && <FraudDetection coupons={coupons} users={users} />}
              {activeTab === 'notifications' && <NotificationCenter users={users} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function DashboardStats({ stats, coupons }: { stats: any, coupons: Coupon[] }) {
  const categoryCounts = coupons.reduce((acc: any, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Total Coupons" value={stats.totalCoupons} icon={ShoppingBag} color="blue" />
        <StatCard title="Active Coupons" value={stats.activeCoupons} icon={CheckCircle2} color="emerald" />
        <StatCard title="Pending Approvals" value={stats.pendingApprovals} icon={Clock} color="amber" />
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} color="indigo" />
        <StatCard title="Total Revenue" value={`₹${stats.totalRevenue}`} icon={TrendingUp} color="emerald" />
        <StatCard title="Expired Coupons" value={stats.expiredCoupons} icon={XCircle} color="rose" />
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-8">
        <h3 className="mb-6 text-xl font-bold text-neutral-900">Category Distribution</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Object.entries(categoryCounts).map(([cat, count]: [string, any]) => (
            <div key={cat} className="rounded-xl bg-neutral-50 p-4">
              <div className="text-xs font-bold uppercase text-neutral-400">{cat}</div>
              <div className="mt-1 text-2xl font-bold text-neutral-900">{count}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  const colors: any = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className={`rounded-xl p-2 ${colors[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      <div className="text-3xl font-bold text-neutral-900">{value}</div>
      <p className="mt-1 text-sm text-neutral-500">{title}</p>
    </div>
  );
}

function CategoryManager({ categories }: { categories: Category[] }) {
  const [newCat, setNewCat] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async () => {
    if (!newCat.trim()) return;
    setIsAdding(true);
    try {
      await addDoc(collection(db, 'categories'), {
        name: newCat,
        createdAt: Timestamp.now()
      });
      setNewCat('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-8">
      <h3 className="mb-6 text-xl font-bold text-neutral-900">Category Management</h3>
      
      <div className="mb-8 flex gap-4">
        <input 
          type="text" 
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          placeholder="New category name..."
          className="flex-1 rounded-xl border border-neutral-200 px-4 py-2 focus:border-emerald-500 focus:outline-none"
        />
        <button 
          onClick={handleAdd}
          disabled={isAdding}
          className="flex items-center gap-2 rounded-xl bg-neutral-900 px-6 py-2 font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
        >
          {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {categories.map((cat) => (
          <div key={cat.id} className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50 px-4 py-3">
            <span className="font-medium text-neutral-700">{cat.name}</span>
            <button 
              onClick={() => handleDelete(cat.id)}
              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CouponModerator({ coupons }: { coupons: Coupon[] }) {
  const handleApprove = async (coupon: Coupon) => {
    try {
      await updateDoc(doc(db, 'coupons', coupon.id), { status: 'active', isVerified: true });
      // Send notification to seller
      await addDoc(collection(db, 'notifications'), {
        userId: coupon.sellerId,
        title: 'Coupon Approved!',
        message: `Your coupon for ${coupon.brand} has been approved and is now live.`,
        type: 'success',
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (err) { console.error(err); }
  };

  const handleReject = async (coupon: Coupon) => {
    try {
      await updateDoc(doc(db, 'coupons', coupon.id), { status: 'rejected' });
      // Send notification to seller
      await addDoc(collection(db, 'notifications'), {
        userId: coupon.sellerId,
        title: 'Coupon Rejected',
        message: `Your coupon for ${coupon.brand} was rejected by moderation.`,
        type: 'alert',
        isRead: false,
        createdAt: serverTimestamp()
      });
    } catch (err) { console.error(err); }
  };

  const pending = coupons.filter(c => c.status === 'pending');

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-8">
      <h3 className="mb-6 text-xl font-bold text-neutral-900">Pending Approvals ({pending.length})</h3>
      
      <div className="space-y-4">
        {pending.length === 0 && <p className="py-12 text-center text-neutral-400">No pending coupons to review.</p>}
        {pending.map((coupon) => (
          <div key={coupon.id} className="flex flex-col gap-4 rounded-2xl border border-neutral-100 p-4 sm:flex-row sm:items-center">
            <img src={coupon.imageUrl} alt="" className="h-20 w-20 rounded-xl object-cover" />
            <div className="flex-1">
              <h4 className="font-bold text-neutral-900">{coupon.title}</h4>
              <p className="text-sm text-neutral-500">{coupon.brand} • ₹{coupon.price}</p>
              <p className="mt-1 text-xs text-neutral-400 line-clamp-1">{coupon.description}</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => handleApprove(coupon)}
                className="flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-600 hover:bg-emerald-100"
              >
                <Check className="h-4 w-4" /> Approve
              </button>
              <button 
                onClick={() => handleReject(coupon)}
                className="flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
              >
                <XCircle className="h-4 w-4" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UserManager({ users }: { users: UserProfile[] }) {
  const toggleBlock = async (user: UserProfile) => {
    try {
      await updateDoc(doc(db, 'users', user.uid), { isBlocked: !user.isBlocked });
    } catch (err) { console.error(err); }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-8">
      <h3 className="mb-6 text-xl font-bold text-neutral-900">User Management</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-neutral-100 text-xs font-bold uppercase tracking-wider text-neutral-400">
              <th className="pb-4">User</th>
              <th className="pb-4">Role</th>
              <th className="pb-4">Balance</th>
              <th className="pb-4">Stats</th>
              <th className="pb-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-50">
            {users.map((u) => (
              <tr key={u.uid} className="group">
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <img src={u.photoURL} alt="" className="h-8 w-8 rounded-full" />
                    <div>
                      <div className="text-sm font-bold text-neutral-900">{u.displayName}</div>
                      <div className="text-xs text-neutral-500">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="py-4">
                  <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-indigo-50 text-indigo-600' : 'bg-neutral-50 text-neutral-600'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="py-4 text-sm font-medium">₹{u.balance}</td>
                <td className="py-4 text-xs text-neutral-500">
                  S: {u.couponsSold} | B: {u.couponsBought}
                </td>
                <td className="py-4 text-right">
                  <button 
                    onClick={() => toggleBlock(u)}
                    className={`rounded-lg p-2 transition-all ${u.isBlocked ? 'text-emerald-500 hover:bg-emerald-50' : 'text-rose-500 hover:bg-rose-50'}`}
                  >
                    {u.isBlocked ? <Unlock className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentTracker({ transactions }: { transactions: Transaction[] }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-8">
      <h3 className="mb-6 text-xl font-bold text-neutral-900">Payment History</h3>
      <div className="space-y-4">
        {transactions.map((t) => (
          <div key={t.id} className="flex items-center justify-between rounded-xl border border-neutral-50 p-4">
            <div className="flex items-center gap-4">
              <div className={`rounded-full p-2 ${t.type === 'buy' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-neutral-900 capitalize">{t.type} Transaction</div>
                <div className="text-xs text-neutral-500">{t.timestamp?.toDate?.().toLocaleString() || 'N/A'}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-neutral-900">₹{t.amount}</div>
              <div className={`text-[10px] font-bold uppercase ${t.status === 'success' ? 'text-emerald-600' : 'text-amber-600'}`}>{t.status}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FraudDetection({ coupons, users }: { coupons: Coupon[], users: UserProfile[] }) {
  const [codes, setCodes] = useState<CouponCode[]>([]);
  
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'coupon_codes'), (snap) => {
      setCodes(snap.docs.map(d => ({ id: d.id, ...d.data() } as CouponCode)));
    });
    return () => unsub();
  }, []);

  // Simple fraud detection logic
  const suspiciousUsers = users.filter(u => u.balance > 10000 || u.couponsSold > 50);
  
  // Duplicate code detection
  const codeCounts = codes.reduce((acc: any, c) => {
    acc[c.code] = (acc[c.code] || 0) + 1;
    return acc;
  }, {});
  const duplicateCodes = Object.entries(codeCounts).filter(([_, count]: any) => count > 1);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8">
        <div className="mb-6 flex items-center gap-3 text-rose-600">
          <AlertTriangle className="h-6 w-6" />
          <h3 className="text-xl font-bold">Suspicious Activity Alerts</h3>
        </div>
        
        <div className="space-y-6">
          {/* Suspicious Users */}
          <div>
            <h4 className="mb-3 text-sm font-bold text-neutral-400 uppercase tracking-wider">Flagged Users</h4>
            <div className="space-y-3">
              {suspiciousUsers.map(u => (
                <div key={u.uid} className="flex items-center justify-between rounded-xl bg-rose-50 p-4">
                  <div className="flex items-center gap-3">
                    <img src={u.photoURL} alt="" className="h-8 w-8 rounded-full" />
                    <div>
                      <div className="text-sm font-bold text-neutral-900">{u.displayName}</div>
                      <div className="text-xs text-rose-600">High volume seller / High balance</div>
                    </div>
                  </div>
                  <button className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white">Review User</button>
                </div>
              ))}
              {suspiciousUsers.length === 0 && <p className="text-sm text-neutral-400">No suspicious users detected.</p>}
            </div>
          </div>

          {/* Duplicate Codes */}
          <div>
            <h4 className="mb-3 text-sm font-bold text-neutral-400 uppercase tracking-wider">Duplicate Coupon Codes</h4>
            <div className="space-y-3">
              {duplicateCodes.map(([code, count]: any) => (
                <div key={code} className="flex items-center justify-between rounded-xl border border-rose-100 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-full bg-rose-50 p-2 text-rose-600">
                      <Ticket className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-mono font-bold text-neutral-900">{code}</div>
                      <div className="text-xs text-rose-600">Found {count} times in database</div>
                    </div>
                  </div>
                  <button className="text-xs font-bold text-neutral-400 hover:text-neutral-600">View Coupons</button>
                </div>
              ))}
              {duplicateCodes.length === 0 && <p className="text-sm text-neutral-400">No duplicate codes found.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotificationCenter({ users }: { users: UserProfile[] }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleBroadcast = async () => {
    if (!title || !message) return;
    setIsSending(true);
    try {
      const promises = users.map(u => addDoc(collection(db, 'notifications'), {
        userId: u.uid,
        title,
        message,
        type: 'info',
        isRead: false,
        createdAt: Timestamp.now()
      }));
      await Promise.all(promises);
      setTitle('');
      setMessage('');
      alert('Broadcast sent to all users!');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-8">
      <h3 className="mb-6 text-xl font-bold text-neutral-900">Broadcast Notification</h3>
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Title</label>
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="Important Update..."
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-neutral-700">Message</label>
          <textarea 
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 px-4 py-2 focus:border-emerald-500 focus:outline-none"
            placeholder="Type your message here..."
          />
        </div>
        <button 
          onClick={handleBroadcast}
          disabled={isSending}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 py-3 font-bold text-white hover:bg-emerald-600 disabled:opacity-50"
        >
          {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Bell className="h-5 w-5" />}
          Send to All Users
        </button>
      </div>
    </div>
  );
}
