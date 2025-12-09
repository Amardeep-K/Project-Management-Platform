import dotenv from "dotenv";
dotenv.config();
import express from 'express';
import cors from "cors";
import authRouter from './routes/auth.routes.js';
import cookieParser from 'cookie-parser';


const app = express();
// Basic Configurations
app.use(express.json());
app.use(express.urlencoded({extended:true}))
app.use(cookieParser());
app.use(express.static("public"))

// CORS configuration
app.use(cors({ credentials:true
}))
app.use('/api/auth',authRouter);  
app.get('/', (req, res) => {
  res.send('HOme page');
});
export default app;
