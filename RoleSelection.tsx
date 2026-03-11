import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, User, Check, Loader2, Tag } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { db, collection, onSnapshot } from '../firebase';
import { Category } from '../types';

export default function RoleSelection() {
  const { profile, updateProfile } = useFirebase();
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'categories'), (snap) => {
      setCategories(snap.docs.map(d => ({ id: d.id, ...d.data() } as Category)));
    });
    return () => unsub();
  }, []);

  const handleComplete = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        role: role,
        preferredCategories: selectedCats
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleCat = (name: string) => {
    setSelectedCats(prev => 
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-neutral-900/50 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="bg-emerald-600 p-8 text-center text-white">
          <h2 className="text-2xl font-bold">Welcome to Coupon India</h2>
          <p className="mt-2 text-emerald-100 text-sm">Let's personalize your experience</p>
        </div>

        <div className="p-8">
          {step === 1 ? (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-bold text-neutral-900">Choose your role</h3>
                <p className="text-sm text-neutral-500">How do you want to use the platform?</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setRole('user')}
                  className={`flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all ${
                    role === 'user' ? 'border-emerald-600 bg-emerald-50' : 'border-neutral-100 hover:border-neutral-200'
                  }`}
                >
                  <div className={`rounded-full p-3 ${role === 'user' ? 'bg-emerald-600 text-white' : 'bg-neutral-100 text-neutral-400'}`}>
                    <User className="h-6 w-6" />
                  </div>
                  <span className={`font-bold ${role === 'user' ? 'text-emerald-600' : 'text-neutral-600'}`}>User</span>
                </button>

                <button
                  onClick={() => setRole('admin')}
                  className={`flex flex-col items-center gap-3 rounded-2xl border-2 p-6 transition-all ${
                    role === 'admin' ? 'border-emerald-600 bg-emerald-50' : 'border-neutral-100 hover:border-neutral-200'
                  }`}
                >
                  <div className={`rounded-full p-3 ${role === 'admin' ? 'bg-emerald-600 text-white' : 'bg-neutral-100 text-neutral-400'}`}>
                    <Shield className="h-6 w-6" />
                  </div>
                  <span className={`font-bold ${role === 'admin' ? 'text-emerald-600' : 'text-neutral-600'}`}>Admin</span>
                </button>
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full rounded-xl bg-neutral-900 py-4 font-bold text-white transition-all hover:bg-neutral-800"
              >
                Next Step
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-bold text-neutral-900">Select Categories</h3>
                <p className="text-sm text-neutral-500">Pick categories you're interested in</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => toggleCat(cat.name)}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                      selectedCats.includes(cat.name)
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:border-emerald-200'
                    }`}
                  >
                    {selectedCats.includes(cat.name) && <Check className="h-3 w-3" />}
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 rounded-xl border border-neutral-200 py-4 font-bold text-neutral-600 hover:bg-neutral-50"
                >
                  Back
                </button>
                <button
                  onClick={handleComplete}
                  disabled={isSaving}
                  className="flex flex-[2] items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 font-bold text-white transition-all hover:bg-emerald-700 disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Get Started'}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
