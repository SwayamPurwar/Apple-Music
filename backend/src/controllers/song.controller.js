import songModel from '../models/song.model.js';
import User from '../models/user.model.js';
import PlaylistModel from '../models/playlist.model.js';
import { uploadFile } from '../services/storage.service.js';
import Album from '../models/album.model.js';

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function uploadSong(req, res) {
    try {
        const { title, artist, albumId } = req.body;
        let album = null;
        if (albumId) {
            album = await Album.findById(albumId);
            if (!album) return res.status(404).json({ message: "Album not found" });
        }

        let audioUrl = "";
        if (req.files && req.files.chacha && req.files.chacha[0]) {
             const file = req.files.chacha[0];
             // Pass the file buffer and original name instead of a local path
             const audioResult = await uploadFile(file.buffer, file.originalname, 'songs');
             audioUrl = audioResult.url;
        }

        const posterUrl = `https://picsum.photos/seed/${title}/200/200`;

        const newSong = await songModel.create({
            title,
            artist,
            audio: audioUrl,
            poster: posterUrl,
            album: album?._id ?? null,
            uploadedBy: req.user.id
        });

        if (album) {
            album.songs.push(newSong._id);
            await album.save();
        }

        res.status(201).json({ message: "Song uploaded", song: newSong });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Error uploading song" });
    }
}

export async function getAllSongs(req, res) {
   try {
        const songs = await songModel.find();
        res.status(200).json({ songs });
   } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Error fetching songs" });
   }
}

export async function toggleLike(req, res) {
    try {
        const { songId } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        const song = await songModel.findById(songId);

        if (!song) return res.status(404).json({ message: "Song not found" });

        const isLiked = user.likedSongs.includes(songId);

        if (isLiked) {
            user.likedSongs = user.likedSongs.filter(id => id.toString() !== songId);
            await user.save();
            return res.status(200).json({ message: "Unliked", isLiked: false });
        } else {
            user.likedSongs.push(songId);
            await user.save();
            return res.status(200).json({ message: "Liked", isLiked: true });
        }

    } catch (error) {
        res.status(500).json({ message: "Error toggling like", error });
    }
}

export async function getLikedSongs(req, res) {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId).populate('likedSongs');

        res.status(200).json({ likedSongs: user.likedSongs });
    } catch (error) {
        res.status(500).json({ message: "Error fetching liked songs", error });
    }
}

export async function searchSongs(req, res) {
    try {
        const { text } = req.query;
        if (!text) return res.status(400).json({ message: "Search text required" });

        const safeText = escapeRegex(text);
        const songs = await songModel.find({
            $or: [
                { title: { $regex: safeText, $options: 'i' } },
                { artist: { $regex: safeText, $options: 'i' } }
            ]
        });

        res.status(200).json({ songs });
    } catch (error) {
        res.status(500).json({ message: "Error searching songs", error });
    }
}

export async function deleteSong(req, res) {
    try {
        const { id } = req.params;
        const song = await songModel.findById(id);

        if (!song) return res.status(404).json({ message: "Song not found" });
        if (!song.uploadedBy || song.uploadedBy.toString() !== req.user.id) {
            return res.status(403).json({ message: "You can only delete songs you uploaded" });
        }

        await songModel.findByIdAndDelete(id);

        await User.updateMany(
            {},
            { $pull: { likedSongs: id } }
        );

        await PlaylistModel.updateMany(
            {},
            { $pull: { songs: id } }
        );

        await Album.updateMany(
            {},
            { $pull: { songs: id } }
        );

        res.status(200).json({ message: "Song deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting song", error });
    }
}

export async function getSongsByArtist(req, res) {
    try {
        const { name } = req.params;
        const songs = await songModel.find({
            artist: { $regex: `^${escapeRegex(name)}$`, $options: 'i' }
        });

        res.status(200).json({ songs });
    } catch (error) {
        res.status(500).json({ message: "Error fetching artist songs", error });
    }
}

export async function getAllArtists(req, res) {
    try {
        const artists = await songModel.aggregate([
            {
                $group: {
                    _id: "$artist",
                    poster: { $first: "$poster" },
                    songCount: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({ artists });
    } catch (error) {
        res.status(500).json({ message: "Error fetching artists", error });
    }
}
