import { useState, useEffect } from 'react';
import { Calendar, User, ArrowRight, ArrowLeft, Newspaper, Search, Tag, Clock, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface BlogProps {
  isDark?: boolean;
  onNavigate?: (page: string) => void;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  category: string;
  author_name: string;
  author_avatar: string;
  read_time: number;
  published_at: string;
}

export default function Blog({ isDark = true, onNavigate }: BlogProps) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribeMessage, setSubscribeMessage] = useState('');

  const categories = ['all', 'announcement', 'partnership', 'security', 'roadmap', 'news'];

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    const { data, error } = await supabase
      .from('blog_posts')
      .select('*')
      .order('published_at', { ascending: false });

    if (!error && data) {
      setPosts(data);
    }
    setLoading(false);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setSubscribing(true);
    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email });

    if (error) {
      if (error.code === '23505') {
        setSubscribeMessage('You are already subscribed!');
      } else {
        setSubscribeMessage('An error occurred. Please try again.');
      }
    } else {
      setSubscribeMessage('Successfully subscribed!');
      setEmail('');
    }
    setSubscribing(false);
    setTimeout(() => setSubscribeMessage(''), 3000);
  };

  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (selectedPost) {
    return (
      <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
        <div className="max-w-4xl mx-auto px-4 py-12">
          <button
            onClick={() => setSelectedPost(null)}
            className={`flex items-center gap-2 mb-8 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Blog</span>
          </button>

          {selectedPost.cover_image && (
            <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8">
              <img
                src={selectedPost.cover_image}
                alt={selectedPost.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 mb-6">
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-medium capitalize">
              {selectedPost.category}
            </span>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(selectedPost.published_at)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Clock className="w-4 h-4" />
              <span>{selectedPost.read_time} min read</span>
            </div>
          </div>

          <h1 className={`text-3xl md:text-5xl font-bold mb-6 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {selectedPost.title}
          </h1>

          <div className="flex items-center gap-4 mb-12 pb-8 border-b border-slate-700">
            {selectedPost.author_avatar && (
              <img
                src={selectedPost.author_avatar}
                alt={selectedPost.author_name}
                className="w-12 h-12 rounded-full object-cover"
              />
            )}
            <div>
              <p className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{selectedPost.author_name}</p>
              <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Author</p>
            </div>
          </div>

          <div className={`prose prose-lg max-w-none ${isDark ? 'prose-invert' : ''}`}>
            <div className={`whitespace-pre-wrap leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {selectedPost.content.split('\n').map((paragraph, i) => {
                if (paragraph.startsWith('# ')) {
                  return <h1 key={i} className={`text-3xl font-bold mt-8 mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>{paragraph.slice(2)}</h1>;
                }
                if (paragraph.startsWith('## ')) {
                  return <h2 key={i} className={`text-2xl font-bold mt-6 mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>{paragraph.slice(3)}</h2>;
                }
                if (paragraph.startsWith('- ')) {
                  return <li key={i} className="ml-6">{paragraph.slice(2)}</li>;
                }
                if (paragraph.trim() === '') return <br key={i} />;
                return <p key={i} className="mb-4">{paragraph}</p>;
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-slate-50 to-slate-100'}`}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        {onNavigate && (
          <button
            onClick={() => onNavigate('home')}
            className={`flex items-center gap-2 mb-8 transition-colors ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>
        )}

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-sm font-semibold mb-6">
            <Newspaper className="w-4 h-4" />
            News & Updates
          </div>
          <h1 className={`text-4xl md:text-5xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Yabbaa <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">Blog</span>
          </h1>
          <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Stay updated with the latest news, announcements, and insights from the Yabbaa ecosystem.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
            <input
              type="text"
              placeholder="Search articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-12 pr-4 py-3 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400' : 'bg-white border-slate-200 text-slate-900 placeholder-slate-500'
              }`}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-medium transition capitalize ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
                    : isDark
                    ? 'bg-slate-800 text-slate-400 hover:text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`rounded-2xl overflow-hidden animate-pulse ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="h-48 bg-slate-700"></div>
                <div className="p-6">
                  <div className="h-4 bg-slate-700 rounded w-1/4 mb-4"></div>
                  <div className="h-6 bg-slate-700 rounded mb-3"></div>
                  <div className="h-4 bg-slate-700 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
            <p className={`text-xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>No articles found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                onClick={() => setSelectedPost(post)}
                className={`rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl group ${
                  isDark ? 'bg-slate-800/50 border border-slate-700 hover:border-orange-500/50' : 'bg-white border border-slate-200 hover:border-orange-500/50'
                }`}
              >
                <div className="relative h-48 overflow-hidden">
                  {post.cover_image ? (
                    <img
                      src={post.cover_image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-orange-500/20 to-red-600/20 flex items-center justify-center">
                      <Newspaper className="w-12 h-12 text-orange-500/50" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
                  <div className="absolute bottom-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-orange-500 to-red-600 text-white text-xs font-medium capitalize">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-4 mb-3 text-xs">
                    <span className={`flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <Calendar className="w-3 h-3" />
                      {formatDate(post.published_at)}
                    </span>
                    <span className={`flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      <Clock className="w-3 h-3" />
                      {post.read_time} min
                    </span>
                  </div>

                  <h3 className={`text-xl font-bold mb-3 group-hover:text-orange-500 transition line-clamp-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {post.title}
                  </h3>

                  <p className={`text-sm mb-4 line-clamp-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {post.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                    <div className="flex items-center gap-2">
                      {post.author_avatar && (
                        <img src={post.author_avatar} alt={post.author_name} className="w-6 h-6 rounded-full object-cover" />
                      )}
                      <span className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{post.author_name}</span>
                    </div>
                    <span className="text-orange-500 text-sm font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                      Read <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className={`rounded-3xl p-8 md:p-12 text-center bg-gradient-to-br from-orange-500/10 to-red-600/10 border ${isDark ? 'border-orange-500/30' : 'border-orange-500/20'}`}>
          <Tag className="w-12 h-12 text-orange-500 mx-auto mb-4" />
          <h2 className={`text-3xl font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Subscribe to Our Newsletter
          </h2>
          <p className={`text-lg mb-8 max-w-2xl mx-auto ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            Get the latest updates, announcements, and exclusive insights delivered to your inbox.
          </p>
          <form onSubmit={handleSubscribe} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`flex-1 px-4 py-3 rounded-xl border transition focus:outline-none focus:ring-2 focus:ring-orange-500 ${
                isDark ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-400' : 'bg-white border-slate-200 text-slate-900 placeholder-slate-500'
              }`}
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {subscribing ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
          {subscribeMessage && (
            <p className={`mt-4 text-sm ${subscribeMessage.includes('error') ? 'text-red-400' : 'text-green-400'}`}>
              {subscribeMessage}
            </p>
          )}
          <p className={`text-sm mt-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
            No spam, unsubscribe anytime. We respect your privacy.
          </p>
        </div>
      </div>
    </div>
  );
}
