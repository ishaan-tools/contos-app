-- Run this in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  website text,
  instagram text,
  tiktok text,
  products jsonb,
  persona jsonb,
  voice_description text,
  voice_examples text[],
  never_say text[],
  always_say text[],
  platforms text[],
  brand_stage text,
  pricing_rules jsonb,
  performance_intelligence jsonb,
  created_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid REFERENCES brands(id),
  product_featured text,
  content_goal text,
  platform text,
  hook text,
  hook_type text,
  hook_score int,
  script_10 text,
  script_25 text,
  script_45 text,
  shot_directions jsonb,
  caption text,
  hashtags text[],
  status text,
  inspo_references uuid[],
  created_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS performance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES campaigns(id),
  brand_id uuid REFERENCES brands(id),
  reach int,
  plays int,
  watch_time_percent int,
  likes int,
  comments int,
  shares int,
  saves int,
  profile_visits int,
  link_clicks int,
  contos_score int,
  contos_verdict text,
  screenshot_url text,
  recorded_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inspo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_url text,
  source_type text,
  hook_pattern text,
  content_format text,
  emotional_trigger text,
  why_it_works text,
  relevant_brands uuid[],
  tags text[],
  screenshot_url text,
  created_at timestamp DEFAULT now()
);

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id text UNIQUE,
  pin_hash text,
  created_at timestamp DEFAULT now()
);

-- Insert pre-loaded brand
INSERT INTO brands (
  id, name, website, instagram, tiktok, products, persona, voice_description, voice_examples, never_say, always_say, platforms, brand_stage, pricing_rules
) VALUES (
  gen_random_uuid(),
  'Kalee Beauty',
  'kaleebeauty.co',
  '@kaleebeautyco',
  '@kaleebeautyco',
  '[
    {
      "name": "The Tint — 2-in-1 Lip Oil & Cheek Tint",
      "price": "CAD $26",
      "description": "5 shades: Red, Peach, Pink, Brown, Burnt Orange. Squeeze tube. One drop covers lips AND cheeks simultaneously.",
      "key_ingredients": []
    },
    {
      "name": "Sativa Kiss — Lip Restoration Serum",
      "price": "CAD $24",
      "description": "Glass roll-on. No colour. Hempseed + almond + peppermint. For everyone — no gender barrier. Non-sticky, lightweight.",
      "key_ingredients": ["Hempseed", "almond", "peppermint"]
    },
    {
      "name": "The 24-Hour Ritual — Bundle",
      "price": "CAD $44",
      "description": "1 Tint + 1 Sativa Kiss. Saves $6. Free shipping included.",
      "key_ingredients": []
    }
  ]'::jsonb,
  '{
    "name": "MAYA",
    "age_range": "35–52",
    "mindset": "urban Canadian. Done with the 10-step routine. Not anti-makeup — anti-effort. Wants to look polished without trying.",
    "responds_to": ["specificity", "real moments", "feeling seen"],
    "does_not_respond_to": ["young skin messaging", "tutorials", "brushes", "anything that looks like it was written by a brand not a person"]
  }'::jsonb,
  'Warm, honest, conversational. NOT polished ad copy. Short punchy line + human reason (not feature). Starts with a feeling, not a claim. Uses "&" not "and" in flowing copy. Quiet confidence — showing not declaring. Real moments (applying in a car, packing orders, a friend trying a shade).',
  ARRAY[
    'If choosing makeup has ever felt like work, this might feel like relief.',
    'Not trying to convince you, just showing you what I actually do.',
    'I use my lip oil on my lips + cheeks... even in a moving car.',
    'Nothing loud, nothing rushed, nothing unnecessary.',
    'Made in Toronto, created slowly, for everyday skin.'
  ],
  ARRAY['safe for kids', 'young skin', 'mom approved', 'luxury', 'routine', 'mother-daughter imagery', 'AI as hero', 'random discounts'],
  ARRAY['botanical', 'handcrafted in Toronto', 'for everyone', 'real ingredient names'],
  ARRAY['IG', 'TikTok', 'Threads', 'YouTube Shorts'],
  'Just launched (March 2026)',
  '{
    "floor_price": "Wholesale floor: $13/unit. Never below $20 retail under promotions."
  }'::jsonb
);
