import React, { useState } from 'react';
import { Upload, Scan, Loader2, CheckCircle2, AlertCircle, Ticket, Calendar, Tag, Info, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from '@google/genai';
import { db, collection, addDoc, setDoc, doc, Timestamp, OperationType, handleFirestoreError } from '../firebase';
import { useFirebase } from '../context/FirebaseContext';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function Scanner() {
  const { user } = useFirebase();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          // Resize image to avoid Firestore 1MB limit
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setPreview(dataUrl);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(selected);
      setResult(null);
      setError(null);
      setSuccess(false);
      setIsEditing(false);
    }
  };

  const handleScan = async () => {
    if (!preview) return;
    setIsScanning(true);
    setError(null);
    setIsEditing(false);

    try {
      const base64Data = preview.split(',')[1];
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: [
          {
            parts: [
              { inlineData: { data: base64Data, mimeType: file?.type || 'image/jpeg' } },
              { text: "Extract coupon details from this image. Return a JSON object with: brand, title, discount, expiryDate (YYYY-MM-DD), code, category, and description. Ensure category is one of: food, fashion, electronics, travel, other." }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json"
        }
      });

      const data = JSON.parse(response.text || '{}');
      setResult({ ...data, price: 49 }); // Default price
    } catch (err) {
      console.error('Scan error:', err);
      setError('Failed to scan coupon. Please try again or enter details manually.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setResult((prev: any) => ({ 
      ...prev, 
      [name]: name === 'price' ? Number(value) : value 
    }));
  };

  const handleManualEntry = () => {
    setResult({
      brand: '',
      title: '',
      discount: '',
      expiryDate: new Date().toISOString().split('T')[0],
      category: 'other',
      description: '',
      price: 49,
      code: ''
    });
    setIsEditing(true);
    setPreview('https://picsum.photos/seed/coupon/800/800'); // Placeholder
    setFile(null);
  };

  const handleListForSale = async () => {
    if (!result || !user) return;
    setIsSaving(true);
    try {
      const { code, ...couponDataWithoutCode } = result;
      const couponData = {
        ...couponDataWithoutCode,
        sellerId: user.uid,
        status: 'pending',
        isVerified: false,
        createdAt: Timestamp.now(),
        imageUrl: preview || 'https://picsum.photos/seed/coupon/800/800'
      };

      const docRef = await addDoc(collection(db, 'coupons'), couponData);
      await setDoc(doc(db, 'coupon_codes', docRef.id), { code: code || '' });
      
      setSuccess(true);
      setResult(null);
      setFile(null);
      setPreview(null);
      setIsEditing(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'coupons');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold text-neutral-900">AI Coupon Scanner</h1>
        <p className="mt-2 text-neutral-600">Upload a photo of your coupon and let our AI do the work.</p>
      </div>

      <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
        {/* Upload Section */}
        <div className="flex flex-col gap-6">
          <div className={`relative flex h-80 flex-col items-center justify-center rounded-3xl border-2 border-dashed transition-all ${
            preview ? 'border-emerald-500 bg-emerald-50/30' : 'border-neutral-200 bg-white hover:border-emerald-300'
          }`}>
            {preview ? (
              <img src={preview} alt="Preview" className="h-full w-full rounded-[22px] object-cover p-2" />
            ) : (
              <div className="flex flex-col items-center text-neutral-400">
                <Upload className="mb-4 h-12 w-12" />
                <p className="text-sm font-medium">Click or drag to upload coupon image</p>
                <p className="mt-1 text-xs">Supports JPG, PNG, WEBP</p>
              </div>
            )}
            <input
              type="file"
              onChange={handleFileChange}
              className="absolute inset-0 cursor-pointer opacity-0"
              accept="image/*"
            />
          </div>

          <button
            onClick={handleScan}
            disabled={!file || isScanning}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-emerald-700 disabled:opacity-50"
          >
            {isScanning ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Scanning with AI...
              </>
            ) : (
              <>
                <Scan className="h-5 w-5" />
                Analyze Coupon
              </>
            )}
          </button>
          
          <button
            onClick={handleManualEntry}
            disabled={isScanning}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white py-3 font-bold text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
          >
            Enter Details Manually
          </button>
        </div>

        {/* Result Section */}
        <div className="flex flex-col gap-6">
          <AnimatePresence mode="wait">
            {isScanning ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-full flex-col items-center justify-center rounded-3xl border border-neutral-200 bg-white p-8 text-center"
              >
                <div className="relative mb-6">
                  <div className="h-20 w-20 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin" />
                  <Bot className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-emerald-600" />
                </div>
                <h3 className="text-xl font-bold text-neutral-900">AI is analyzing...</h3>
                <p className="mt-2 text-neutral-500">Extracting brand, discount, and validity details.</p>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-xl"
              >
                <div className="mb-6 flex items-center gap-3 text-emerald-600">
                  <CheckCircle2 className="h-6 w-6" />
                  <h3 className="text-xl font-bold">Coupon Detected!</h3>
                </div>

                <div className="space-y-6">
                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-bold uppercase text-neutral-400">Brand</label>
                          <input
                            name="brand"
                            value={result.brand}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold uppercase text-neutral-400">Title</label>
                          <input
                            name="title"
                            value={result.title}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-bold uppercase text-neutral-400">Discount</label>
                          <input
                            name="discount"
                            value={result.discount}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold uppercase text-neutral-400">Expiry Date</label>
                          <input
                            name="expiryDate"
                            type="date"
                            value={result.expiryDate}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-bold uppercase text-neutral-400">Category</label>
                          <select
                            name="category"
                            value={result.category}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                          >
                            <option value="food">Food</option>
                            <option value="fashion">Fashion</option>
                            <option value="electronics">Electronics</option>
                            <option value="travel">Travel</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-bold uppercase text-neutral-400">Price (₹)</label>
                          <input
                            name="price"
                            type="number"
                            value={result.price}
                            onChange={handleInputChange}
                            className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase text-neutral-400">Coupon Code</label>
                        <input
                          name="code"
                          value={result.code || ''}
                          onChange={handleInputChange}
                          placeholder="Enter coupon code"
                          className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase text-neutral-400">Description</label>
                        <textarea
                          name="description"
                          value={result.description}
                          onChange={handleInputChange}
                          rows={2}
                          className="w-full rounded-lg border border-neutral-200 p-2 text-sm focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-neutral-100 p-2.5 text-neutral-500">
                          <Tag className="h-5 w-5" />
                        </div>
                        <div>
                          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Brand & Title</label>
                          <p className="text-lg font-bold text-neutral-900">{result.brand} - {result.title}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="flex items-start gap-4">
                          <div className="rounded-xl bg-neutral-100 p-2.5 text-neutral-500">
                            <Ticket className="h-5 w-5" />
                          </div>
                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Discount</label>
                            <p className="text-lg font-bold text-emerald-600">{result.discount}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-4">
                          <div className="rounded-xl bg-neutral-100 p-2.5 text-neutral-500">
                            <Calendar className="h-5 w-5" />
                          </div>
                          <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Expiry</label>
                            <p className="text-lg font-bold text-neutral-900">{result.expiryDate}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-start gap-4">
                        <div className="rounded-xl bg-neutral-100 p-2.5 text-neutral-500">
                          <Info className="h-5 w-5" />
                        </div>
                        <div>
                          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Description</label>
                          <p className="text-sm text-neutral-600">{result.description}</p>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="mt-8 flex flex-col gap-3">
                    <div className="flex gap-4">
                      <button 
                        onClick={handleListForSale}
                        disabled={isSaving}
                        className="flex-1 rounded-full bg-neutral-900 py-3 font-bold text-white hover:bg-neutral-800 disabled:opacity-50"
                      >
                        {isSaving ? <Loader2 className="h-5 w-5 animate-spin mx-auto" /> : 'List for Sale'}
                      </button>
                      <button 
                        onClick={() => setIsEditing(!isEditing)}
                        className="rounded-full border border-neutral-200 px-6 py-3 font-bold text-neutral-600 hover:bg-neutral-50"
                      >
                        {isEditing ? 'View' : 'Edit Details'}
                      </button>
                    </div>
                    {!isEditing && (
                      <button onClick={() => setResult(null)} className="text-sm font-medium text-neutral-400 hover:text-neutral-600">
                        Scan another coupon
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : success ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-full flex-col items-center justify-center rounded-3xl border border-emerald-100 bg-emerald-50 p-8 text-center"
              >
                <CheckCircle2 className="mb-4 h-12 w-12 text-emerald-600" />
                <h3 className="text-xl font-bold text-emerald-900">Coupon Listed!</h3>
                <p className="mt-2 text-emerald-700">Your coupon has been submitted for verification. It will appear in the marketplace once approved.</p>
                <button onClick={() => setSuccess(false)} className="mt-6 rounded-full bg-emerald-600 px-8 py-2 font-bold text-white hover:bg-emerald-700">
                  List Another
                </button>
              </motion.div>
            ) : error ? (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-full flex-col items-center justify-center rounded-3xl border border-rose-100 bg-rose-50 p-8 text-center"
              >
                <AlertCircle className="mb-4 h-12 w-12 text-rose-500" />
                <h3 className="text-xl font-bold text-rose-900">Analysis Failed</h3>
                <p className="mt-2 text-rose-700">{error}</p>
                <button onClick={() => setFile(null)} className="mt-6 rounded-full bg-rose-600 px-8 py-2 font-bold text-white hover:bg-rose-700">
                  Try Another Photo
                </button>
              </motion.div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-3xl border border-neutral-100 bg-neutral-50/50 p-8 text-center text-neutral-400">
                <Bot className="mb-4 h-12 w-12 opacity-20" />
                <p>Upload a coupon to see AI analysis results here.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
