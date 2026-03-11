import React from 'react';
import { motion } from 'motion/react';
import { ShieldCheck, Clock, ChevronRight } from 'lucide-react';
import { Coupon } from '../types';
import { cn } from '../lib/utils';

interface CouponCardProps {
  coupon: Coupon;
  onAction?: () => void;
  actionLabel?: string;
  className?: string;
}

const CouponCard: React.FC<CouponCardProps> = ({ coupon, onAction, actionLabel = 'Buy Now', className }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-all hover:shadow-xl",
        className
      )}
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={coupon.imageUrl || `https://picsum.photos/seed/${coupon.brand}/400/200`}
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
            onClick={onAction}
            className="flex items-center gap-2 rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-bold text-white transition-all hover:bg-emerald-600"
          >
            {actionLabel}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default CouponCard;
