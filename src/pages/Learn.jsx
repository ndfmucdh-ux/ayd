import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Search, BookOpen, Play, Image, BookMarked, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const TYPE_ICONS = { article: BookOpen, video: Play, infographic: Image, guide: BookMarked };
const TYPE_COLORS = { article: 'bg-blue-50 text-blue-600', video: 'bg-red-50 text-red-600', infographic: 'bg-purple-50 text-purple-600', guide: 'bg-forest/10 text-forest' };

export default function Learn() {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState('all');

  useEffect(() => {
    base44.entities.EducationContent.list('-created_date', 30).then(c => {
      setContent(c);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filtered = content.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.title.toLowerCase().includes(q) || c.excerpt?.toLowerCase().includes(q) || c.tags?.some(t => t.toLowerCase().includes(q));
    const matchType = activeType === 'all' || c.type === activeType;
    return matchSearch && matchType;
  });

  const featured = content.filter(c => c.isFeatured).slice(0, 3);

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <h1 className="font-bold text-2xl text-foreground">Learn</h1>
        <p className="text-muted-foreground text-sm">Science-backed wellness education</p>
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search articles, guides..."
            className="w-full pl-9 pr-3 py-2.5 bg-card border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>
      </div>

      {/* Type filter */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {['all', 'article', 'video', 'guide', 'infographic'].map(t => (
            <button key={t} onClick={() => setActiveType(t)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${activeType === t ? 'bg-forest text-white' : 'bg-card border border-border text-muted-foreground'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Featured */}
      {!search && featured.length > 0 && (
        <div className="px-4 mb-5">
          <h2 className="font-bold text-base text-foreground mb-2">Featured</h2>
          <div className="space-y-2">
            {featured.map(item => <ContentCard key={item.id} item={item} featured />)}
          </div>
        </div>
      )}

      {/* All Content */}
      <div className="px-4">
        <h2 className="font-bold text-base text-foreground mb-2">{search ? 'Search Results' : 'All Content'}</h2>
        {loading ? (
          Array(4).fill(0).map((_, i) => <div key={i} className="shimmer h-20 rounded-2xl mb-2" />)
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-4xl mb-2">📚</p>
            <p className="text-muted-foreground text-sm">No content found</p>
          </div>
        ) : (
          filtered.map(item => <ContentCard key={item.id} item={item} />)
        )}
      </div>
    </div>
  );
}

function ContentCard({ item, featured = false }) {
  const TypeIcon = TYPE_ICONS[item.type] || BookOpen;
  const typeColor = TYPE_COLORS[item.type] || TYPE_COLORS.article;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <Link to={`/learn/${item.id}`} className={`flex gap-3 ${featured ? 'bg-gradient-to-r from-forest/5 to-sage-light rounded-2xl p-3 border border-forest/10 mb-2' : 'bg-card border border-border rounded-2xl p-3 mb-2'}`}>
        {item.imageURL ? (
          <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
            <img src={item.imageURL} alt={item.title} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className={`w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 ${typeColor}`}>
            <TypeIcon className="w-6 h-6" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase ${typeColor}`}>{item.type}</span>
            {item.readTime && (
              <span className="flex items-center gap-0.5 text-[9px] text-muted-foreground"><Clock className="w-2.5 h-2.5" />{item.readTime} min</span>
            )}
          </div>
          <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2">{item.title}</h3>
          {item.excerpt && <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">{item.excerpt}</p>}
        </div>
        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 self-center" />
      </Link>
    </motion.div>
  );
}