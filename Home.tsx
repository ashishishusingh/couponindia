import { motion } from 'motion/react';
import { ArrowRight, ShoppingBag, Scan, ShieldCheck, Zap, Users, Ticket, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function Home() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative flex min-h-[90vh] items-center justify-center bg-white px-4 pt-20 pb-32">
        <div className="absolute inset-0 z-0">
          <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl" />
          <div className="absolute top-1/2 -right-24 h-96 w-96 rounded-full bg-blue-100/50 blur-3xl" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-6 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-600 ring-1 ring-inset ring-emerald-600/20"
          >
            <Zap className="h-4 w-4" />
            <span>India's #1 Coupon Marketplace</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl font-extrabold tracking-tight text-neutral-900 sm:text-7xl"
          >
            Save Big with <br />
            <span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
              Coupon India
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mx-auto mt-8 max-w-2xl text-lg text-neutral-600 sm:text-xl"
          >
            Buy, sell, and discover exclusive coupons from your favorite brands. 
            Powered by AI to find you the best deals in real-time.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              to="/marketplace"
              className="group flex items-center gap-2 rounded-full bg-emerald-600 px-8 py-4 text-lg font-semibold text-white shadow-lg transition-all hover:bg-emerald-700 hover:shadow-emerald-200"
            >
              Start Saving
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/scanner"
              className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-8 py-4 text-lg font-semibold text-neutral-900 transition-all hover:bg-neutral-50"
            >
              <Scan className="h-5 w-5" />
              Sell Coupons
            </Link>
          </motion.div>

          {/* Floating Elements Mockup */}
          <div className="mt-20 flex justify-center gap-8 opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
            <div className="flex items-center gap-2 font-bold text-neutral-400"><ShoppingBag /> Zomato</div>
            <div className="flex items-center gap-2 font-bold text-neutral-400"><ShoppingBag /> Myntra</div>
            <div className="flex items-center gap-2 font-bold text-neutral-400"><ShoppingBag /> Amazon</div>
            <div className="flex items-center gap-2 font-bold text-neutral-400"><ShoppingBag /> Swiggy</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-neutral-50 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">Why Choose Coupon India?</h2>
            <p className="mt-4 text-neutral-600">The most secure and efficient way to manage your savings.</p>
          </div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-1 gap-8 md:grid-cols-3"
          >
            {[
              {
                title: 'AI Coupon Scanner',
                description: 'Upload a photo of your coupon and our AI will automatically extract the details and verify its validity.',
                icon: Scan,
                color: 'bg-blue-50 text-blue-600'
              },
              {
                title: 'Verified Marketplace',
                description: 'Every coupon listed is verified by our team and community to ensure you never get an invalid code.',
                icon: ShieldCheck,
                color: 'bg-emerald-50 text-emerald-600'
              },
              {
                title: 'Instant Payouts',
                description: 'Sell your unused coupons and get paid instantly to your wallet. No more wasted savings.',
                icon: Zap,
                color: 'bg-amber-50 text-amber-600'
              },
              {
                title: 'Location-Based Deals',
                description: 'Find exclusive offline deals and coupons from stores near your current location.',
                icon: Users,
                color: 'bg-purple-50 text-purple-600'
              },
              {
                title: 'Secure Transactions',
                description: 'Our escrow system ensures that your money is safe until the coupon is successfully redeemed.',
                icon: ShieldCheck,
                color: 'bg-rose-50 text-rose-600'
              },
              {
                title: 'Real-time Analytics',
                description: 'Track your savings and earnings with detailed insights and trends.',
                icon: TrendingUp,
                color: 'bg-indigo-50 text-indigo-600'
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                variants={fadeIn}
                className="rounded-2xl border border-neutral-200 bg-white p-8 transition-all hover:shadow-xl hover:-translate-y-1"
              >
                <div className={`mb-6 inline-flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-neutral-900">{feature.title}</h3>
                <p className="mt-4 text-neutral-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-emerald-600 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="text-4xl font-bold">1M+</div>
              <div className="mt-2 text-emerald-100">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">500k+</div>
              <div className="mt-2 text-emerald-100">Coupons Sold</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">₹10Cr+</div>
              <div className="mt-2 text-emerald-100">User Savings</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">4.9/5</div>
              <div className="mt-2 text-emerald-100">User Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-neutral-900 px-8 py-16 text-center text-white shadow-2xl">
            <div className="absolute inset-0 z-0 opacity-20">
              <div className="absolute top-0 left-0 h-full w-full bg-[radial-gradient(circle_at_50%_50%,#10b981,transparent_70%)]" />
            </div>
            <div className="relative z-10">
              <h2 className="text-3xl font-bold sm:text-4xl">Ready to start saving?</h2>
              <p className="mx-auto mt-6 max-w-xl text-neutral-400">
                Join thousands of users who are already saving money every day with Coupon India.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  to="/marketplace"
                  className="rounded-full bg-white px-8 py-4 font-bold text-neutral-900 hover:bg-neutral-100"
                >
                  Browse Marketplace
                </Link>
                <Link
                  to="/scanner"
                  className="rounded-full bg-emerald-600 px-8 py-4 font-bold text-white hover:bg-emerald-700"
                >
                  Sell a Coupon
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
