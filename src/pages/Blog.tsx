import { Calendar, User, ArrowRight, Leaf, Waves, Wind } from 'lucide-react';

interface BlogPost {
  id: number;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  image: string;
  icon: any;
  iconColor: string;
}

export default function Blog() {
  const posts: BlogPost[] = [
    {
      id: 1,
      title: "1,000 Trees Planted: Our First Milestone",
      excerpt: "Thanks to our amazing community, we've successfully planted 1,000 trees in partnership with One Tree Planted across 5 reforestation sites in Brazil and Indonesia.",
      date: "Nov 25, 2025",
      author: "Yabbaa Team",
      category: "Reforestation",
      image: "reforestation",
      icon: Leaf,
      iconColor: "text-green-500"
    },
    {
      id: 2,
      title: "Ocean Cleanup Partnership Announcement",
      excerpt: "We're excited to announce our partnership with The Ocean Cleanup. Every YAB transaction now contributes to removing plastic from our oceans.",
      date: "Nov 20, 2025",
      author: "Sarah Chen",
      category: "Ocean Conservation",
      image: "ocean",
      icon: Waves,
      iconColor: "text-blue-500"
    },
    {
      id: 3,
      title: "50 Local Merchants Join Yabbaa Network",
      excerpt: "Local businesses are embracing green commerce. Meet the first 50 merchants accepting Yabbaa Token (YAB) and making a positive environmental impact.",
      date: "Nov 15, 2025",
      author: "Mike Rodriguez",
      category: "Merchants",
      image: "merchants",
      icon: Leaf,
      iconColor: "text-green-500"
    },
    {
      id: 4,
      title: "Carbon Offset Impact Report Q4 2025",
      excerpt: "Our quarterly transparency report shows 127 tons of CO2 offset through renewable energy projects. See the detailed breakdown and verification.",
      date: "Nov 10, 2025",
      author: "Dr. Emma Wilson",
      category: "Impact Report",
      image: "carbon",
      icon: Wind,
      iconColor: "text-orange-500"
    },
    {
      id: 5,
      title: "How Your Daily Coffee Can Save the Planet",
      excerpt: "Small purchases make big impacts. Learn how paying with Yabbaa (YAB) at your local coffee shop contributes to reforestation and ocean cleanup.",
      date: "Nov 5, 2025",
      author: "Alex Turner",
      category: "Education",
      image: "coffee",
      icon: Leaf,
      iconColor: "text-green-500"
    },
    {
      id: 6,
      title: "Meet the Founders: Building Green Commerce",
      excerpt: "An exclusive interview with Yabbaa Token founders about their vision for combining blockchain technology with environmental action.",
      date: "Oct 28, 2025",
      author: "Yabbaa Team",
      category: "Team",
      image: "team",
      icon: Leaf,
      iconColor: "text-green-500"
    }
  ];

  const categories = ["All", "Reforestation", "Ocean Conservation", "Merchants", "Impact Report", "Education"];

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      <div className="pt-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-12 text-center">
          <div className="inline-flex items-center space-x-2 bg-green-500/10 border border-green-500/30 rounded-full px-4 py-2 mb-6">
            <Leaf className="w-4 h-4 text-green-500" />
            <span className="text-green-400 text-sm font-medium">Environmental Impact Stories</span>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">Blog & News</h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto">
            Read about our environmental impact, merchant success stories, and the latest updates from the Yabbaa Token ecosystem.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 mb-12 justify-center">
          {categories.map((category) => (
            <button
              key={category}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                category === "All"
                  ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
                  : "bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {posts.map((post) => {
            const Icon = post.icon;
            return (
              <article
                key={post.id}
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl overflow-hidden hover:border-green-500/50 transition group cursor-pointer"
              >
                <div className="relative h-48 bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                  <div className={`bg-gradient-to-br from-green-500/20 to-emerald-600/20 w-20 h-20 rounded-2xl flex items-center justify-center`}>
                    <Icon className={`w-10 h-10 ${post.iconColor}`} />
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="bg-green-500/20 text-green-400 text-xs px-2 py-1 rounded">
                      {post.category}
                    </span>
                    <span className="text-slate-500 text-xs flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {post.date}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-green-400 transition">
                    {post.title}
                  </h3>

                  <p className="text-slate-400 text-sm mb-4 line-clamp-3">
                    {post.excerpt}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4 text-slate-500" />
                      <span className="text-slate-500 text-sm">{post.author}</span>
                    </div>
                    <button className="text-green-500 text-sm font-semibold flex items-center space-x-1 hover:text-green-400 transition">
                      <span>Read More</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="bg-gradient-to-br from-green-500/10 to-emerald-600/10 border border-green-500/30 rounded-2xl p-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Stay Updated</h2>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
            Subscribe to our monthly newsletter to receive impact reports, environmental stories, and exclusive updates from the Yabbaa Token ecosystem.
          </p>
          <form className="max-w-md mx-auto flex gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-slate-800 text-white px-4 py-3 rounded-lg border border-slate-700 focus:border-green-500 focus:outline-none transition"
            />
            <button
              type="submit"
              className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition"
            >
              Subscribe
            </button>
          </form>
          <p className="text-sm text-slate-500 mt-4">
            No spam, unsubscribe anytime. We respect your privacy.
          </p>
        </div>
      </div>
    </div>
  );
}
