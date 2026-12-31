/*jshint esversion: 8 */

const express = require('express');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const port = 3030;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const reviews_data = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data', 'reviews.json'), 'utf8')
);

const dealerships_data = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data', 'dealerships.json'), 'utf8')
);

const Reviews = require('./review');
const Dealerships = require('./dealership');

app.get('/', (req, res) => {
    res.send('Welcome to the Mongoose API');
});

app.get('/fetchReviews', async (req, res) => {
    try {
        res.json(await Reviews.find());
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error fetching reviews' });
    }
});

app.get('/fetchReviews/dealer/:id', async (req, res) => {
    try {
        const documents = await Reviews.find({
            dealership: Number(req.params.id)
        });
        res.json(documents);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error fetching dealer reviews' });
    }
});

app.get('/fetchDealers', async (req, res) => {
    try {
        res.json(await Dealerships.find());
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error fetching dealerships' });
    }
});

app.get('/fetchDealers/:state', async (req, res) => {
    try {
        const documents = await Dealerships.find({
            state: req.params.state
        });
        res.json(documents);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error fetching dealerships by state' });
    }
});

app.get('/fetchDealer/:id', async (req, res) => {
    try {
        const document = await Dealerships.findOne({
            id: Number(req.params.id)
        });

        if (!document) {
            return res.status(404).json({ error: 'Dealership not found' });
        }

        res.json(document);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error fetching dealership' });
    }
});

app.post('/insert_review', async (req, res) => {
    try {
        const data = req.body;
        const lastReview = await Reviews.findOne().sort({ id: -1 });

        const review = new Reviews({
            id: lastReview ? lastReview.id + 1 : 1,
            name: data.name,
            dealership: Number(data.dealership),
            review: data.review,
            purchase: data.purchase,
            purchase_date: data.purchase_date,
            car_make: data.car_make,
            car_model: data.car_model,
            car_year: Number(data.car_year)
        });

        res.status(201).json(await review.save());
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error inserting review' });
    }
});

async function startServer() {
    try {
        await mongoose.connect('mongodb://mongo-db:27017/', {
            dbName: 'dealershipsDB'
        });

        console.log('Connected to MongoDB');

        if (await Reviews.countDocuments() === 0) {
            await Reviews.insertMany(reviews_data.reviews);
            console.log('Reviews data loaded');
        }

        if (await Dealerships.countDocuments() === 0) {
            await Dealerships.insertMany(dealerships_data.dealerships);
            console.log('Dealership data loaded');
        }

        app.listen(port, () => {
            console.log('Server is running on port ' + port);
        });
    } catch (error) {
        console.error('Server startup error:', error);
        process.exit(1);
    }
}

startServer();
