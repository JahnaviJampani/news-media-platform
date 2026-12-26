import bcrypt from 'bcryptjs';

// Creates default admin and reader accounts for initial application data.
// Passwords are hashed before being stored in the seed records.
export function createSeedUsers() {
  const now = new Date().toISOString();

  return [
    {
      id: 'user-admin-1',
      name: 'Admin Editor',
      email: 'admin@newsmedia.com',
      passwordHash: bcrypt.hashSync('Admin@1234', 10),
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'user-reader-1',
      name: 'Sample Reader',
      email: 'reader@newsmedia.com',
      passwordHash: bcrypt.hashSync('Reader@1234', 10),
      role: 'user',
      createdAt: now,
      updatedAt: now,
    },
  ];
}

// Provides sample articles for initializing the application.
// Includes published articles across different categories and one draft article.
export function createSeedArticles() {
  return [
    {
      id: 'article-1',
      title: 'The Future of Digital Innovation: Ideas Shaping Tomorrow',
      slug: 'the-future-of-digital-innovation-ideas-shaping-tomorrow',
      summary:
        'Technology, research and new ideas continue to influence how people live, work and connect across the globe.',
      content:
        'Technology, scientific research, and new digital workflows are transforming every industry.\n\nFrom smarter automation to accessible online tools, organizations are rethinking how teams collaborate and serve communities.\n\nExperts emphasize that responsible design, transparency, and continuous learning remain essential as digital adoption accelerates.',
      category: 'Technology',
      imageUrl:
        'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      author: 'NEWS.MEDIA Editorial Team',
      tags: ['technology', 'innovation', 'ai', 'digital'],
      status: 'Published',
      isFeatured: true,
      views: 1420,
      readTime: 5,
      publishedAt: '2026-12-14T08:00:00.000Z',
      createdAt: '2026-12-14T07:30:00.000Z',
      updatedAt: '2026-12-14T08:00:00.000Z',
    },
    {
      id: 'article-2',
      title: 'How Artificial Intelligence Is Changing the Way We Work',
      slug: 'how-artificial-intelligence-is-changing-the-way-we-work',
      summary:
        'Explore how emerging technologies are influencing workplaces, industries and everyday tasks.',
      content:
        'Artificial intelligence is becoming an important part of modern workplaces. From automating repetitive tasks to helping teams analyze information, AI-powered tools are changing everyday work.\n\nOrganizations are focusing on pairing technical tools with strong privacy and accuracy standards.',
      category: 'Technology',
      imageUrl:
        'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
      author: 'Technology Desk',
      tags: ['ai', 'workplace', 'automation', 'tech'],
      status: 'Published',
      isFeatured: false,
      views: 980,
      readTime: 4,
      publishedAt: '2026-12-13T10:30:00.000Z',
      createdAt: '2026-12-13T10:00:00.000Z',
      updatedAt: '2026-12-13T10:30:00.000Z',
    },
    {
      id: 'article-3',
      title: 'The Changing Landscape of Small Businesses',
      slug: 'the-changing-landscape-of-small-businesses',
      summary:
        'A look at how small businesses are adapting to an increasingly digital economy.',
      content:
        'Small businesses play a vital role in local economies. Digital storefronts, online payments, and direct customer communication tools are opening new markets for independent owners.\n\nAdapting thoughtfully helps small teams grow sustainably while keeping close ties with local customers.',
      category: 'Business',
      imageUrl:
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
      author: 'Business Desk',
      tags: ['business', 'economy', 'small-business', 'finance'],
      status: 'Published',
      isFeatured: false,
      views: 640,
      readTime: 4,
      publishedAt: '2026-12-12T15:00:00.000Z',
      createdAt: '2026-12-12T14:30:00.000Z',
      updatedAt: '2026-12-12T15:00:00.000Z',
    },
    {
      id: 'article-4',
      title: 'Global Policy Leaders Meet to Discuss Clean Energy Transitions',
      slug: 'global-policy-leaders-meet-to-discuss-clean-energy-transitions',
      summary:
        'Lawmakers and policy researchers outline practical milestones for grid modernization and public infrastructure.',
      content:
        'Delegates from multiple regions gathered this week to review energy resilience and grid investment targets.\n\nPolicy analysts highlighted cross-border cooperation and streamlined permitting as key factors for meeting next-decade infrastructure goals.',
      category: 'Politics',
      imageUrl:
        'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=1200&q=80',
      author: 'Politics Desk',
      tags: ['politics', 'policy', 'energy', 'governance'],
      status: 'Published',
      isFeatured: true,
      views: 1150,
      readTime: 5,
      publishedAt: '2026-12-11T12:00:00.000Z',
      createdAt: '2026-12-11T11:20:00.000Z',
      updatedAt: '2026-12-11T12:00:00.000Z',
    },
    {
      id: 'article-5',
      title: 'How Technology Is Transforming Modern Sports',
      slug: 'how-technology-is-transforming-modern-sports',
      summary:
        'From performance analytics to fan experiences, data and video tools are reshaping modern athletics.',
      content:
        'Coaches and athletes increasingly rely on biomechanics and real-time analytics to sharpen training and prevent injuries.\n\nMeanwhile, broadcast innovations are giving fans closer insight into strategy and live match dynamics.',
      category: 'Sports',
      imageUrl:
        'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
      author: 'Sports Desk',
      tags: ['sports', 'analytics', 'athletics', 'tournaments'],
      status: 'Published',
      isFeatured: false,
      views: 830,
      readTime: 3,
      publishedAt: '2026-12-10T18:00:00.000Z',
      createdAt: '2026-12-10T17:15:00.000Z',
      updatedAt: '2026-12-10T18:00:00.000Z',
    },
    {
      id: 'article-6',
      title: 'Why Scientific Research Matters for Everyday Life',
      slug: 'why-scientific-research-matters-for-everyday-life',
      summary:
        'Discover how basic research and innovation contribute to healthcare, agriculture, and a better-informed society.',
      content:
        'Scientific research helps society solve complex challenges across medicine, clean water, and climate resilience.\n\nSustained investment in laboratories and STEM education strengthens long-term innovation.',
      category: 'Science',
      imageUrl:
        'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',
      author: 'Science Desk',
      tags: ['science', 'research', 'discovery', 'innovation'],
      status: 'Published',
      isFeatured: false,
      views: 510,
      readTime: 6,
      publishedAt: '2026-12-09T09:00:00.000Z',
      createdAt: '2026-12-09T08:30:00.000Z',
      updatedAt: '2026-12-09T09:00:00.000Z',
    },
    {
      id: 'article-7',
      title: 'Independent Cinema Gains Momentum at International Festivals',
      slug: 'independent-cinema-gains-momentum-at-international-festivals',
      summary:
        'Emerging filmmakers and regional studios are reaching wider global audiences through curated festival releases.',
      content:
        'Independent storytelling continues to thrive as audiences seek fresh voices and original cinema.\n\nFestival programmers noted record international submissions across drama, documentary, and animation.',
      category: 'Entertainment',
      imageUrl:
        'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
      author: 'Entertainment Desk',
      tags: ['entertainment', 'cinema', 'film', 'culture'],
      status: 'Published',
      isFeatured: false,
      views: 720,
      readTime: 4,
      publishedAt: '2026-12-08T14:00:00.000Z',
      createdAt: '2026-12-08T13:20:00.000Z',
      updatedAt: '2026-12-08T14:00:00.000Z',
    },
    {
      id: 'article-8',
      title: 'Upcoming Quarterly Market Outlook (Draft)',
      slug: 'upcoming-quarterly-market-outlook-draft',
      summary:
        'Preliminary editorial notes on upcoming quarterly earnings and sector forecasts.',
      content:
        'Draft analysis covering manufacturing, software exports, and consumer retail indicators ahead of quarterly reports.',
      category: 'Business',
      imageUrl: '',
      author: 'Business Desk',
      tags: ['markets', 'draft', 'outlook'],
      status: 'Draft',
      isFeatured: false,
      views: 0,
      readTime: 2,
      publishedAt: null,
      createdAt: '2026-12-14T09:00:00.000Z',
      updatedAt: '2026-12-14T09:00:00.000Z',
    },
  ].map((article) => ({
    ...article,
    // Assigns the seeded admin account as the author of every sample article.
    authorId: 'user-admin-1',
  }));
}