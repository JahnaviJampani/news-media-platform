
import { Link, useParams } from 'react-router-dom';
import { Clock, ArrowLeft, UserCircle, CalendarDays } from 'lucide-react';
import CategoryBar from '../../components/reader/CategoryBar';

const sampleArticles = [
  {
    id: 'sample-1',
    category: 'Technology',
    title: 'How Artificial Intelligence Is Changing the Way We Work',
    summary: 'Explore how emerging technologies are influencing workplaces, industries and everyday tasks.',
    author: 'Technology Desk',
    publishedAt: '14 December 2026',
    readTime: 5,
    content: [
      'Artificial intelligence is becoming an important part of modern workplaces. From automating repetitive tasks to helping people analyse information, AI-powered tools are changing how organisations approach everyday work.',
      'Businesses are exploring new ways to use these technologies to improve productivity, support decision-making and create better digital experiences. These developments are also encouraging employees to build new skills and adapt to changing job requirements.',
      'However, the growing use of artificial intelligence brings important questions about privacy, responsible use, accuracy and the future of employment. Organisations need to consider these issues while introducing new technologies.',
      'As technology continues to evolve, understanding artificial intelligence will become increasingly valuable for individuals, businesses and communities.'
    ],
  },
  {
    id: 'sample-2',
    category: 'Business',
    title: 'The Changing Landscape of Small Businesses',
    summary: 'A look at how small businesses are adapting to an increasingly digital economy.',
    author: 'Business Desk',
    publishedAt: '14 December 2026',
    readTime: 4,
    content: [
      'Small businesses play an important role in local economies. Digital tools are creating new opportunities for these businesses to reach customers and manage their operations.',
      'Online platforms, digital payments and customer communication tools can help businesses improve their services and reach wider audiences.',
      'Adapting to these changes requires planning, investment and an understanding of customer needs.'
    ],
  },
  {
    id: 'sample-3',
    category: 'Science',
    title: 'Why Scientific Research Matters for Everyday Life',
    summary: 'Discover how research and innovation can contribute to a better-informed society.',
    author: 'Science Desk',
    publishedAt: '14 December 2026',
    readTime: 6,
    content: [
      'Scientific research helps us understand the world and find solutions to complex problems. It contributes to developments in healthcare, communication, agriculture and environmental protection.',
      'Research also helps people make informed decisions by providing evidence and improving our understanding of different subjects.',
      'Supporting scientific education and responsible research can create opportunities for future innovation.'
    ],
  },
  {
    id: 'sample-4',
    category: 'India',
    title: 'Understanding the Growth of Digital Services in India',
    summary: 'An overview of digital services and their growing role in everyday activities.',
    author: 'India Desk',
    publishedAt: '14 December 2026',
    readTime: 4,
    content: [
      'Digital services have become increasingly relevant to everyday activities, including communication, payments, education and access to information.',
      'As digital access expands, improving digital literacy and online safety remains important for individuals and communities.',
      'Continued development of accessible digital services can help more people participate in the digital economy.'
    ],
  },
  {
    id: 'sample-5',
    category: 'Sports',
    title: 'How Technology Is Transforming Modern Sports',
    summary: 'From performance analysis to fan experiences, technology is changing the sporting world.',
    author: 'Sports Desk',
    publishedAt: '14 December 2026',
    readTime: 3,
    content: [
      'Technology is changing several aspects of modern sports, including athlete training, performance analysis and the way audiences follow competitions.',
      'Digital tools can help coaches study performance and help athletes understand areas where they can improve.',
      'Technology is also creating new ways for fans to follow and engage with sporting events.'
    ],
  },
  {
    id: 'sample-6',
    category: 'Health',
    title: 'Building Healthy Habits in a Busy World',
    summary: 'Simple ideas for making healthier everyday choices and maintaining a balanced routine.',
    author: 'Health Desk',
    publishedAt: '14 December 2026',
    readTime: 5,
    content: [
      'Maintaining healthy habits can be challenging when everyday schedules become busy. Small and consistent changes can make routines easier to manage.',
      'Regular physical activity, balanced meals, sufficient sleep and time for relaxation are important parts of a healthy lifestyle.',
      'Building realistic routines and making gradual improvements can help people maintain healthier habits over time.'
    ],
  },
];

function ArticleDetails() {
  const { id } = useParams();

  const article = sampleArticles.find((item) => item.id === id);

  if (!article) {
    return (
      <div className="container article-not-found">
        <h2>Article Not Found</h2>
        <p>The article you're looking for doesn't exist.</p>
        <Link to="/" className="read-more">
          <ArrowLeft size={17} /> Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="article-details-page">
      <CategoryBar />

      <div className="container">
        <Link to="/" className="article-back-link">
          <ArrowLeft size={17} /> Back to Home
        </Link>

        <article className="article-details">
          <header className="article-header">
            <span className="news-category">{article.category}</span>

            <h1>{article.title}</h1>

            <p className="article-summary">{article.summary}</p>

            <div className="article-meta">
              <span><UserCircle size={17} /> {article.author}</span>
              <span><CalendarDays size={16} /> {article.publishedAt}</span>
              <span><Clock size={16} /> {article.readTime} min read</span>
            </div>
          </header>

          <div className="article-featured-image">
            <span>NEWS.MEDIA</span>
          </div>

          <div className="article-body">
            {article.content.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="article-footer">
            <span>Published by NEWS.MEDIA</span>
            <Link to="/" className="read-more">
              <ArrowLeft size={16} /> Back to Latest News
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}

export default ArticleDetails;
