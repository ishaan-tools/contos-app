import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, PlayCircle, Calendar } from 'lucide-react';

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('*, brands(name)')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setCampaigns(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 text-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-offwhite tracking-tight">Campaigns</h1>
      
      <div className="space-y-4">
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-colors cursor-pointer">
            <div className="flex justify-between items-start mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gold bg-gold/10 px-2 py-1 rounded">
                {campaign.status}
              </span>
              <div className="flex items-center text-xs text-offwhite/40">
                <Calendar className="w-3 h-3 mr-1" />
                {new Date(campaign.created_at).toLocaleDateString()}
              </div>
            </div>
            
            <h3 className="text-sm font-medium text-offwhite/60 mb-1">
              {campaign.brands?.name} • {campaign.product_featured}
            </h3>
            <p className="text-lg text-offwhite font-medium leading-snug line-clamp-2 mb-4">
              "{campaign.hook}"
            </p>
            
            <div className="flex justify-between items-center pt-3 border-t border-white/10">
              <span className="text-xs text-offwhite/50">{campaign.platform}</span>
              <button className="text-gold text-sm font-medium flex items-center">
                <PlayCircle className="w-4 h-4 mr-1" /> View
              </button>
            </div>
          </div>
        ))}

        {campaigns.length === 0 && (
          <div className="text-center py-12 text-offwhite/40">
            <p>No campaigns yet. Head to Create to start.</p>
          </div>
        )}
      </div>
    </div>
  );
}
