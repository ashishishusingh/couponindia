import { Ticket, Github, Twitter, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-emerald-600">
              <Ticket className="h-6 w-6" />
              <span>Coupon India</span>
            </Link>
            <p className="mt-4 max-w-xs text-neutral-500">
              India's premium marketplace for buying, selling, and discovering the best coupons and deals.
            </p>
            <div className="mt-6 flex space-x-4">
              <a href="#" className="text-neutral-400 hover:text-emerald-600 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-neutral-400 hover:text-emerald-600 transition-colors">
                <Github className="h-5 w-5" />
              </a>
              <a href="#" className="text-neutral-400 hover:text-emerald-600 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-900">Marketplace</h3>
            <ul className="mt-4 space-y-2">
              <li><Link to="/marketplace" className="text-neutral-500 hover:text-emerald-600 transition-colors">Browse Deals</Link></li>
              <li><Link to="/scanner" className="text-neutral-500 hover:text-emerald-600 transition-colors">Upload Coupon</Link></li>
              <li><Link to="/marketplace?category=food" className="text-neutral-500 hover:text-emerald-600 transition-colors">Food & Dining</Link></li>
              <li><Link to="/marketplace?category=fashion" className="text-neutral-500 hover:text-emerald-600 transition-colors">Fashion</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-900">Support</h3>
            <ul className="mt-4 space-y-2">
              <li><a href="#" className="text-neutral-500 hover:text-emerald-600 transition-colors">Help Center</a></li>
              <li><a href="#" className="text-neutral-500 hover:text-emerald-600 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-neutral-500 hover:text-emerald-600 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-neutral-500 hover:text-emerald-600 transition-colors">Contact Us</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-neutral-100 pt-8 text-center">
          <p className="text-sm text-neutral-400">
            &copy; {new Date().getFullYear()} Coupon India. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
