const mongoose = require('mongoose');


mongoose.connect(process.env.mongodbStringUrl).then(()=>{
    console.log('Database connected successfully');
}).catch(err =>{
    console.log(`Getting Error to connect database ${err}`);
});


module.exports = mongoose;