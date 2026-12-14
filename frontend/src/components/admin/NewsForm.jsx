
import { useState } from 'react';
import { ImagePlus, Save, Send } from 'lucide-react';

function NewsForm({
  initialData = null,
  onSubmit,
  submitLabel = 'Publish Article'
}) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    summary: initialData?.summary || '',
    content: initialData?.content || '',
    category: initialData?.category || '',
    imageUrl: initialData?.imageUrl || '',
    author: initialData?.author || 'NEWS.MEDIA Editorial Team',
    status: initialData?.status || 'Draft'
  });

  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value
    }));

    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!formData.category) {
      setError('Please select an article category.');
      return;
    }

    if (onSubmit) {
      onSubmit(formData);
    }
  };

  const saveDraft = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      setError('Enter an article title and content before saving.');
      return;
    }

    if (onSubmit) {
      onSubmit({ ...formData, status: 'Draft' });
    }
  };

  return (
    <form className="news-form" onSubmit={handleSubmit}>
      <div className="news-form-main">

        <div className="news-form-group">
          <label htmlFor="article-title">Article Title *</label>
          <input
            id="article-title"
            type="text"
            name="title"
            placeholder="Enter a clear and engaging headline"
            value={formData.title}
            onChange={handleChange}
            maxLength={150}
            required
          />
          <span className="news-form-hint">
            Maximum 150 characters.
          </span>
        </div>

        <div className="news-form-group">
          <label htmlFor="article-summary">Short Description *</label>
          <textarea
            id="article-summary"
            name="summary"
            placeholder="Write a short introduction to your article..."
            value={formData.summary}
            onChange={handleChange}
            rows={3}
            maxLength={300}
            required
          />
          <span className="news-form-hint">
            Maximum 300 characters.
          </span>
        </div>

        <div className="news-form-group">
          <label htmlFor="article-content">Article Content *</label>
          <textarea
            id="article-content"
            name="content"
            placeholder="Write your complete news report here..."
            value={formData.content}
            onChange={handleChange}
            rows={14}
            required
          />
          <span className="news-form-hint">
            Write the full article with paragraphs and relevant details.
          </span>
        </div>

        <div className="news-form-group">
          <label htmlFor="article-image">Featured Image URL</label>
          <div className="news-image-input">
            <ImagePlus size={19} />
            <input
              id="article-image"
              type="url"
              name="imageUrl"
              placeholder="https://example.com/image.jpg"
              value={formData.imageUrl}
              onChange={handleChange}
            />
          </div>
          <span className="news-form-hint">
            Add a publicly accessible image URL.
          </span>
        </div>

        {formData.imageUrl && (
          <div className="news-image-preview">
            <p>Image Preview</p>
            <img
              src={formData.imageUrl}
              alt="Article preview"
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}

      </div>

      <aside className="news-form-sidebar">
        <div className="news-form-panel">
          <h3>Article Settings</h3>

          <div className="news-form-group">
            <label htmlFor="article-category">Category *</label>
            <select
              id="article-category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select category</option>
              <option value="World">World</option>
              <option value="India">India</option>
              <option value="Politics">Politics</option>
              <option value="Business">Business</option>
              <option value="Technology">Technology</option>
              <option value="Science">Science</option>
              <option value="Sports">Sports</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Health">Health</option>
            </select>
          </div>

          <div className="news-form-group">
            <label htmlFor="article-author">Author</label>
            <input
              id="article-author"
              type="text"
              name="author"
              value={formData.author}
              onChange={handleChange}
            />
          </div>

          <div className="news-form-group">
            <label htmlFor="article-status">Publication Status</label>
            <select
              id="article-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Draft">Draft</option>
              <option value="Published">Published</option>
            </select>
          </div>
        </div>

        {error && <p className="news-form-error">{error}</p>}

        <div className="news-form-actions">
          <button
            type="button"
            className="news-save-draft"
            onClick={saveDraft}
          >
            <Save size={17} />
            Save as Draft
          </button>

          <button type="submit" className="news-publish-button">
            <Send size={17} />
            {submitLabel}
          </button>
        </div>
      </aside>
    </form>
  );
}

export default NewsForm;
