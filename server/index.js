const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

const port = process.env.PORT || 5000;
const app = express();

// cors some work
const corsOptions = {
  origin: ["http://localhost:5173", "https://job-search-portal-86673.web.app", "https://job-search-portal-86673.firebaseapp.com"],
  credentials: true,
  optionalSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// scQrsfhGZ4sZbHh2

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@cluster0.eyk5ydv.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  // verify token
  const verifyToken = (req, res, next) => {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).send({ message: "unauthorize access" });
    } else {
      jwt.verify(token, process.env.SECRET_TOKEN, (err, decoded) => {
        if (err) {
          return res.status(401).send({ message: "unauthorize access" });
        } else {
          req.user = decoded;
        }
      });
    }
    next();
  };

  // Collection create
  const addJobCollection = client.db("Job-search-portal").collection("addJob");
  const bidJobCollection = client.db("Job-search-portal").collection("bids");

  // jwt token create
  app.post("/jwt", async (req, res) => {
    const email = req.body;
    // save cookie from browser
    const token = jwt.sign(email, process.env.SECRET_TOKEN, {
      expiresIn: "3d",
    });

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      })
      .send({ success: true });
  });

  // jwt token remove from browser
  app.get("/remove-token", async (req, res) => {
    res
      .clearCookie("token", {
        maxAge: 0,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      })
      .send({ removeSuccess: true });
  });

  // addJob post jobs
  app.post("/posts", async (req, res) => {
    const data = req.body;
    const result = await addJobCollection.insertOne(data);
    res.send(result);
  });

  // add get jobs
  app.get("/posts", async (req, res) => {
    const result = await addJobCollection.find().toArray();
    res.send(result);
  });

  //  pacific user post job find
  app.get("/posts/:email", verifyToken, async (req, res) => {
    const email = req.params.email;
    const query = { "buyer.email": email };
    const result = await addJobCollection.find(query).toArray();
    res.send(result);
  });

  // job post delete
  app.delete("/posts/:id", verifyToken, async (req, res) => {
    const id = req.params.id;
    const query = { _id: new ObjectId(id) };
    const result = await addJobCollection.deleteOne(query);
    res.send(result);
  });

  // single id to the find job post
  app.get("/post/:id", async (req, res) => {
    const id = req.params.id;
    const query = { _id: new ObjectId(id) };
    const result = await addJobCollection.findOne(query);
    res.send(result);
  });

  // update the pacific job post
  app.put("/post/:id", async (req, res) => {
    const id = req.params.id;
    const postData = req.body;
    const updateDocs = {
      $set: postData,
    };
    const query = { _id: new ObjectId(id) };
    const options = { upsert: true };
    const result = await addJobCollection.updateOne(query, updateDocs, options);
    res.send(result);
  });

  // the bid post
  app.post("/bids", async (req, res) => {
    // save bid success database
    const data = req.body;
    // duplicate job post apply stop
    const query = { email: data?.email, jobIds: data?.jobIds };
    const alreadyApply = await bidJobCollection.findOne(query);
    if (alreadyApply) {
      return res
        .status(400)
        .send({ error: "You have already applied for this job" });
    }
    // the bid_count increment in the job post apply user
    const filter = { _id: new ObjectId(data?.jobIds) };
    const update = {
      $inc: { bit_count: 1 },
    };
    const updateBidCount = await addJobCollection.updateOne(filter, update);

    const result = await bidJobCollection.insertOne(data);
    res.send(result);
  });

  // job post bid apply data load
  app.get("/bids/:email", verifyToken, async (req, res) => {
    const isBuyer = req.query.buyer;
    const email = req.params.email;
    const decodedEmail = req.user?.email;
    if (decodedEmail !== email) {
      return res.status(401).send({ message: "unauthorize access" });
    }
    let query = {};
    if (isBuyer) {
      query.buyer = email;
    } else {
      query.email = email;
    }
    const result = await bidJobCollection.find(query).toArray();
    res.send(result);
  });

  // bid request posted email filter
  // app.get('/bid-request/:email', async(req, res) => {
  //   const email = req.params.email;
  //   const query = {buyer: email};
  //   const result = await bidJobCollection.find(query).toArray();
  //   res.send(result);
  // });

  // bid request update
  app.patch("/update-bid-request/:id", verifyToken, async (req, res) => {
    const id = req.params.id;
    const { status } = req.body;

    const filter = { _id: new ObjectId(id) };
    const update = {
      $set: { status },
    };
    const result = await bidJobCollection.updateOne(filter, update);
    res.send(result);
  });

  // all post again get because all jobs section func many
  app.get("/all-jobs", async (req, res) => {
    const filter = req.query.filter;
    const search = req.query.search;
    const sort = req.query.sort;
    let query = {};
    let options = {};
    if (sort) options = { sort: { deadline: sort === "asc" ? 1 : -1 } };
  
    if (search && search.trim() !== "") {
      query.title = { $regex: search, $options: "i" };
    }

    if (filter) query.category = filter;
    const result = await addJobCollection.find(query, options).toArray();
    res.send(result);
  });

  try {
    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!"
    // );
  } finally {
    // Ensures that the client will close when you finish/error
  }
}
run().catch(console.dir);
app.get("/", (req, res) => {
  res.send("Hello from job-search-portal Server....");
});

app.listen(port, () => console.log(`Server running on port ${port}`));
