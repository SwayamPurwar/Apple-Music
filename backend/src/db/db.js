import mongoose from 'mongoose';
import config from "../config/config.js";
import dotenv from "dotenv";
import songModel from '../models/song.model.js';
dotenv.config();

async function connectToDatabase() {
    await mongoose.connect(config.MONGODB_URL);
    try {
        await songModel.collection.dropIndex('title_1');
    } catch (error) {
        if (![26, 27].includes(error.code)) throw error;
    }
    console.log("Connected to MongoDB successfully");
}

export default connectToDatabase;
