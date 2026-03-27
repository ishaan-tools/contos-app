import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Upload, BarChart, TrendingUp, Save } from 'lucide-react';

export default function Performance() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    const { data } = await supabase.from('campaigns').select('id, brand_id, product_featured, hook').order('created_at', { ascending: false });
    if (data) setCampaigns(data);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile || !selectedCampaign) return;
    setLoading(true);
    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(imageFile);
      });

      const res = await fetch('/api/analyze-performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ screenshot_base64: base64 })
      });
      
      const data = await res.json();
      
      // Calculate CONTOS score
      const watchTime = data.watch_time_percent || 0;
      const saves = data.saves || 0;
      const shares = data.shares || 0;
      const comments = data.comments || 0;
      const likes = data.likes || 0;
      
      // Simple normalized score out of 100 for demo purposes
      const score = Math.min(100, Math.round((watchTime * 0.4) + (saves * 0.25) + (shares * 0.2) + (comments * 0.1) + ((likes / 100) * 0.05)));
      
      setResult({
        ...data,
        contos_score: score,
        contos_verdict: score > 70 ? "Strong hook retention. Double down on this format." : "Watch time dropped early. Try a faster hook next time."
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result || !selectedCampaign) return;
    setLoading(true);
    try {
      const campaign = campaigns.find(c => c.id === selectedCampaign);
      
      await supabase.from('performance').insert([{
        campaign_id: selectedCampaign,
        brand_id: campaign.brand_id,
        ...result
      }]);
      
      await supabase.from('campaigns').update({ status: 'Analysed' }).eq('id', selectedCampaign);
      
      setResult(null);
      setImageFile(null);
      setSelectedCampaign('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 pb-24">
      <h1 className="text-2xl font-bold text-offwhite tracking-tight">Performance</h1>
      
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
        <div className="space-y-4">
          <label className="block text-sm font-medium text-offwhite/80">Select Campaign</label>
          <select 
            className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-4 text-offwhite focus:border-gold focus:ring-1 focus:ring-gold outline-none appearance-none"
            value={selectedCampaign}
            onChange={(e) => setSelectedCampaign(e.target.value)}
          >
            <option value="" disabled className="bg-[#2a2a2a] text-offwhite">Choose a posted campaign...</option>
            {campaigns.map(c => (
              <option key={c.id} value={c.id} className="bg-[#2a2a2a] text-offwhite">{c.product_featured} - "{c.hook.substring(0, 30)}..."</option>
            ))}
          </select>
        </div>

        <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center">
          <input 
            type="file" 
            accept="image/*" 
            onChange={handleImageUpload} 
            className="hidden" 
            id="perf-image-upload" 
          />
          <label htmlFor="perf-image-upload" className="cursor-pointer flex flex-col items-center">
            <Upload className="w-8 h-8 text-gold mb-2" />
            <span className="text-offwhite/80 text-sm">
              {imageFile ? imageFile.name : 'Upload IG/TikTok Insights Screenshot'}
            </span>
          </label>
        </div>

        <button 
          onClick={handleAnalyze}
          disabled={loading || !imageFile || !selectedCampaign}
          className="w-full bg-gold text-charcoal font-semibold py-4 rounded-xl flex items-center justify-center disabled:opacity-50"
        >
          {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Analyzing...</> : 'Extract Metrics'}
        </button>
      </div>

      {result && (
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6 animate-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="text-sm font-medium text-offwhite/60 uppercase tracking-wider">CONTOS Score</h3>
              <div className="flex items-end mt-1">
                <span className="text-4xl font-bold text-gold">{result.contos_score}</span>
                <span className="text-offwhite/40 mb-1 ml-1">/100</span>
              </div>
            </div>
            <div className="w-16 h-16 rounded-full border-4 border-gold/30 flex items-center justify-center">
              <TrendingUp className="w-8 h-8 text-gold" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/5 p-3 rounded-xl text-center">
              <span className="block text-xl font-bold text-offwhite">{result.plays || 0}</span>
              <span className="text-[10px] uppercase tracking-wider text-offwhite/50">Views</span>
            </div>
            <div className="bg-white/5 p-3 rounded-xl text-center">
              <span className="block text-xl font-bold text-offwhite">{result.watch_time_percent || 0}%</span>
              <span className="text-[10px] uppercase tracking-wider text-offwhite/50">Watch</span>
            </div>
            <div className="bg-white/5 p-3 rounded-xl text-center">
              <span className="block text-xl font-bold text-offwhite">{result.saves || 0}</span>
              <span className="text-[10px] uppercase tracking-wider text-offwhite/50">Saves</span>
            </div>
          </div>

          <div className="bg-gold/10 border border-gold/20 rounded-xl p-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-1">CONTOS Verdict</h4>
            <p className="text-sm text-offwhite/90">{result.contos_verdict}</p>
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-white/10 hover:bg-white/20 text-offwhite font-medium py-3 rounded-xl flex items-center justify-center transition-colors"
          >
            <Save className="w-4 h-4 mr-2" /> Save Performance Data
          </button>
        </div>
      )}
    </div>
  );
}
