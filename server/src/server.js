import dotenv from 'dotenv';
import {app} from './app.js';
import connectDB from './config/db.js';
dotenv.config(); 

connectDB()
.then(() => {
    app.on('error', (error) => {
        console.error("error", error);
        throw error;
    });
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, ()=>{
        console.log(`Server is running on port ${PORT}`);
    });
})
.catch((error) => {
    console.error(`Server is not running: ${error.message}`);

});
