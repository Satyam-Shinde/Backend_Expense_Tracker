// small helper(s) if you want to add validation later
module.exports = {
    isValidCategory: (cat) => typeof cat === 'string' && cat.length > 0
};
