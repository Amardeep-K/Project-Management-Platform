import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';


import { connectDB } from './config/database.config.js';

const PORT = process.env.PORT || 3000;
function test() {
  console.log('hello');
}
 
const startServer = async () => {
  try {
    await connectDB(process.env.MONGODB_URI);
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to connect to DB", error);
  }
};
startServer();