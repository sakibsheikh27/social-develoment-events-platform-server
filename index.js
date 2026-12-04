import express from "express";
import cors from "cors";
import 'dotenv/config'
import { MongoClient } from 'mongodb';

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());


const client = new MongoClient(process.env.MONGODB_URI);
export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const mongoclient = await connectToMongoDB();
const db = mongoclient.db('social-events');
const eventsCollection = db.collection('create-events');


app.get('/', (req, res)=>{
    res.send('Hello World!!');
});



app.post('/create-events', async(req, res)=> {
    const data =req.body;
    const result = await eventsCollection.insertOne(data)
    res.send(result)
})

app.get('/events', async(req, res)=>{
    const result = await eventsCollection.find().toArray();
    res.send(result);
})

app.get('/upcomming-events', async(req, res)=>{
    const result = await eventsCollection.find().toArray();
    res.send(result);
})

app.get('/test', (req, res)=>{
    res.send('Test API!!');
});


app.listen(port, ()=>{
    console.log(`server is running on ${port}`);
})