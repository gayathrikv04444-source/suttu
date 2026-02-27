import { useState, useEffect, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  MessageCircle, 
  Plus, 
  Home as HomeIcon, 
  User, 
  Bell, 
  ChevronLeft, 
  MoreHorizontal,
  Send,
  Image as ImageIcon,
  Smile,
  TrendingUp,
  Clock,
  BookOpen,
  Trash2
} from 'lucide-react';
import { Confession, Comment } from './types';

// --- Components ---

const Header = ({ title, onBack, showNotifications = true }: { title: string, onBack?: () => void, showNotifications?: boolean }) => (
  <header className="sticky top-0 z-50 bg-background-light/80 ios-blur border-b border-primary/10">
    <div className="flex items-center justify-between px-4 py-3">
      {onBack ? (
        <button onClick={onBack} className="flex size-10 items-center justify-center rounded-full hover:bg-primary/10">
          <ChevronLeft className="text-slate-700" size={24} />
        </button>
      ) : (
        <div className="flex size-10 items-center justify-center text-primary">
          <Heart fill="currentColor" size={28} />
        </div>
      )}
      <h1 className="text-xl font-bold tracking-tight text-slate-900">{title}</h1>
      <div className="size-10 flex items-center justify-center">
        {showNotifications && (
          <button className="flex size-10 items-center justify-center rounded-full hover:bg-primary/10 transition-colors">
            <Bell className="text-slate-700" size={20} />
          </button>
        )}
      </div>
    </div>
  </header>
);

const BottomNav = ({ activeTab, onTabChange }: { activeTab: string, onTabChange: (tab: string) => void }) => (
  <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background-light/90 ios-blur border-t border-primary/10 pb-6 pt-2">
    <div className="flex items-center justify-around max-w-md mx-auto px-4">
      <button 
        onClick={() => onTabChange('home')}
        className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'home' ? 'text-primary' : 'text-slate-400'}`}
      >
        <HomeIcon size={24} fill={activeTab === 'home' ? 'currentColor' : 'none'} />
        <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
      </button>
      
      <button 
        onClick={() => onTabChange('create')}
        className="relative -top-4 flex flex-col items-center justify-center"
      >
        <div className="size-14 rounded-full bg-primary shadow-lg shadow-primary/40 flex items-center justify-center text-white ring-4 ring-background-light">
          <Plus size={32} />
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider mt-1 text-slate-500">Write</span>
      </button>

      <button 
        onClick={() => onTabChange('profile')}
        className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'profile' ? 'text-primary' : 'text-slate-400'}`}
      >
        <User size={24} fill={activeTab === 'profile' ? 'currentColor' : 'none'} />
        <span className="text-[10px] font-bold uppercase tracking-wider">Profile</span>
      </button>
    </div>
  </nav>
);

const ConfessionCard = ({ confession, onClick, onDelete, onLike }: { confession: Confession, onClick: () => void, onDelete?: (e: MouseEvent) => void, onLike?: (e: MouseEvent) => void, key?: number | string }) => (
  <motion.article 
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    onClick={onClick}
    className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm border border-primary/5 cursor-pointer active:scale-[0.98] transition-transform group"
  >
    {confession.image_url && (
      <div className="relative w-full aspect-[16/9] bg-slate-200">
        <img 
          src={confession.image_url} 
          alt="Confession background" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
        {confession.category === 'trending' && (
          <div className="absolute bottom-3 left-4">
            <span className="bg-primary/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Top Secret</span>
          </div>
        )}
        {onDelete && (
          <button 
            onClick={onDelete}
            className="absolute top-3 right-3 size-8 bg-black/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-colors opacity-0 group-hover:opacity-100"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    )}
    <div className={`p-4 space-y-3 ${!confession.image_url ? 'bg-gradient-to-br from-primary/5 to-transparent p-6 relative' : ''}`}>
      {!confession.image_url && onDelete && (
        <button 
          onClick={onDelete}
          className="absolute top-3 right-3 size-8 bg-primary/5 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
        >
          <Trash2 size={14} />
        </button>
      )}
      <div className="flex justify-between items-center">
        <span className="text-primary text-xs font-semibold">
          {new Date(confession.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        <span className="text-slate-400 text-xs">— {confession.nickname}</span>
      </div>
      <p className={`leading-relaxed text-slate-800 ${!confession.image_url ? 'text-xl font-bold italic leading-snug' : 'text-lg font-medium'}`}>
        {confession.content}
      </p>
      <div className="pt-2 border-t border-primary/5 flex items-center gap-4">
        <button 
          onClick={(e) => { e.stopPropagation(); onLike?.(e); }}
          className="flex items-center gap-1.5 text-primary hover:scale-110 transition-transform active:scale-95"
        >
          <Heart size={18} fill="currentColor" />
          <span className="text-sm font-bold">{confession.likes_count}</span>
        </button>
        <div className="flex items-center gap-1.5 text-slate-500">
          <MessageCircle size={18} />
          <span className="text-sm font-bold">View</span>
        </div>
      </div>
    </div>
  </motion.article>
);

// --- Views ---

const HomeView = ({ onNavigate }: { onNavigate: (view: string) => void }) => {
  const [recent, setRecent] = useState<Confession[]>([]);

  useEffect(() => {
    fetch('/api/confessions?category=trending')
      .then(res => res.json())
      .then(setRecent);
  }, []);

  const handleLike = async (e: MouseEvent, id: any) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/confessions/${id}/like`, { method: 'POST' });
      const data = await res.json();
      setRecent(prev => prev.map(c => String(c.id) === String(id) ? { ...c, likes_count: data.likes_count } : c));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col gap-8 pb-24">
      <div className="px-4 pt-4">
        <div className="relative rounded-2xl bg-gradient-to-br from-primary to-rose-400 p-8 text-white overflow-hidden shadow-xl shadow-primary/20">
          <div className="relative z-10 space-y-4">
            <h2 className="text-4xl font-bold leading-tight">Confess Your Heart</h2>
            <p className="text-white/90 text-lg">Share your secrets, crushes, and love anonymously.</p>
            <div className="flex flex-col gap-3 pt-4">
              <button 
                onClick={() => onNavigate('create')}
                className="w-full bg-white text-primary font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <Plus size={20} /> Write a Confession
              </button>
              <button 
                onClick={() => onNavigate('feed')}
                className="w-full bg-white/20 backdrop-blur-md text-white font-bold py-4 rounded-xl border border-white/30 flex items-center justify-center gap-2 active:scale-95 transition-transform"
              >
                <BookOpen size={20} /> View Confessions
              </button>
            </div>
          </div>
          <Heart className="absolute -right-8 -bottom-8 text-white/10 size-64 rotate-12" />
        </div>
      </div>

      <section className="px-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent Whispers</h3>
          <button onClick={() => onNavigate('feed')} className="text-primary text-sm font-bold">See all</button>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {recent.slice(0, 2).map(c => (
            <div 
              key={c.id} 
              onClick={() => onNavigate(`detail-${c.id}`)}
              className="bg-white p-4 rounded-2xl border border-primary/5 shadow-sm space-y-3 cursor-pointer active:scale-95 transition-transform flex flex-col justify-between"
            >
              <p className="text-slate-600 text-sm line-clamp-3 italic">"{c.content}"</p>
              <button 
                onClick={(e) => handleLike(e, c.id)}
                className="flex items-center gap-1 text-primary hover:scale-110 transition-transform active:scale-90 w-fit"
              >
                <Heart size={12} fill="currentColor" />
                <span className="text-[10px] font-bold">{c.likes_count}</span>
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const FeedView = ({ onNavigate }: { onNavigate: (view: string) => void }) => {
  const [tab, setTab] = useState('trending');
  const [confessions, setConfessions] = useState<Confession[]>([]);

  const fetchConfessions = () => {
    fetch(`/api/confessions?category=${tab}`)
      .then(res => res.json())
      .then(setConfessions);
  };

  useEffect(() => {
    fetchConfessions();
  }, [tab]);

  const handleDelete = async (e: MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/confessions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchConfessions();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLike = async (e: MouseEvent, id: any) => {
    e.stopPropagation();
    try {
      const res = await fetch(`/api/confessions/${id}/like`, { method: 'POST' });
      const data = await res.json();
      setConfessions(prev => prev.map(c => String(c.id) === String(id) ? { ...c, likes_count: data.likes_count } : c));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="flex px-4 gap-8 bg-white/50 ios-blur sticky top-[64px] z-40 border-b border-primary/5">
        <button 
          onClick={() => setTab('trending')}
          className={`flex flex-col items-center justify-center border-b-2 pb-2 pt-3 transition-all ${tab === 'trending' ? 'border-primary text-primary' : 'border-transparent text-slate-400'}`}
        >
          <span className="text-sm font-bold">Trending</span>
        </button>
        <button 
          onClick={() => setTab('recent')}
          className={`flex flex-col items-center justify-center border-b-2 pb-2 pt-3 transition-all ${tab === 'recent' ? 'border-primary text-primary' : 'border-transparent text-slate-400'}`}
        >
          <span className="text-sm font-bold">Recent</span>
        </button>
        <button 
          onClick={() => setTab('my')}
          className={`flex flex-col items-center justify-center border-b-2 pb-2 pt-3 transition-all ${tab === 'my' ? 'border-primary text-primary' : 'border-transparent text-slate-400'}`}
        >
          <span className="text-sm font-bold">My Posts</span>
        </button>
      </div>

      <div className="px-4 flex flex-col gap-4">
        {confessions.map(c => (
          <ConfessionCard 
            key={c.id} 
            confession={c} 
            onClick={() => onNavigate(`detail-${c.id}`)} 
            onDelete={(e) => handleDelete(e, c.id)}
            onLike={(e) => handleLike(e, c.id)}
          />
        ))}
      </div>
    </div>
  );
};

const CreateView = ({ onBack }: { onBack: () => void }) => {
  const [content, setContent] = useState('');
  const [nickname, setNickname] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setIsSubmitting(true);
    try {
      await fetch('/api/confessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, nickname: nickname || 'Anonymous' })
      });
      onBack();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary-soft p-4 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="size-10 flex items-center justify-center rounded-full bg-white shadow-sm">
          <Plus className="rotate-45 text-slate-400" />
        </button>
        <h2 className="text-lg font-bold text-slate-900">New Confession</h2>
        <div className="size-10" />
      </div>

      <div className="flex flex-col items-center gap-2">
        <Heart className="text-primary size-12" fill="currentColor" />
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-xl shadow-primary/5 space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Message</label>
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your heart?"
            className="w-full h-48 bg-slate-50 rounded-2xl p-4 border-none focus:ring-2 focus:ring-primary/20 text-slate-800 placeholder:text-slate-400 resize-none"
          />
          <div className="text-right text-[10px] text-slate-400 font-bold">{content.length}/500</div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-bold uppercase tracking-widest text-primary">Your Nickname</label>
          <div className="flex items-center gap-3 bg-slate-50 rounded-full px-4 py-3">
            <Smile className="text-primary/40" size={20} />
            <input 
              type="text" 
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Anonymous"
              className="bg-transparent border-none focus:ring-0 text-slate-800 placeholder:text-slate-400 w-full"
            />
          </div>
        </div>
      </div>

      <button 
        onClick={handleSubmit}
        disabled={isSubmitting || !content.trim()}
        className="mt-auto w-full bg-primary text-white font-bold py-5 rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50 disabled:active:scale-100"
      >
        {isSubmitting ? 'Sending...' : 'Send with Love'} <Heart size={18} fill="currentColor" />
      </button>
      
      <p className="text-center text-[10px] text-slate-400 font-bold underline">Content Guidelines</p>
    </div>
  );
};

const DetailView = ({ id, onBack }: { id: number, onBack: () => void }) => {
  const [confession, setConfession] = useState<Confession | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isLiking, setIsLiking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    // In a real app we'd fetch specific confession, but here we'll just find it from the list
    fetch('/api/confessions')
      .then(res => res.json())
      .then((data: Confession[]) => {
        const found = data.find(c => String(c.id) === String(id));
        if (found) setConfession(found);
      });
    
    fetch(`/api/confessions/${id}/comments`)
      .then(res => res.json())
      .then(setComments);
  }, [id]);

  const handleLike = async () => {
    if (isLiking) return;
    setIsLiking(true);
    try {
      const res = await fetch(`/api/confessions/${id}/like`, { method: 'POST' });
      const data = await res.json();
      if (confession) setConfession({ ...confession, likes_count: data.likes_count });
    } finally {
      setIsLiking(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/confessions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onBack();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    const res = await fetch(`/api/confessions/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: newComment, nickname: 'Anonymous' })
    });
    if (res.ok) {
      setNewComment('');
      fetch(`/api/confessions/${id}/comments`).then(res => res.json()).then(setComments);
    }
  };

  if (!confession) return <div className="p-8 text-center text-primary">Loading...</div>;

  return (
    <div className="flex flex-col min-h-screen bg-background-light pb-24">
      <Header title="Confession" onBack={onBack} />
      
      <div className="p-4 space-y-6">
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-primary/5">
          {confession.image_url ? (
            <div className="w-full aspect-video">
              <img src={confession.image_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
          ) : (
            <div className="w-full h-32 bg-gradient-to-br from-primary/10 to-rose-100 flex items-center justify-center">
              <Heart className="text-primary/20 size-16" fill="currentColor" />
            </div>
          )}
          <div className="p-6 space-y-4">
            <p className="text-xl font-medium leading-relaxed text-slate-800">
              {confession.content}
            </p>
            <div className="flex items-center justify-between pt-4 border-t border-primary/5">
              <div className="space-y-0.5">
                <div className="text-primary font-bold text-sm">{confession.nickname}</div>
                <div className="text-slate-400 text-xs">Posted {new Date(confession.created_at).toLocaleDateString()}</div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="bg-slate-100 text-slate-400 p-2 rounded-full hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
                  title="Delete confession"
                >
                  <Trash2 size={18} />
                </button>
                <button 
                  onClick={handleLike}
                  className="bg-primary text-white px-4 py-2 rounded-full flex items-center gap-2 font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform"
                >
                  <Heart size={16} fill="currentColor" /> {confession.likes_count}
                </button>
              </div>
            </div>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-bold text-slate-900">Thoughts ({comments.length})</h3>
            <div className="flex items-center gap-1 text-slate-400 text-xs font-bold">
              Newest First <MoreHorizontal size={14} className="rotate-90" />
            </div>
          </div>

          <div className="space-y-4">
            {comments.map(comment => (
              <div key={comment.id} className="flex gap-3">
                <div className={`size-10 rounded-full flex items-center justify-center shrink-0 ${comment.is_author ? 'bg-primary text-white' : 'bg-rose-100 text-primary'}`}>
                  {comment.is_author ? <Heart size={16} fill="currentColor" /> : <User size={16} />}
                </div>
                <div className="flex-1 bg-white p-4 rounded-2xl rounded-tl-none border border-primary/5 shadow-sm space-y-1">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${comment.is_author ? 'text-primary' : 'text-slate-400'}`}>
                      {comment.nickname} {comment.is_author ? 'OP' : ''}
                    </span>
                    <span className="text-[10px] text-slate-300">
                      {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-700 text-sm leading-relaxed">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 ios-blur border-t border-primary/5">
        <div className="max-w-md mx-auto flex items-center gap-3 bg-slate-50 rounded-full px-4 py-2 border border-primary/10">
          <ImageIcon className="text-slate-400" size={20} />
          <input 
            type="text" 
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share a sweet thought..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-800 text-sm"
          />
          <button 
            onClick={handleAddComment}
            className="size-10 rounded-full bg-primary text-white flex items-center justify-center shadow-lg shadow-primary/20 active:scale-95 transition-transform"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState('home'); // home, feed, create, profile, detail-X
  const [activeTab, setActiveTab] = useState('home');

  const handleNavigate = (newView: string) => {
    setView(newView);
    if (newView === 'home' || newView === 'feed' || newView === 'profile') {
      setActiveTab(newView);
    }
  };

  const renderView = () => {
    if (view === 'home') return <HomeView onNavigate={handleNavigate} />;
    if (view === 'feed') return <FeedView onNavigate={handleNavigate} />;
    if (view === 'create') return <CreateView onBack={() => handleNavigate('home')} />;
    if (view.startsWith('detail-')) {
      const id = parseInt(view.split('-')[1]);
      return <DetailView id={id} onBack={() => handleNavigate('feed')} />;
    }
    return <div className="p-8 text-center">Profile View Coming Soon</div>;
  };

  return (
    <div className="max-w-md mx-auto min-h-screen bg-background-light relative">
      {view !== 'create' && !view.startsWith('detail-') && (
        <Header title={view === 'home' ? 'Pink Valentine' : view.charAt(0).toUpperCase() + view.slice(1)} />
      )}
      
      <main>
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {view !== 'create' && !view.startsWith('detail-') && (
        <BottomNav activeTab={activeTab} onTabChange={handleNavigate} />
      )}
    </div>
  );
}
