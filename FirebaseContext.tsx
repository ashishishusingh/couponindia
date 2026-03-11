import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db, onAuthStateChanged, doc, onSnapshot, setDoc, updateDoc, User, OperationType, handleFirestoreError, query, collection, where, orderBy } from '../firebase';
import { UserProfile, Notification } from '../types';

interface FirebaseContextType {
  user: User | null;
  profile: UserProfile | null;
  notifications: Notification[];
  loading: boolean;
  isAdmin: boolean;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType>({
  user: null,
  profile: null,
  notifications: [],
  loading: true,
  isAdmin: false,
  updateProfile: async () => {},
});

export const useFirebase = () => useContext(FirebaseContext);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'users/' + user.uid);
    }
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        
        const unsubscribeProfile = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
          } else {
            // Create profile if it doesn't exist
            const newProfile: UserProfile = {
              uid: currentUser.uid,
              displayName: currentUser.displayName || 'Anonymous',
              email: currentUser.email || '',
              photoURL: currentUser.photoURL || undefined,
              role: 'user', // Default, will be updated in onboarding
              balance: 0,
              couponsSold: 0,
              couponsBought: 0,
            };
            setDoc(userDocRef, newProfile).catch(err => handleFirestoreError(err, OperationType.CREATE, 'users/' + currentUser.uid));
          }
          setLoading(false);
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, 'users/' + currentUser.uid);
          setLoading(false);
        });

        // Notifications listener
        const q = query(collection(db, 'notifications'), where('userId', '==', currentUser.uid), orderBy('createdAt', 'desc'));
        const unsubscribeNotifications = onSnapshot(q, (snap) => {
          setNotifications(snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification)));
        });

        return () => {
          unsubscribeProfile();
          unsubscribeNotifications();
        };
      } else {
        setProfile(null);
        setNotifications([]);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const value = {
    user,
    profile,
    notifications,
    loading,
    isAdmin: profile?.role === 'admin' || user?.email === 'ashishishu93051@gmail.com' || user?.email === 'ashish93051@gmail.com',
    updateProfile,
  };

  return (
    <FirebaseContext.Provider value={value}>
      {!loading && children}
    </FirebaseContext.Provider>
  );
};
