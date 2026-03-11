import { useState, useEffect } from 'react';
import { Search, Filter, Tag, Clock, ShieldCheck, ChevronRight, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Coupon, Category } from '../types';
import { db, collection, onSnapshot, query, where, orderBy, OperationType, handleFirestoreError, runTransaction, doc, Timestamp } from '../firebase';
import { useFirebase } from '../context/FirebaseContext';
import { useNavigate } from 'react-router-dom';

export default function Marketplace() {
  const { user, profile } = useFirebase();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBuying, setIsBuying] = useState<string | null>(null);

  useEffect(() => {
    const unsubCats = onSnapshot(collection(db, 'categories'), (snap) => {
      setCategories(snap.docs.map(d => ({ id: d.id, ...d.data() } as Category)));
    });
    return () => unsubCats();
  }, []);

  useEffect(() => {
    let q = query(collection(db, 'coupons'), where('status', '==', 'active'));
    
    if (category !== 'all') {
      q = query(collection(db, 'coupons'), where('status', '==', 'active'), where('category', '==', category));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));
      // Sort in frontend to avoid index requirement
      docs.sort((a, b) => {
        const dateA = (a as any).createdAt?.toDate?.() || new Date(0);
        const dateB = (b as any).createdAt?.toDate?.() || new Date(0);
        return dateB.getTime() - dateA.getTime();
      });
      setCoupons(docs);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'coupons');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [category]);

  const handleBuy = async (coupon: Coupon) => {
    if (!user || !profile) {
      alert('Please login to buy coupons');
      return;
    }

    if (profile.balance < coupon.price) {
      alert('Insufficient balance. Please add funds to your wallet.');
      return;
    }

    if (user.uid === coupon.sellerId) {
      alert('You cannot buy your own coupon.');
      return;
    }

    setIsBuying(coupon.id);
    try {
      await runTransaction(db, async (transaction) => {
        const couponRef = doc(db, 'coupons', coupon.id);
        const buyerRef = doc(db, 'users', user.uid);
        const sellerRef = doc(db, 'users', coupon.sellerId);
        const transactionRef = doc(collection(db, 'transactions'));

        const couponSnap = await transaction.get(couponRef);
        if (!couponSnap.exists() || couponSnap.data().status !== 'active') {
          throw new Error('Coupon is no longer available');
        }

        const buyerSnap = await transaction.get(buyerRef);
        if (buyerSnap.data()?.balance < coupon.price) {
          throw new Error('Insufficient balance');
        }

        // Update balances
        transaction.update(buyerRef, { 
          balance: (buyerSnap.data()?.balance || 0) - coupon.price,
          couponsBought: (buyerSnap.data()?.couponsBought || 0) + 1
        });
        
        const sellerSnap = await transaction.get(sellerRef);
        transaction.update(sellerRef, { 
          balance: (sellerSnap.data()?.balance || 0) + coupon.price,
          couponsSold: (sellerSnap.data()?.couponsSold || 0) + 1
        });

        // Update coupon
        transaction.update(couponRef, { 
          status: 'sold',
          buyerId: user.uid
        });

        // Record transaction
        transaction.set(transactionRef, {
          userId: user.uid,
          couponId: coupon.id,
          amount: coupon.price,
          type: 'buy',
          status: 'success',
          timestamp: Timestamp.now()
        });
      });

      alert('Purchase successful! You can find your coupon in the Dashboard.');
      navigate('/dashboard');
    } catch (err: any) {
      console.error('Purchase error:', err);
      alert(err.message || 'Failed to complete purchase');
    } finally {
      setIsBuying(null);
    }
  };

  const filteredCoupons = coupons.filter(c => 
    c.brand.toLowerCase().includes(search.toLowerCase()) || 
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const recommendedCoupons = coupons.filter(c => 
    profile?.preferredCategories?.includes(c.category) || 
    profile?.preferredCategories?.some(pc => c.category.toLowerCase().includes(pc.toLowerCase()))
  ).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">Marketplace</h1>
          <p className="mt-2 text-neutral-600">Discover and buy the best coupons at unbeatable prices.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              placeholder="Search brands or deals..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-full border border-neutral-200 bg-white py-2 pl-10 pr-4 focus:border-emerald-500 focus:outline-none md:w-80"
            />
          </div>
          <button className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-50">
            <Filter className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Recommended Section */}
      {recommendedCoupons.length > 0 && search === '' && category === 'all' && (
        <div className="mb-16">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-neutral-900">Recommended for You</h2>
            <div className="flex gap-2">
              {profile?.preferredCategories?.map(pc => (
                <span key={pc} className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase text-emerald-600">
                  {pc}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedCoupons.map((coupon) => (
              <motion.div
                key={`rec-${coupon.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative overflow-hidden rounded-2xl border border-emerald-100 bg-white p-4 transition-all hover:shadow-lg"
              >
                <img src={coupon.imageUrl} className="mb-4 h-32 w-full rounded-xl object-cover" />
                <div className="mb-2 text-[10px] font-bold uppercase text-neutral-400">{coupon.brand}</div>
                <h3 className="mb-4 font-bold text-neutral-900 line-clamp-1">{coupon.title}</h3>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-600">₹{coupon.price}</span>
                  <button 
                    onClick={() => handleBuy(coupon)}
                    className="rounded-full bg-neutral-900 p-2 text-white hover:bg-emerald-600"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Categories */}
      <div className="mb-12 flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        <button
          onClick={() => setCategory('all')}
          className={`whitespace-nowrap rounded-full px-6 py-2 text-sm font-medium transition-all ${
            category === 'all' 
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' 
              : 'bg-white text-neutral-600 border border-neutral-200 hover:border-emerald-200'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.name.toLowerCase())}
            className={`whitespace-nowrap rounded-full px-6 py-2 text-sm font-medium transition-all ${
              category === cat.name.toLowerCase() 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' 
                : 'bg-white text-neutral-600 border border-neutral-200 hover:border-emerald-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredCoupons.map((coupon) => (
          <motion.div
            key={coupon.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ y: -4 }}
            className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all hover:shadow-xl"
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={coupon.imageUrl}
                alt={coupon.brand}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-emerald-600 backdrop-blur-sm">
                {coupon.discount}
              </div>
              {coupon.isVerified && (
                <div className="absolute top-4 right-4 rounded-full bg-emerald-600 p-1.5 text-white shadow-lg">
                  <ShieldCheck className="h-4 w-4" />
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-400 uppercase tracking-wider">{coupon.brand}</span>
                <span className="flex items-center gap-1 text-xs text-neutral-500">
                  <Clock className="h-3 w-3" />
                  Exp: {new Date(coupon.expiryDate).toLocaleDateString()}
                </span>
              </div>
              <h3 className="mb-2 text-lg font-bold text-neutral-900 line-clamp-1">{coupon.title}</h3>
              <p className="mb-6 text-sm text-neutral-500 line-clamp-2">{coupon.description}</p>

              <div className="mt-auto flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs text-neutral-400">Price</span>
                  <span className="text-xl font-bold text-neutral-900">₹{coupon.price}</span>
                </div>
                <button 
                  onClick={() => handleBuy(coupon)}
                  disabled={isBuying === coupon.id}
                  className="flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-emerald-600 disabled:opacity-50"
                >
                  {isBuying === coupon.id ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Buy Now'}
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredCoupons.length === 0 && (
        <div className="flex h-64 flex-col items-center justify-center text-neutral-500">
          <Tag className="mb-4 h-12 w-12 opacity-20" />
          <p className="text-lg">No coupons found matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
