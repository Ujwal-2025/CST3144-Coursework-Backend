const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const path = require('path');
const fs = require('fs');

const app = express();

app.use(express.json());
app.use(function (req, res, next) {
    console.log("In comes a " + req.method + " to " + req.url + " at " + new Date());
    next();
});

//configure cors
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,HEAD,OPTIONS,POST,PUT,DELETE');
    res.setHeader('Access-Control-Allow-Headers',
        'Origin, Accept, X-Requested-With, Content-Type');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }

    next();
});

app.use('/images', function (req, res, next) {
    var filePath = path.join(__dirname, 'images', req.url);
    fs.stat(filePath, function (err, fileInfo) {
        if (err || !fileInfo.isFile()) {
            res.status(404);
            res.send('Image not found');
            return;
        }
        res.sendFile(filePath);
    });
});

const uri = process.env.MONGODB_URI;

if (!uri) {
    console.error('MONGODB_URI is not set');
    process.exit(1);
}

const client = new MongoClient(uri);
let db;
async function startServer() {
    try {
        await client.connect();
        console.log('connected successfully to MongoDB');

        db = client.db('Webstore');

        //root path
        app.get('/', (req, res) => {
            res.send('select a collection, e.g., /collection/lessons');
        });

        app.param('collectionName', (req, res, next, collectionName) => {
            req.collection = db.collection(collectionName);
            next();
        });

        //retrieve all objects
        app.get('/collection/:collectionName', async (req, res, next) => {
            try {
                const results = await req.collection.find({}).toArray();
                res.send(results);
            } catch (err) {
                next(err);
            }
        });
        //insert new object
        app.post('/collection/:collectionName', async (req, res, next) => {
            try {
                const result = await req.collection.insertOne(req.body);
                res.status(201).send({
                    msg: 'success',
                    insertedId: result.insertedId
                });
            } catch (err) {
                next(err);
            }
        });

        //get one object using its object id
        app.get('/collection/:collectionName/:id', async (req, res, next) => {
            try {
                if (!ObjectId.isValid(req.params.id)) {
                    return res.status(400).send({ msg: 'invalid object id' });
                }

                const result = await req.collection.findOne({
                    _id: new ObjectId(req.params.id)
                });
                res.send(result);
            } catch (err) {
                next(err);
            }
        });

        //update one object using its object id
        app.put('/collection/:collectionName/:id', async (req, res, next) => {
            try {
                if (!ObjectId.isValid(req.params.id)) {
                    return res.status(400).send({ msg: 'invalid object id' });
                }

                const result = await req.collection.updateOne(
                    { _id: new ObjectId(req.params.id) },
                    { $set: req.body }
                );
                res.send(result.matchedCount === 1 ? { msg: 'success' } : { msg: 'error' });
            } catch (err) {
                next(err);
            }
        });

        //delete one object
        app.delete('/collection/:collectionName/:id', async (req, res, next) => {
            try {
                if (!ObjectId.isValid(req.params.id)) {
                    return res.status(400).send({ msg: 'invalid object id' });
                }

                const result = await req.collection.deleteOne(
                    { _id: new ObjectId(req.params.id) }
                );
                res.send(result.deletedCount === 1 ? { msg: 'success' } : { msg: 'error' });
            } catch (err) {
                next(err);
            }
        });
        //search lessons
        app.get('/search', async (req, res, next) => {
            try {
                const q = (req.query.q || '').toLowerCase();
                const lessons = await db.collection('lessons').find({}).toArray();
                const results = lessons.filter(function (lesson) {
                    return lesson.subject.toLowerCase().indexOf(q) !== -1 ||
                        lesson.location.toLowerCase().indexOf(q) !== -1 ||
                        lesson.price === parseInt(q) ||
                        lesson.availableSpaces === parseInt(q);
                });
                res.send(results);
            } catch (err) {
                next(err);
            }
        });


        app.use(function (req, res, next) {
            res.status(404);
            res.send('Page Not Found');
        });

        //error handler
        app.use(function (err, req, res, next) {
            console.error(err);
            res.status(500).send({ error: 'Server Error' });
        });

        const port = process.env.PORT || 6001;

        app.listen(port, () => {
            console.log(`express js running at ${port}`);
        });


    } catch (error) {
        console.log('mongo db connection error:', error.message);

    }
    //dont keep the await close for constant connection
}
startServer();