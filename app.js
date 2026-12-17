const express = require('express');
const cors = require('cors');
require('dotenv').config();
require('./config/dbCongig');

const app = express();


app.use(cors());
app.use(express.json());

app.use('/health',(req,res)=>{
    res.json({message:'Everthing  is running successfully'});
})



const PORT = process.env.PORT;

app.listen(PORT,()=>{
    console.log(`App running on PORT:${PORT}`);
})