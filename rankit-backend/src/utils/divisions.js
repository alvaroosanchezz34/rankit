exports.getDivisionByRating = (rating) => {
    if (rating < 900) return 'rookie';
    if (rating < 1100) return 'challenger';
    if (rating < 1300) return 'elite';
    return 'master';
};
