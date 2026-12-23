import dns from 'node:dns';
import mongoose from 'mongoose';

// Use public DNS servers, because the default one refused the Atlas lookup
dns.setServers(['8.8.8.8', '1.1.1.1']);

export const connectDB = () => mongoose.connect(process.env.MONGO_URI);