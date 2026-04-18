const express = require('express');
const router = express.Router();
const Article = require('../models/Article');

router.get('/stats', async (req, res) => {
    try {
        const stats = await Article.aggregate([
            {
                $group: {
                    _id: "$author", 
                    count: { $sum: 1 },
                    avgReadingTime: { $avg: "$readingTime" }, 
                    titles: { $push: "$title" }
                }
            },
            {
                $sort: { count: -1 } 
            }
        ]);
        res.status(200).json({ status: 'success', data: stats });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

router.get('/stream', async (req, res) => {
    try {
        const cursor = Article.find().cursor();
        res.setHeader('Content-Type', 'application/json');
        res.write('[');
        let first = true;

        await cursor.eachAsync(article => {
            if (!first) res.write(',');
            res.write(JSON.stringify({ title: article.title, author: article.author }));
            first = false;
        });

        res.write(']');
        res.end();
    } catch (err) {
        res.status(500).send(err.message);
    }
});

router.get('/projection', async (req, res) => {
    try {
        const articles = await Article.find({}, { title: 1, _id: 0 });
        res.json(articles);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const articles = await Article.find(); 
        res.render('articles', { articles: articles }); 
    } catch (err) {
        res.status(500).send("Ошибка загрузки базы: " + err.message);
    }
});

router.post('/add-bulk', async (req, res) => {
    try {
        const articles = await Article.insertMany(req.body);
        res.status(201).json(articles);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.patch('/update-many', async (req, res) => {
    try {
        const result = await Article.updateMany(
            { title: req.query.title }, 
            { $set: req.body }
        );
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.delete('/delete-many', async (req, res) => {
    try {
        const result = await Article.deleteMany({ title: req.query.title });
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.patch('/update/:id', async (req, res) => {
    try {
        const result = await Article.updateOne({ _id: req.params.id }, { $set: req.body });
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.put('/replace/:id', async (req, res) => {
    try {
        const result = await Article.replaceOne({ _id: req.params.id }, req.body);
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

router.post('/delete/:id', async (req, res) => {
    try {
        await Article.deleteOne({ _id: req.params.id });
        res.redirect('/articles'); 
    } catch (err) {
        res.status(400).send(err.message);
    }
});

router.delete('/delete/:id', async (req, res) => {
    try {
        const result = await Article.deleteOne({ _id: req.params.id });
        res.json(result);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;




