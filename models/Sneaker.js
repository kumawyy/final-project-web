module.exports = {
  collection: 'sneakers',
  categories: ['running', 'casual', 'basketball'],
  sanitizePublic(doc) {
    if (!doc) return null;
    return doc;
  }
};
