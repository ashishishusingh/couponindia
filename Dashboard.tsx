import { useState, useEffect } from 'react';
import { User, Wallet, ShoppingBag, TrendingUp, Settings, LogOut, Ticket, Clock, CheckCircle2, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Coupon, Transaction } from '../types';
import CouponCard from '../components/CouponCard';
import { useFirebase } from '../context/FirebaseContext';
import { db, collection, query, where, onSnapshot, auth, signOut, OperationType, handleFirestoreError, doc, getDoc, orderBy } from '../firebase';

export default function Dashboard() {
  const { user, profile, loading: authLoading } = useFirebase();
  const [activeTab, setActiveTab] = useState<'overview' | 'my-coupons' | 'purchased' | 'history' | 'settings'>('overview');
  const [myCoupons, setMyCoupons] = useState<Coupon[]>([]);
  const [purchasedCoupons, setPurchasedCoupons] = useState<Coupon[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [revealedCodes, setRevealedCodes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'transactions'), where('userId', '==', user.uid), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'transactions');
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'coupons'), where('sellerId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));
      docs.sort((a, b) => {
        const dateA = (a as any).createdAt?.toDate?.() || new Date(0);
        const dateB = (b as any).createdAt?.toDate?.() || new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
      setMyCoupons(docs);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'coupons');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'coupons'), where('buyerId', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));
      setPurchasedCoupons(docs);
    });

    return () => unsubscribe();
  }, [user]);

  const revealCode = async (couponId: string) => {
    try {
      const codeSnap = await getDoc(doc(db, 'coupon_codes', couponId));
      if (codeSnap.exists()) {
        setRevealedCodes(prev => ({ ...prev, [couponId]: codeSnap.data().code }));
      }
    } catch (err) {
      console.error('Error revealing code:', err);
      alert('Failed to reveal code. Please try again.');
    }
  };

  if (authLoading) return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-emerald-600" /></div>;
  if (!user) return <div className="flex h-screen items-center justify-center text-neutral-500">Please login to view your dashboard.</div>;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-8 md:flex-row">
        {/* Sidebar */}
        <aside className="w-full md:w-64">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="relative mb-4 h-20 w-20 overflow-hidden rounded-full border-2 border-emerald-100 p-1">
                <img src={user.photoURL || ''} alt={profile?.displayName} className="h-full w-full rounded-full object-cover" />
              </div>
              <h2 className="text-lg font-bold text-neutral-900">{profile?.displayName}</h2>
              <p className="text-sm text-neutral-500">{profile?.email}</p>
            </div>

              <nav className="space-y-1">
                {[
                  { id: 'overview', name: 'Overview', icon: User },
                  { id: 'my-coupons', name: 'My Coupons', icon: Ticket },
                  { id: 'purchased', name: 'Purchased', icon: ShoppingBag },
                  { id: 'history', name: 'History', icon: Clock },
                  { id: 'settings', name: 'Settings', icon: Settings },
                ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                    activeTab === item.id 
                      ? 'bg-emerald-50 text-emerald-600' 
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </button>
              ))}
              <button 
                onClick={() => signOut(auth)}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                      <Wallet className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Balance</span>
                  </div>
                  <div className="text-3xl font-bold text-neutral-900">₹{profile?.balance || 0}</div>
                  <p className="mt-2 text-sm text-neutral-500">Available for withdrawal</p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
                      <ShoppingBag className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Bought</span>
                  </div>
                  <div className="text-3xl font-bold text-neutral-900">{profile?.couponsBought || 0}</div>
                  <p className="mt-2 text-sm text-neutral-500">Total coupons purchased</p>
                </div>
                <div className="rounded-2xl border border-neutral-200 bg-white p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="rounded-xl bg-amber-50 p-2 text-amber-600">
                      <TrendingUp className="h-6 w-6" />
                    </div>
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">Sold</span>
                  </div>
                  <div className="text-3xl font-bold text-neutral-900">{profile?.couponsSold || 0}</div>
                  <p className="mt-2 text-sm text-neutral-500">Total coupons sold</p>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-2xl border border-neutral-200 bg-white p-8">
                <h3 className="mb-6 text-xl font-bold text-neutral-900">Recent Activity</h3>
                {transactions.length > 0 ? (
                  <div className="space-y-4">
                    {transactions.slice(0, 5).map((t) => (
                      <div key={t.id} className="flex items-center justify-between rounded-xl border border-neutral-50 p-4">
                        <div className="flex items-center gap-4">
                          <div className={`rounded-full p-2 ${t.type === 'buy' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                            <TrendingUp className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-neutral-900 capitalize">{t.type}</div>
                            <div className="text-xs text-neutral-500">{t.timestamp?.toDate?.().toLocaleString() || 'N/A'}</div>
                          </div>
                        </div>
                        <div className={`text-sm font-bold ${t.type === 'buy' ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {t.type === 'buy' ? '-' : '+'}₹{t.amount}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-6 text-center py-12 text-neutral-400">
                    <Clock className="h-12 w-12 mx-auto mb-4 opacity-20" />
                    <p>No recent activity found.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'my-coupons' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-neutral-900">My Listed Coupons</h3>
                <Link to="/scanner" className="rounded-full bg-emerald-600 px-6 py-2 text-sm font-bold text-white hover:bg-emerald-700">
                  Add New
                </Link>
              </div>
              {loading ? (
                <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-emerald-600" /></div>
              ) : myCoupons.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {myCoupons.map((coupon) => (
                    <CouponCard key={coupon.id} coupon={coupon} actionLabel="Edit Details" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
                  <Ticket className="h-16 w-16 mb-4 opacity-20" />
                  <p>You haven't listed any coupons yet.</p>
                </div>
              )}
            </div>
          )}
          {activeTab === 'purchased' && (
              <div className="space-y-8">
                <h3 className="text-2xl font-bold text-neutral-900">Purchased Coupons</h3>
                {purchasedCoupons.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {purchasedCoupons.map((coupon) => (
                      <div key={coupon.id} className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 transition-all hover:shadow-lg">
                        <div className="mb-4 flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{coupon.brand}</span>
                          <div className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-600">Purchased</div>
                        </div>
                        <h4 className="mb-2 font-bold text-neutral-900">{coupon.title}</h4>
                        <div className="mb-6 rounded-xl bg-neutral-50 p-4">
                          <label className="mb-1 block text-[10px] font-bold uppercase text-neutral-400">Coupon Code</label>
                          {revealedCodes[coupon.id] ? (
                            <div className="flex items-center justify-between">
                              <code className="text-lg font-mono font-bold text-emerald-600">{revealedCodes[coupon.id]}</code>
                              <button 
                                onClick={() => navigator.clipboard.writeText(revealedCodes[coupon.id])}
                                className="text-xs font-bold text-neutral-400 hover:text-neutral-600"
                              >
                                Copy
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => revealCode(coupon.id)}
                              className="w-full rounded-lg bg-neutral-900 py-2 text-sm font-bold text-white hover:bg-neutral-800"
                            >
                              Reveal Code
                            </button>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-xs text-neutral-500">
                          <span>Price: ₹{coupon.price}</span>
                          <span>Exp: {coupon.expiryDate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
                    <ShoppingBag className="h-16 w-16 mb-4 opacity-20" />
                    <p>You haven't purchased any coupons yet.</p>
                  </div>
                )}
              </div>
            )}
          {activeTab === 'history' && (
            <div className="space-y-8">
              <h3 className="text-2xl font-bold text-neutral-900">Transaction History</h3>
              {transactions.length > 0 ? (
                <div className="space-y-4">
                  {transactions.map((t) => (
                    <div key={t.id} className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-6">
                      <div className="flex items-center gap-4">
                        <div className={`rounded-full p-3 ${t.type === 'buy' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          <TrendingUp className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="font-bold text-neutral-900 capitalize">{t.type} Coupon</div>
                          <div className="text-sm text-neutral-500">{t.timestamp?.toDate?.().toLocaleString() || 'N/A'}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`text-lg font-bold ${t.type === 'buy' ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {t.type === 'buy' ? '-' : '+'}₹{t.amount}
                        </div>
                        <div className="text-[10px] font-bold uppercase text-emerald-600">{t.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
                  <Clock className="h-16 w-16 mb-4 opacity-20" />
                  <p>No transactions found.</p>
                </div>
              )}
            </div>
          )}
          </main>
      </div>
    </div>
  );
}
