import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, CheckCircle2, ChevronRight, Play, FileText, Video, Save } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function Create() {
  const [step, setStep] = useState(1);
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [selectedBrand, setSelectedBrand] = useState<any>(null);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [goal, setGoal] = useState('Awareness');
  const [platform, setPlatform] = useState('Instagram Reels');
  const [angle, setAngle] = useState('');
  
  // Generated Content
  const [hooks, setHooks] = useState<any[]>([]);
  const [selectedHook, setSelectedHook] = useState<any>(null);
  const [scripts, setScripts] = useState<any>(null);
  const [shotDirections, setShotDirections] = useState<any>(null);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    const { data } = await supabase.from('brands').select('*');
    if (data) setBrands(data);
  };

  const handleGenerateHooks = async () => {
    if (!selectedBrand || !selectedProduct) return;
    setLoading(true);
    try {
      const res = await fetch('/api/generate-hooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: selectedBrand,
          product: selectedProduct,
          goal,
          platform,
          angle
        })
      });
      const data = await res.json();
      setHooks(data.hooks || []);
      setStep(2);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateScripts = async () => {
    if (!selectedHook) return;
    setLoading(true);
    try {
      const res = await fetch('/api/generate-scripts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: selectedBrand,
          product: selectedProduct,
          hook: selectedHook
        })
      });
      const data = await res.json();
      setScripts(data);
      setStep(3);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateShotDirections = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/generate-shot-directions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brand: selectedBrand,
          script: scripts.script_45 // Use longest script for full directions
        })
      });
      const data = await res.json();
      setShotDirections(data);
      setStep(4);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCampaign = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.from('campaigns').insert([{
        brand_id: selectedBrand.id,
        product_featured: selectedProduct,
        content_goal: goal,
        platform: platform,
        hook: selectedHook.text,
        hook_type: selectedHook.type,
        hook_score: selectedHook.score,
        script_10: scripts.script_10,
        script_25: scripts.script_25,
        script_45: scripts.script_45,
        shot_directions: shotDirections,
        caption: scripts.caption,
        hashtags: scripts.hashtags,
        status: 'Draft'
      }]);
      
      if (!error) {
        setStep(5);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 pb-24">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-offwhite tracking-tight">Create</h1>
        <div className="flex items-center space-x-2 text-xs font-medium text-offwhite/40">
          <span className={step >= 1 ? 'text-gold' : ''}>Brief</span>
          <ChevronRight className="w-3 h-3" />
          <span className={step >= 2 ? 'text-gold' : ''}>Hook</span>
          <ChevronRight className="w-3 h-3" />
          <span className={step >= 3 ? 'text-gold' : ''}>Script</span>
          <ChevronRight className="w-3 h-3" />
          <span className={step >= 4 ? 'text-gold' : ''}>Shoot</span>
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="space-y-4">
            <label className="block text-sm font-medium text-offwhite/80">Select Brand</label>
            <select 
              className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-4 text-offwhite focus:border-gold focus:ring-1 focus:ring-gold outline-none appearance-none"
              onChange={(e) => {
                const b = brands.find(b => b.id === e.target.value);
                setSelectedBrand(b);
                if (b?.products?.length > 0) setSelectedProduct(b.products[0].name);
              }}
              value={selectedBrand?.id || ''}
            >
              <option value="" disabled className="bg-[#2a2a2a] text-offwhite">Choose a brand...</option>
              {brands.map(b => <option key={b.id} value={b.id} className="bg-[#2a2a2a] text-offwhite">{b.name}</option>)}
            </select>
          </div>

          {selectedBrand && (
            <>
              <div className="space-y-4">
                <label className="block text-sm font-medium text-offwhite/80">Product to Feature</label>
                <select 
                  className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-4 text-offwhite focus:border-gold focus:ring-1 focus:ring-gold outline-none appearance-none"
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                >
                  {selectedBrand.products?.map((p: any, i: number) => (
                    <option key={i} value={p.name} className="bg-[#2a2a2a] text-offwhite">{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-offwhite/80">Goal</label>
                  <select 
                    className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-4 text-offwhite focus:border-gold focus:ring-1 focus:ring-gold outline-none appearance-none"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                  >
                    <option className="bg-[#2a2a2a] text-offwhite">Awareness</option>
                    <option className="bg-[#2a2a2a] text-offwhite">Consideration</option>
                    <option className="bg-[#2a2a2a] text-offwhite">Conversion</option>
                    <option className="bg-[#2a2a2a] text-offwhite">Community</option>
                  </select>
                </div>
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-offwhite/80">Platform</label>
                  <select 
                    className="w-full bg-[#2a2a2a] border border-white/10 rounded-xl p-4 text-offwhite focus:border-gold focus:ring-1 focus:ring-gold outline-none appearance-none"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                  >
                    <option className="bg-[#2a2a2a] text-offwhite">Instagram Reels</option>
                    <option className="bg-[#2a2a2a] text-offwhite">TikTok</option>
                    <option className="bg-[#2a2a2a] text-offwhite">Both</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-offwhite/80">Specific Angle (Optional)</label>
                <textarea 
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-offwhite focus:border-gold focus:ring-1 focus:ring-gold outline-none resize-none h-24"
                  placeholder="e.g., Focus on the texture, or a morning routine..."
                  value={angle}
                  onChange={(e) => setAngle(e.target.value)}
                />
              </div>

              <button 
                onClick={handleGenerateHooks}
                disabled={loading || !selectedBrand || !selectedProduct}
                className="w-full bg-gold text-charcoal font-semibold py-4 rounded-xl mt-8 flex items-center justify-center disabled:opacity-50"
              >
                {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> CONTOS is thinking...</> : 'Generate Hooks'}
              </button>
            </>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
          <h2 className="text-xl font-semibold text-offwhite mb-4">Select a Hook</h2>
          <div className="space-y-4">
            {hooks.map((hook, i) => (
              <div 
                key={i} 
                onClick={() => setSelectedHook(hook)}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${selectedHook === hook ? 'bg-gold/10 border-gold' : 'bg-white/5 border-white/10 hover:border-white/30'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gold">{hook.type}</span>
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-offwhite/60">Score:</span>
                    <span className="text-sm font-bold text-offwhite">{hook.score}/5</span>
                  </div>
                </div>
                <p className="text-lg text-offwhite font-medium leading-snug mb-3">"{hook.text}"</p>
                <p className="text-xs text-offwhite/50 italic">{hook.reason}</p>
              </div>
            ))}
          </div>

          <div className="flex space-x-4 pt-4">
            <button onClick={() => setStep(1)} className="flex-1 py-4 rounded-xl border border-white/20 text-offwhite font-medium">Back</button>
            <button 
              onClick={handleGenerateScripts}
              disabled={loading || !selectedHook}
              className="flex-2 w-2/3 bg-gold text-charcoal font-semibold py-4 rounded-xl flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Writing Scripts...</> : 'Generate Scripts'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && scripts && (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-4 flex items-center"><Play className="w-4 h-4 mr-2" /> 10 Second Script</h3>
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown>{scripts.script_10}</ReactMarkdown>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-4 flex items-center"><Play className="w-4 h-4 mr-2" /> 25 Second Script</h3>
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown>{scripts.script_25}</ReactMarkdown>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-4 flex items-center"><Play className="w-4 h-4 mr-2" /> 45 Second Script</h3>
            <div className="prose prose-invert prose-sm max-w-none">
              <ReactMarkdown>{scripts.script_45}</ReactMarkdown>
            </div>
          </div>

          <div className="bg-gold/5 border border-gold/20 rounded-2xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-2">Caption & Tags</h3>
            <p className="text-sm text-offwhite/90 mb-4">{scripts.caption}</p>
            <p className="text-xs text-gold/80">{scripts.hashtags?.join(' ')}</p>
          </div>

          <div className="flex space-x-4 pt-4">
            <button onClick={() => setStep(2)} className="flex-1 py-4 rounded-xl border border-white/20 text-offwhite font-medium">Back</button>
            <button 
              onClick={handleGenerateShotDirections}
              disabled={loading}
              className="flex-2 w-2/3 bg-gold text-charcoal font-semibold py-4 rounded-xl flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Planning Shots...</> : 'Get Shot Directions'}
            </button>
          </div>
        </div>
      )}

      {step === 4 && shotDirections && (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-500">
          <div className="bg-gold/10 border border-gold/30 rounded-2xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-2 flex items-center"><Video className="w-4 h-4 mr-2" /> Director's Note</h3>
            <p className="text-sm text-offwhite/90 italic">{shotDirections.directors_note}</p>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-offwhite">Shot List</h3>
            {shotDirections.scenes?.map((scene: any, i: number) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                <div className="flex justify-between items-center mb-3 pb-3 border-b border-white/10">
                  <span className="font-bold text-gold">Shot {scene.shot_number}</span>
                  <span className="text-xs text-offwhite/50 bg-white/10 px-2 py-1 rounded">{scene.duration}</span>
                </div>
                <div className="space-y-2 text-sm">
                  <p><span className="text-offwhite/50 w-24 inline-block">Angle:</span> <span className="text-offwhite">{scene.camera_angle}</span></p>
                  <p><span className="text-offwhite/50 w-24 inline-block">Action:</span> <span className="text-offwhite">{scene.action}</span></p>
                  <p><span className="text-offwhite/50 w-24 inline-block">Lighting:</span> <span className="text-offwhite">{scene.lighting}</span></p>
                  {scene.mistake_to_avoid && (
                    <p className="mt-3 pt-3 border-t border-white/5 text-red-300/80 text-xs">
                      <span className="font-bold">Avoid:</span> {scene.mistake_to_avoid}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex space-x-4 pt-4">
            <button onClick={() => setStep(3)} className="flex-1 py-4 rounded-xl border border-white/20 text-offwhite font-medium">Back</button>
            <button 
              onClick={handleSaveCampaign}
              disabled={loading}
              className="flex-2 w-2/3 bg-gold text-charcoal font-semibold py-4 rounded-xl flex items-center justify-center disabled:opacity-50"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Saving...</> : <><Save className="w-5 h-5 mr-2" /> Save Campaign</>}
            </button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div className="flex flex-col items-center justify-center py-20 animate-in zoom-in duration-500">
          <div className="w-20 h-20 bg-gold/20 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-gold" />
          </div>
          <h2 className="text-2xl font-bold text-offwhite mb-2">Campaign Saved</h2>
          <p className="text-offwhite/60 text-center mb-8">Your content plan is ready in the Campaigns tab.</p>
          <button 
            onClick={() => {
              setStep(1);
              setSelectedHook(null);
              setScripts(null);
              setShotDirections(null);
            }}
            className="bg-white/10 text-offwhite font-medium py-3 px-8 rounded-xl hover:bg-white/20 transition-colors"
          >
            Create Another
          </button>
        </div>
      )}
    </div>
  );
}
