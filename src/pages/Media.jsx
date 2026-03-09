import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import './MediaDetail.css';
import { jwtDecode } from "jwt-decode";
import NavBar from './navbar';
import { getSeededRating } from '../utils/seededRating';

function MediaDetail() {
  const { id } = useParams();
  const [media, setMedia] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    fetch(`http://localhost:5000/media/${id}`, { headers })
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => setMedia(data))
      .catch(() => setMedia(null));
  }, [id]);


  const token = localStorage.getItem('token');
  let isAdmin = false;
  if (token) {
    try {
      const decoded = jwtDecode(token);
      isAdmin = decoded.isAdmin;
    } catch (e) {
      isAdmin = false;
    }
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this media?')) {
      try {
        const res = await fetch(`http://localhost:5000/media/${id}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || 'Network response was not ok');
        alert('Media deleted!');
        window.location.href = '/home';
      } catch (err) {
        console.error('Error deleting media:', err);
        alert('Failed to delete media: ' + err.message);
      }
    }
  };

  const handleEdit = async (editData) => {
    try {
      const res = await fetch(`http://localhost:5000/media/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(editData)
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || 'Failed to update media');
      }

      const updatedMedia = await res.json();
      setMedia(updatedMedia);
      setShowEditModal(false);
      alert('Media updated successfully!');
    } catch (err) {
      console.error('Error updating media:', err);
      alert('Failed to update media: ' + err.message);
    }
  };

  if (media === null) return <div>Media not found.</div>;

  const releaseYear = media.release_date && !Number.isNaN(new Date(media.release_date).getTime())
    ? new Date(media.release_date).getFullYear()
    : 'TBA';

  return (
    <>
      <NavBar />
      <div className="media-detail-container">
        <div className="movie-container">
          {isAdmin && (
            <div className="detail-admin-controls">
              <button onClick={() => setShowEditModal(true)} className="edit-media-btn" title="Edit media">
                Edit
              </button>
              <button onClick={handleDelete} className="delete-media-btn" title="Delete media">
                Delete
              </button>
            </div>
          )}

          <div className="movie-layout">
            <div className="movie-side-panel">
              <div className="poster-stat-row">
                <div className="movie-poster">
                  <img
                    src={media.poster || '/logo192.png'}
                    alt={`${media.title} Poster`}
                    className="poster-image"
                    onError={(event) => {
                      event.currentTarget.src = '/logo192.png';
                    }}
                  />
                </div>

                <div className="media-side-actions">
                  <div className="detail-rating-pill">
                    {getSeededRating(id)}/10 <span className="detail-rating-star">☆</span>
                  </div>

                  <button
                    className="detail-watchlist-btn"
                    disabled
                  >
                    Watchlist +
                  </button>
                </div>
              </div>

              <button
                className="detail-discuss-btn"
                disabled
              >
                Discuss →
              </button>
            </div>

            <div className="movie-details">
              <h1 className="movie-title">{media.title}</h1>

              <div className="movie-info">
                <p><strong>Director:</strong> {media.director}</p>
                <p><strong>Genre:</strong> {media.genre}</p>
                <p><strong>Released:</strong> {releaseYear}</p>
              </div>

              <div className="movie-description">
                <h4>Synopsis</h4>
                <p>{media.description}</p>
              </div>
            </div>

            <div className="movie-action-rail">
              <button
                className="detail-review-btn"
                disabled
              >
                Review
              </button>
            </div>
          </div>
        </div>

        {/* Reviews*/}
        <div className="reviews-section">
          <div className="reviews-header">
            <h4 className="reviews-title">
              <span className="reviews-icon">💬</span>
              Comments
            </h4>
          </div>

          <div className="reviews-list">
            <div className="no-reviews">
              <div className="no-reviews-icon"></div>
              <p>There are no comments.</p>
            </div>
          </div>
        </div>

        {showEditModal && (
          <div className="edit-media-modal">
            <div className="modal-content-box">
          
              <div className="modal-header">
                <h3 className="modal-title">
                  <span className="modal-icon"></span>
                  Edit Media
                </h3>
                <button 
                  className="modal-close-btn"
                  onClick={() => setShowEditModal(false)}
                  type="button"
                >
                  ✕
                </button>
              </div>

              {/* Edit Form */}
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = {
                  title: e.target.title.value,
                  director: e.target.director.value,
                  genre: e.target.genre.value,
                  description: e.target.description.value,
                  poster: e.target.poster.value,
                };
                await handleEdit(formData);
              }}>
                
                
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-icon"></span>
                    Title
                  </label>
                  <input
                    name="title"
                    type="text"
                    required
                    defaultValue={media.title}
                    className="form-control"
                    placeholder="Enter movie/TV show title"
                  />
                </div>

                
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-icon"></span>
                    Director
                  </label>
                  <input
                    name="director"
                    type="text"
                    required
                    defaultValue={media.director}
                    className="form-control"
                    placeholder="Enter director name"
                  />
                </div>

                
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-icon"></span>
                    Genre
                  </label>
                  <input
                    name="genre"
                    type="text"
                    required
                    defaultValue={media.genre}
                    className="form-control"
                    placeholder="Enter genre (e.g., Action, Comedy, Drama)"
                  />
                </div>

               
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-icon"></span>
                    Poster URL
                  </label>
                  <div className="image-input-group">
                    <input
                      name="poster"
                      type="url"
                      required
                      defaultValue={media.poster}
                      className="form-control"
                      placeholder="Enter poster image URL"
                    />
                    {media.poster && (
                      <img 
                        src={media.poster} 
                        alt="Current poster" 
                        className="image-preview"
                      />
                    )}
                  </div>
                </div>

               
                <div className="form-group">
                  <label className="form-label">
                    <span className="label-icon"></span>
                    Synopsis
                  </label>
                  <textarea
                    name="description"
                    rows="4"
                    required
                    defaultValue={media.description}
                    className="form-control comment-textarea"
                    placeholder="Enter movie/TV show synopsis"
                  ></textarea>
                </div>

               
                <div className="modal-actions">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="btn-cancel"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-submit">
                    <span className="btn-icon"></span>
                    Update Media
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default MediaDetail;