import express from 'express';
import { uploadSong, getAllSongs, toggleLike, getLikedSongs, searchSongs, deleteSong, getSongsByArtist,getAllArtists  } from '../controllers/song.controller.js';
import { upload } from '../services/storage.service.js';
import { isAuth } from '../middlewares/isAuth.js';

const router = express.Router();

router.use(isAuth);

router.post('/upload', upload.fields([{name:'chacha', maxCount:1}]), uploadSong);
router.get('/get-songs', getAllSongs);
router.post('/like', toggleLike);
router.get('/liked-songs', getLikedSongs);
router.get('/search-songs', searchSongs);
router.get('/get-artists', getAllArtists);
router.delete('/:id', deleteSong);

// NEW ROUTE
router.get('/artist/:name', getSongsByArtist);

export default router;
