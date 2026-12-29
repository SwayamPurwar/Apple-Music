const DB_NAME = 'apple_music_downloads';
const STORE_NAME = 'songs';
const audioUrls = new Map();

const openDatabase = () => new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE_NAME)) {
            request.result.createObjectStore(STORE_NAME, { keyPath: '_id' });
        }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
});

const withStore = async (mode, operation) => {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, mode);
        const request = operation(transaction.objectStore(STORE_NAME));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
        transaction.oncomplete = () => db.close();
        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
};

export const getDownloadedSongs = async () => {
    const storedSongs = await withStore('readonly', store => store.getAll());
    return storedSongs.map(({ audioBlob, ...song }) => {
        if (!audioUrls.has(song._id)) audioUrls.set(song._id, URL.createObjectURL(audioBlob));
        return { ...song, audio: audioUrls.get(song._id) };
    });
};

export const isSongDownloaded = async songId => {
    const song = await withStore('readonly', store => store.get(songId));
    return Boolean(song);
};

export const toggleDownload = async song => {
    const existing = await withStore('readonly', store => store.get(song._id));
    if (existing) {
        await withStore('readwrite', store => store.delete(song._id));
        const audioUrl = audioUrls.get(song._id);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        audioUrls.delete(song._id);
        return false;
    }

    const response = await fetch(song.audio);
    if (!response.ok) throw new Error(`Audio download failed (${response.status})`);
    const audioBlob = await response.blob();
    await withStore('readwrite', store => store.put({ ...song, audioBlob }));
    return true;
};
