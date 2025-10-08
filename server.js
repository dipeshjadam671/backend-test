const express  = require('express');
const dotenv = require('dotenv')
const cors = require('cors')
const connectDb = require('./Config/database')
const routes = require('./Routes/productsRoutes')
const UserRoutes = require('./Routes/userRoutes')

dotenv.config()
connectDb()

const app = express();

app.use(cors())
app.use(express.json())
app.use('/product',routes)
app.use('/users',UserRoutes)

const Port = process.env.PORT || 3000;
// console.log(Port,"portttttttt")
app.listen(Port,()=>{
    console.log(`server will be run on http://localhost:${Port}`)
})

routes