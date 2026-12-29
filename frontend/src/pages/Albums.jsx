import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import MobileHeader from '../components/MobileHeader';
import '../components/AddToPlaylistModal.css';
import './Albums.css';

const Albums = () => {
    const [albums, setAlbums] = useState([]);
    const [showCreate, setShowCreate] = useState(false);
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState(null);
    const [isCreating, setIsCreating] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/albums/all`, { withCredentials: true })
        .then(response => {
            setAlbums(response.data.albums);
        })
        .catch(err => console.error(err));
    }, []);

    const handleCreate = async event => {
        event.preventDefault();
        setIsCreating(true);
        setError('');
        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('artist', artist.trim());
        formData.append('description', description);
        if (image) formData.append('image', image);
        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/albums/create`, formData, { withCredentials: true });
            setAlbums(current => [response.data.album, ...current]);
            setTitle('');
            setArtist('');
            setDescription('');
            setImage(null);
            setShowCreate(false);
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Could not create album.');
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <section className="albums-section">
            <MobileHeader title="Albums" />
            <div className="albums-header">
                <h1>Albums</h1>
                <p>Your Collection</p>
                <button className="create-album-button" onClick={() => setShowCreate(true)}>Create Album</button>
            </div>

            {showCreate && (
                <div className="modal-overlay" onClick={() => setShowCreate(false)}>
                    <div className="modal-content" onClick={event => event.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Create Album</h3>
                            <button className="close-btn" type="button" onClick={() => setShowCreate(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleCreate} style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                            {error && <p role="alert" style={{color: '#fa2d48'}}>{error}</p>}
                            <input className="modal-input" value={title} onChange={event => setTitle(event.target.value)} placeholder="Album title" required />
                            <input className="modal-input" value={artist} onChange={event => setArtist(event.target.value)} placeholder="Artist" required />
                            <textarea className="modal-input" value={description} onChange={event => setDescription(event.target.value)} placeholder="Description (optional)" />
                            <label>Cover image (optional)<input type="file" accept="image/*" onChange={event => setImage(event.target.files?.[0] || null)} /></label>
                            <button className="save-btn" type="submit" disabled={isCreating}>{isCreating ? 'Creating…' : 'Create Album'}</button>
                        </form>
                    </div>
                </div>
            )}

            <div className="albums-grid">
                {albums.length > 0 ? albums.map(album => (
                    <div key={album._id} className="album-card" onClick={() => navigate(`/album/${album._id}`)}>
                        <div className="album-image-container">
                            <img src={album.bgImage} alt={album.title} loading="lazy" />
                        </div>
                        <div className="album-info">
                            <div className="album-title">{album.title}</div>
                            <div className="album-artist">{album.artist}</div>
                        </div>
                    </div>
                )) : (
                    <p style={{color: '#aaa'}}>No albums found.</p>
                )}
            </div>
        </section>
    );
};

export default Albums;
