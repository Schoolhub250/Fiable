import express from "express";
import mongoose from "mongoose";
import connectDB from "./config/db.js";

import route from "./routes/api.js";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors())
app.use("/api",route);

connectDB().then(async () => {
  try {
    setTimeout(async () => {
      try {
        const db = mongoose.connection.db;
        
        // Cleanup departments
        try { await db.collection('departments').dropIndex('departmentCode_1'); } catch (e) {}
        
        // Cleanup employees
        try { await db.collection('employees').dropIndex('emplooyeNumber_1'); } catch (e) {}
        try { await db.collection('employees').dropIndex('departmentCode_1'); } catch (e) {}
        try { await db.collection('employees').dropIndex('position_1'); } catch (e) {}


        const collections = ['employees', 'Employees', 'user schemas'];
        for (const colName of collections) {
          try {
            await db.collection(colName).dropIndex('departmentCode_1');
          } catch (e) {}
        }

      } catch (e) {}
    }, 2000);
  } catch (e) {}
});





const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

