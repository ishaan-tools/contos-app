import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Lock, Unlock, Loader2 } from 'lucide-react';

export default function Auth({ onAuthenticated }: { onAuthenticated: () => void }) {
  const [pin, setPin] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // Simple device ID using localStorage
  const getDeviceId = () => {
    let id = localStorage.getItem('contos_device_id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('contos_device_id', id);
    }
    return id;
  };

  useEffect(() => {
    checkExistingUser();
  }, []);

  const checkExistingUser = async () => {
    try {
      const deviceId = getDeviceId();
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .eq('device_id', deviceId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking user:', error);
      }

      if (!data) {
        setIsCreating(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('PIN must be 4 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const deviceId = getDeviceId();
      
      // Basic hash for PIN (in a real app, use proper hashing)
      const pinHash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pin))
        .then(buf => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''));

      if (isCreating) {
        // Check if we already have 2 users
        const { count } = await supabase
          .from('users')
          .select('*', { count: 'exact', head: true });
          
        if (count && count >= 2) {
          setError('Maximum number of users reached.');
          setLoading(false);
          return;
        }

        const { error: insertError } = await supabase
          .from('users')
          .insert([{ device_id: deviceId, pin_hash: pinHash }]);

        if (insertError) throw insertError;
        
        localStorage.setItem('contos_auth', 'true');
        onAuthenticated();
      } else {
        const { data, error: selectError } = await supabase
          .from('users')
          .select('id')
          .eq('device_id', deviceId)
          .eq('pin_hash', pinHash)
          .single();

        if (selectError || !data) {
          setError('Incorrect PIN');
          setPin('');
        } else {
          localStorage.setItem('contos_auth', 'true');
          onAuthenticated();
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !pin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-charcoal">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-charcoal p-6">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gold tracking-tight mb-2">CONTOS</h1>
          <p className="text-offwhite/60 text-sm tracking-widest uppercase">Content OS</p>
        </div>

        <div className="bg-white/5 p-8 rounded-2xl border border-white/10 backdrop-blur-sm">
          <div className="flex justify-center mb-6">
            {isCreating ? (
              <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center">
                <Lock className="w-6 h-6 text-gold" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center">
                <Unlock className="w-6 h-6 text-offwhite" />
              </div>
            )}
          </div>
          
          <h2 className="text-xl font-medium text-center text-offwhite mb-6">
            {isCreating ? 'Create your PIN' : 'Enter PIN to unlock'}
          </h2>

          <form onSubmit={handlePinSubmit} className="space-y-6">
            <div>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-4 text-center text-3xl tracking-[1em] text-gold focus:outline-none focus:border-gold/50 transition-colors"
                placeholder="••••"
                autoFocus
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm text-center">{error}</p>
            )}

            <button
              type="submit"
              disabled={pin.length !== 4 || loading}
              className="w-full bg-gold text-charcoal font-medium py-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-opacity flex items-center justify-center"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isCreating ? 'Set PIN' : 'Unlock')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
