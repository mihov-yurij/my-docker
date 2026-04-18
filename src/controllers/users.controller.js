const User = require('../models/User');

exports.getAllCursor = async (req, res) => {
    try {
        const cursor = User.find().cursor();
        
        res.setHeader('Content-Type', 'application/json');
        res.write('[');
        let isFirst = true;

        await cursor.eachAsync(user => {
            if (!isFirst) res.write(',');
            res.write(JSON.stringify({
                name: user.name,
                email: user.email,
                createdAt: user.createdAt
            }));
            isFirst = false;
        });

        res.write(']');
        res.end();
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};

exports.getUserStats = async (req, res) => {
    try {
        const stats = await User.aggregate([
            {
                $group: {
                    _id: null, 
                    totalUsers: { $sum: 1 },             
                    avgAge: { $avg: '$age' },            
                    newestUser: { $max: '$createdAt' },  
                    uniqueNames: { $addToSet: '$name' }  
                } 
            },
            {
                $project: { _id: 0 }
            }
        ]);

        res.status(200).json({
            status: 'success',
            data: stats[0] || { message: 'No data found' }
        });
    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
};


exports.getAll = async (req, res) => {
    try {
        const users = await User.find();
        res.render('user.pug', { users });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

exports.getById = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).send('User not found');
        res.render('user.pug', { user });
    } catch (err) {
        res.status(404).send('User not found');
    }
};

exports.create = async (req, res) => {
    try {
        const newUser = await User.create(req.body);
        res.status(201).json(newUser);
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

exports.update = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.userId, req.body, {
            new: true,
            runValidators: true
        });
        if (!user) return res.status(404).send('Not found');
        res.json(user);
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

exports.remove = async (req, res) => {
    try {
        await User.findByIdAndDelete(req.params.userId);
        res.status(204).send();
    } catch (err) {
        res.status(404).send('User not found');
    }
};


