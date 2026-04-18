const { readData, writeData } = require('../utils/fileHelper');
const FILE_NAME = 'articles.json';

exports.getAll = (req, res) => {
    const articles = readData(FILE_NAME);
    res.render('articles.ejs', { articles });
};
exports.getById = (req, res) => {
    const articles = readData(FILE_NAME);
    const article = articles.find(a => a.id === parseInt(req.params.articleId));
    if (!article) return res.status(404).send('Статтю не знайдено');
    res.render('article-details.ejs', { article });
};
exports.create = (req, res) => {
    const articles = readData(FILE_NAME);
    const newArticle = { 
        id: Date.now(), 
        ...req.body,
        date: new Date().toISOString() 
    };
    articles.push(newArticle);
    writeData(FILE_NAME, articles);
    res.status(201).json(newArticle);
};
exports.update = (req, res) => {
    let articles = readData(FILE_NAME);
    const index = articles.findIndex(a => a.id === parseInt(req.params.articleId));
    if (index === -1) return res.status(404).send('Not found');
    
    articles[index] = { ...articles[index], ...req.body };
    writeData(FILE_NAME, articles);
    res.json(articles[index]);
};
exports.remove = (req, res) => {
    const articles = readData(FILE_NAME);
    const newArticles = articles.filter(a => a.id !== parseInt(req.params.articleId));
    writeData(FILE_NAME, newArticles);
    res.status(204).send();
};


