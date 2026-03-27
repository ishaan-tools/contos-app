import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, Upload, Link as LinkIcon, Type, Image as ImageIcon, Save } from 'lucide-react';

export default function Inspo() {
  const [inputType, setInputType] = useState<'url' | 'image' | 'text'>('text');
  const [inputValue, setInputValue] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      let base64 = '';
      if (imageFile) {
        base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(imageFile);
        });
      }

      const res = await fetch('/api/analyze-inspo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputValue,
          image_base64: base64 || undefined
        })
      });
      
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setLoading(true);
    try {
      await supabase.from('inspo').insert([{
        source_url: inputType === 'url' ? inputValue : null,
        source_type: inputType,
        hook_pattern: result.hook_pattern,
        content_format: result.content_format,
        emotional_trigger: result.emotional_trigger,
        why_it_works: result.why_it_works,
        tags: result.tags
      }]);
      setResult(null);
      setInputValue('');
      setImageFile(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 pb-24">
      <h1 className="text-2xl font-bold text-offwhite tracking-tight">Inspo Capture</h1>
      
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
        <div className="flex space-x-2">
          <button 
            onClick={() => setInputType('text')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center ${inputType === 'text' ? 'bg-gold text-charcoal' : 'bg-white/5 text-offwhite/60'}`}
          >
            <Type className="w-4 h-4 mr-2" /> Text
          </button>
          <button 
            onClick={() => setInputType('url')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center ${inputType === 'url' ? 'bg-gold text-charcoal' : 'bg-white/5 text-offwhite/60'}`}
          >
            <LinkIcon className="w-4 h-4 mr-2" /> URL
          </button>
          <button 
            onClick={() => setInputType('image')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center ${inputType === 'image' ? 'bg-gold text-charcoal' : 'bg-white/5 text-offwhite/60'}`}
          >
            <ImageIcon className="w-4 h-4 mr-2" /> Image
          </button>
        </div>

        {inputType === 'image' ? (
          <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center">
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageUpload} 
              className="hidden" 
              id="image-upload" 
            />
            <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center">
              <Upload className="w-8 h-8 text-gold mb-2" />
              <span className="text-offwhite/80 text-sm">
                {imageFile ? imageFile.name : 'Tap to upload screenshot'}
              </span>
            </label>
          </div>
        ) : (
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={inputType === 'url' ? "Paste TikTok, IG, or YouTube URL..." : "Describe what you saw and why it worked..."}
            className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-offwhite focus:border-gold focus:ring-1 focus:ring-gold outline-none resize-none h-32"
          />
        )}

        <button 
          onClick={handleAnalyze}
          disabled={loading || (!inputValue && !imageFile)}
          className="w-full bg-gold text-charcoal font-semibold py-4 rounded-xl flex items-center justify-center disabled:opacity-50"
        >
          {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Analyzing...</> : 'Extract Intelligence'}
        </button>
      </div>

      {result && (
        <div className="bg-gold/10 border border-gold/30 rounded-2xl p-6 space-y-4 animate-in slide-in-from-bottom-4">
          <h3 className="text-lg font-bold text-gold">Extracted Intelligence</h3>
          
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-offwhite/50 block text-xs uppercase tracking-wider mb-1">Hook Pattern</span>
              <p className="text-offwhite">{result.hook_pattern}</p>
            </div>
            <div>
              <span className="text-offwhite/50 block text-xs uppercase tracking-wider mb-1">Format</span>
              <p className="text-offwhite">{result.content_format}</p>
            </div>
            <div>
              <span className="text-offwhite/50 block text-xs uppercase tracking-wider mb-1">Emotional Trigger</span>
              <p className="text-offwhite">{result.emotional_trigger}</p>
            </div>
            <div>
              <span className="text-offwhite/50 block text-xs uppercase tracking-wider mb-1">Why It Works</span>
              <p className="text-offwhite">{result.why_it_works}</p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              {result.tags?.map((tag: string, i: number) => (
                <span key={i} className="bg-white/10 text-offwhite/80 px-2 py-1 rounded text-xs">#{tag}</span>
              ))}
            </div>
          </div>

          <button 
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-white/10 hover:bg-white/20 text-offwhite font-medium py-3 rounded-xl mt-4 flex items-center justify-center transition-colors"
          >
            <Save className="w-4 h-4 mr-2" /> Save to Library
          </button>
        </div>
      )}
    </div>
  );
}
