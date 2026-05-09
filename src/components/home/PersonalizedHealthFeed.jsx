import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { BookOpen, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

// Map health goals to EducationContent category keywords
const GOAL_CATEGORY_MAP = {
  'Energy': ['Energy', 'energy', 'fatigue', 'vitality'],
  'Stress Relief': ['Stress', 'stress', 'anxiety', 'calm', 'adaptogen'],
  'Better Sleep': ['Sleep', 'sleep', 'rest', 'melatonin'],
  'Immunity Boost': ['Immunity', 'immunity', 'immune', 'vitamin c'],
  'Heart Health': ['Heart', 'heart', 'cardiovascular'],
  'Weight Management': ['Weight', 'metabolism', 'fat'],
  'Mental Clarity': ['Brain', 'brain', 'focus', 'cognitive', 'nootropic'],
  'Muscle Recovery': ['Muscle', 'recovery', 'protein', 'magnesium'],
  'Prostate Health': ['Prostate', 'prostate', "men's health"],
  'Anti-Aging': ['Anti-aging', 'antioxidant', 'longevity'],
};

const TYPE_CONFIG = {
  article: { label: 'Article', color: 'bg-blue-50 text-blue-600' },
  video: { label: 'Video', color: 'bg-red-50 text-red-600' },
  infographic: { label: 'Infographic', color: 'bg-purple-50 text-purple-600' },
  guide: { label: 'Guide', color: 'bg-green-50 text-green-600' },
};

export default function PersonalizedHealthFeed({ goals = [] }) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const all = await base44.entities.EducationContent.list('-created_date', 50);

        // Score each article by how many of the user's goals it matches
        const keywords = goals.flatMap(g => GOAL_CATEGORY_MAP[g] || []).map(k => k.toLowerCase());

        const scored = all.map(item => {
          const text = `${item.title} ${item.category} ${(item.tags || []).join(' ')} ${item.excerpt || ''}`.toLowerCase();
          const score = keywords.filter(kw => text.includes(kw)).length;
          return { ...item, score };
        });

        // Sort by relevance, then featured, then recency
        const sorted = scored.sort((a, b) => {
          if (b.score !== a.score) return b.score - a.score;
          if (b.isFeatured !== a.isFeatured) return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
          return 0;
        });

        setArticles(sorted.slice(0, 4));
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    load();
  }, [goals.join(',')]);

  if (!loading && articles.length === 0) return null;

  return (
    <div className="px-4 mt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-forest" />
          <div>
            <h2 className="font-bold text-foreground text-base">For You</h2>
            <p className="text-[10px] text-muted-foreground">Based on your health goals</p>
          </div>
        </div>
        <Link to="/learn" className="text-xs font-semibold text-forest flex items-center gap-0.5">
          See all <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {loading ? (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {[1, 2, 3].map(i => <div key={i} className="shimmer flex-shrink-0 w-52 h-28 rounded-2xl" />)}
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
          {articles.map((item, i) => {
            const typeConf = TYPE_CONFIG[item.type] || TYPE_CONFIG.article;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex-shrink-0 w-52 bg-card rounded-2xl border border-border shadow-card overflow-hidden"
              >
                {item.imageURL ? (
                  <div className="w-full h-24 bg-sage-light overflow-hidden">
                    <img src={item.imageURL} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-full h-16 bg-gradient-to-br from-sage-light to-cream flex items-center justify-center">
                    <span className="text-3xl">🌿</span>
                  </div>
                )}
                <div className="p-2.5">
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${typeConf.color}`}>{typeConf.label}</span>
                  <p className="text-xs font-semibold text-foreground mt-1 line-clamp-2 leading-snug">{item.title}</p>
                  {item.readTime && (
                    <p className="text-[10px] text-muted-foreground mt-1">{item.readTime} min read</p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}