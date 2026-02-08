module.exports = {
  collection: 'users',
  roles: ['user', 'admin'],
  normalizeEmail(email) {
    return String(email || '').toLowerCase().trim();
  },
  sanitizePublic(userDoc) {
    if (!userDoc) return null;
    const { password, ...safe } = userDoc;
    return safe;
  }
};
