import express from "express";
import cors from "cors";
import 'dotenv/config'
import { MongoClient, ObjectId  } from 'mongodb';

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
const joinedEventsCollection = db.collection("joined-events");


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

app.get("/my-events", async (req, res) => {
  try {
    const email = req.query.email;

    const result = await eventsCollection
      .find({ creatorEmail: email })
      .sort({ date: 1 })
      .toArray();

    res.send(result);
  } catch (error) {
    res.status(500).send({ message: "Failed to fetch events" });
  }
});

app.put("/events/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const updatedData = req.body;

    const result = await eventsCollection.updateOne(
      {
        _id: new ObjectId(id),
        creatorEmail: updatedData.creatorEmail,
      },
      {
        $set: {
          title: updatedData.title,
          description: updatedData.description,
          eventType: updatedData.eventType,
          image: updatedData.image,
          location: updatedData.location,
          date: new Date(updatedData.date),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({
        message: "Event not found or you are not the owner",
      });
    }

    res.send({ success: true, message: "Event updated successfully" });
  } catch (error) {
    res.status(500).send({ message: "Failed to update event" });
  }
});

app.delete("/events/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const email = req.query.email;

    const result = await eventsCollection.deleteOne({
      _id: new ObjectId(id),
      creatorEmail: email,
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({
        message: "Event not found or you are not the owner",
      });
    }

    res.send({ success: true, message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).send({ message: "Failed to delete event" });
  }
});

app.get("/joined-events", async (req, res) => {
  try {
    const email = req.query.email;

    const result = await joinedEventsCollection
      .find({ userEmail: email })
      .sort({ date: 1 })
      .toArray();

    res.send(result);
  } catch (error) {
    console.error(error);
    res.status(500).send({
      message: "Failed to fetch joined events",
    });
  }
});

// Get single event details
app.get("/events/:id", async (req, res) => {
  try {
    const id = req.params.id;

    const event = await eventsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!event) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    res.send(event);
  } catch (error) {
    console.error(error);
    res.status(500).send({
      message: "Failed to fetch event",
    });
  }
});

app.post("/join-event", async (req, res) => {
  try {
    const { eventId, userEmail } = req.body;

    if (!eventId || !userEmail) {
      return res.status(400).send({
        message: "Event ID and user email are required",
      });
    }

    // Check event exists
    const event = await eventsCollection.findOne({
      _id: new ObjectId(eventId),
    });

    if (!event) {
      return res.status(404).send({
        message: "Event not found",
      });
    }

    // Check already joined
    const alreadyJoined = await joinedEventsCollection.findOne({
      eventId: eventId,
      userEmail: userEmail,
    });

    if (alreadyJoined) {
      return res.status(409).send({
        message: "You have already joined this event",
      });
    }

    // Save joined event
    const joinedEvent = {
      eventId: event._id.toString(),
      title: event.title,
      description: event.description,
      eventType: event.eventType,
      image: event.image,
      location: event.location,
      date: new Date(event.date),
      userEmail: userEmail,
      joinedAt: new Date(),
    };

    const result = await joinedEventsCollection.insertOne(joinedEvent);

    res.status(201).send({
      success: true,
      message: "You joined this event successfully!",
      insertedId: result.insertedId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send({
      message: "Failed to join event",
    });
  }
});


app.listen(port, ()=>{
    console.log(`server is running on ${port}`);
})