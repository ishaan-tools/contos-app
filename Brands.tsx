import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Plus, ExternalLink, Instagram, Video, ArrowLeft, Save, Wand2 } from 'lucide-react';

export default function Brands() {
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'list' | 'form'>('list');
  const [formData, setFormData] = useState<any>(null);
  const [scrapeUrl, setScrapeUrl] = useState('');
  const [isScraping, setIsScraping] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    try {
      const { data, error } = await supabase.from('brands').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setBrands(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNew = () => {
    setFormData({
      name: '', website: '', instagram: '', tiktok: '',
      products: [], persona: {}, voice_description: '',
      voice_examples: [], never_say: [], always_say: [],
      platforms: [], brand_stage: '', pricing_rules: {}
    });
    setScrapeUrl('');
    setView('form');
  };

  const handleEdit = (brand: any) => {
    setFormData({ ...brand });
    setView('form');
  };

  const handleScrape = async () => {
    if (!scrapeUrl) return;
    setIsScraping(true);
    try {
      const res = await fetch('/api/analyze-brand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: scrapeUrl })
      });
      const data = await res.json();
      setFormData((prev: any) => ({
        ...prev,
        ...data,
        website: data.website || scrapeUrl
      }));
    } catch (err) {
      console.error(err);
      alert("Failed to analyze brand. Please fill manually.");
    } finally {
      setIsScraping(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (formData.id) {
        await supabase.from('brands').update(formData).eq('id', formData.id);
      } else {
        await supabase.from('brands').insert([formData]);
      }
      await fetchBrands();
      setView('list');
    } catch (err) {
      console.error(err);
      alert("Failed to save brand.");
    } finally {
      setIsSaving(false);
    }
  };

  const getUrl = (url: string) => url?.startsWith('http') ? url : `https://${url}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    );
  }

  if (view === 'form' && formData) {
    return (
      <div className="p-6 space-y-6 pb-24">
        <div className="flex items-center justify-between">
          <button onClick={() => setView('list')} className="text-offwhite/60 hover:text-offwhite flex items-center">
            <ArrowLeft className="w-5 h-5 mr-2" /> Back
          </button>
          <h1 className="text-xl font-bold text-offwhite">{formData.id ? 'Edit Brand DNA' : 'New Brand DNA'}</h1>
        </div>

        {!formData.id && (
          <div className="bg-gold/10 border border-gold/30 rounded-2xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-gold flex items-center"><Wand2 className="w-4 h-4 mr-2"/> Auto-Fill with AI</h3>
            <div className="flex space-x-2">
              <input 
                type="text" 
                placeholder="Enter website or social URL..." 
                value={scrapeUrl}
                onChange={(e) => setScrapeUrl(e.target.value)}
                className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm text-offwhite focus:border-gold outline-none"
              />
              <button 
                onClick={handleScrape}
                disabled={isScraping || !scrapeUrl}
                className="bg-gold text-charcoal px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center"
              >
                {isScraping ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Scan'}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Brand Name</label>
            <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Website</label>
              <input type="text" value={formData.website || ''} onChange={e => setFormData({...formData, website: e.target.value})} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite text-sm" />
            </div>
            <div>
              <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Instagram</label>
              <input type="text" value={formData.instagram || ''} onChange={e => setFormData({...formData, instagram: e.target.value})} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite text-sm" />
            </div>
          </div>
          
          <div>
            <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Voice Description</label>
            <textarea value={formData.voice_description || ''} onChange={e => setFormData({...formData, voice_description: e.target.value})} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite h-24 text-sm" />
          </div>

          <div>
            <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Products (JSON)</label>
            <textarea value={typeof formData.products === 'string' ? formData.products : JSON.stringify(formData.products, null, 2)} onChange={e => {
              try { setFormData({...formData, products: JSON.parse(e.target.value)}) } catch { setFormData({...formData, products: e.target.value}) }
            }} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite h-32 text-xs font-mono" />
          </div>

          <div>
            <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Persona (JSON)</label>
            <textarea value={typeof formData.persona === 'string' ? formData.persona : JSON.stringify(formData.persona, null, 2)} onChange={e => {
              try { setFormData({...formData, persona: JSON.parse(e.target.value)}) } catch { setFormData({...formData, persona: e.target.value}) }
            }} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite h-32 text-xs font-mono" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Never Say (comma separated)</label>
              <textarea value={Array.isArray(formData.never_say) ? formData.never_say.join(', ') : formData.never_say} onChange={e => setFormData({...formData, never_say: e.target.value.split(',').map((s:string)=>s.trim())})} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite h-20 text-sm" />
            </div>
            <div>
              <label className="block text-xs text-offwhite/60 uppercase tracking-wider mb-1">Always Say (comma separated)</label>
              <textarea value={Array.isArray(formData.always_say) ? formData.always_say.join(', ') : formData.always_say} onChange={e => setFormData({...formData, always_say: e.target.value.split(',').map((s:string)=>s.trim())})} className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-3 text-offwhite h-20 text-sm" />
            </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="w-full bg-gold text-charcoal font-semibold py-4 rounded-xl flex items-center justify-center mt-6"
          >
            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5 mr-2" /> Save Brand DNA</>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-offwhite tracking-tight">Brands</h1>
        <button onClick={handleAddNew} className="bg-gold/10 text-gold p-2 rounded-full hover:bg-gold/20 transition-colors">
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        {brands.map((brand) => (
          <div key={brand.id} className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-semibold text-gold">{brand.name}</h2>
                <p className="text-sm text-offwhite/60 mt-1">{brand.brand_stage}</p>
              </div>
              <div className="flex space-x-3">
                {brand.instagram && <a href={getUrl(brand.instagram)} target="_blank" rel="noreferrer" className="hover:text-gold transition-colors"><Instagram className="w-5 h-5 text-offwhite/60" /></a>}
                {brand.tiktok && <a href={getUrl(brand.tiktok)} target="_blank" rel="noreferrer" className="hover:text-gold transition-colors"><Video className="w-5 h-5 text-offwhite/60" /></a>}
                {brand.website && <a href={getUrl(brand.website)} target="_blank" rel="noreferrer" className="hover:text-gold transition-colors"><ExternalLink className="w-5 h-5 text-offwhite/60" /></a>}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-medium text-offwhite/40 uppercase tracking-wider">Products</h3>
              <div className="flex flex-wrap gap-2">
                {brand.products?.map((p: any, i: number) => (
                  <span key={i} className="text-xs bg-white/10 text-offwhite px-2 py-1 rounded-md">
                    {p.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-medium text-offwhite/40 uppercase tracking-wider">Persona</h3>
              <p className="text-sm text-offwhite/80 line-clamp-2">
                <span className="font-medium text-gold">{brand.persona?.name}</span> ({brand.persona?.age_range}): {brand.persona?.mindset}
              </p>
            </div>
            
            <div className="pt-2 border-t border-white/10 flex justify-end">
              <button onClick={() => handleEdit(brand)} className="text-sm text-gold hover:text-gold/80 font-medium">
                View / Edit DNA →
              </button>
            </div>
          </div>
        ))}

        {brands.length === 0 && (
          <div className="text-center py-12 text-offwhite/40">
            <p>No brands found. Add your first brand.</p>
          </div>
        )}
      </div>
    </div>
  );
}
