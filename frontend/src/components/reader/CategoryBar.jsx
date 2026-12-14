
import { Link } from 'react-router-dom';

function CategoryBar() {
  const categories = [
    'World',
    'India',
    'Politics',
    'Business',
    'Technology',
    'Science',
    'Sports',
    'Entertainment',
    'Health'
  ];

  return (
    <div className="category-bar">
      <div className="category-container">

        <Link to="/" className="category-home">
          Home
        </Link>

        {categories.map((category) => (
          <Link
            key={category}
            to={`/categories?category=${encodeURIComponent(category)}`}
            className="category-link"
          >
            {category}
          </Link>
        ))}

      </div>
    </div>
  );
}

export default CategoryBar;
