import app from './src/app.js';
import connectToDatabase from './src/db/db.js';

const PORT = process.env.PORT || 3000;

connectToDatabase()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.error('Could not start server:', error);
        process.exitCode = 1;
    });
