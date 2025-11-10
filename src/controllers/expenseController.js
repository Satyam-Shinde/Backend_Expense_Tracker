const Expense = require('../models/Expense');

exports.getAll = async (req, res, next) => {
    try {
        const expenses = await Expense.find({ userId: req.user.id }).sort({ date: -1 });
        res.json(expenses);
    } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
    try {
        const { amount, category, description = '', date } = req.body;
        if (amount == null || !category || !date) return res.status(400).json({ message: 'amount, category and date are required' });

        const exp = new Expense({
            userId: req.user.id,
            amount,
            category,
            description,
            date
        });
        await exp.save();
        res.status(201).json(exp);
    } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
    try {
        const id = req.params.id;
        const update = req.body;
        const updated = await Expense.findOneAndUpdate({ _id: id, userId: req.user.id }, update, { new: true });
        if (!updated) return res.status(404).json({ message: 'Expense not found' });
        res.json(updated);
    } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
    try {
        const id = req.params.id;
        const removed = await Expense.findOneAndDelete({ _id: id, userId: req.user.id });
        if (!removed) return res.status(404).json({ message: 'Expense not found' });
        res.json({ success: true });
    } catch (err) { next(err); }
};
