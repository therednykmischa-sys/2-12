let users = [
  {
    id: 1,
    username: "admin",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
    createdAt: "2024-01-01T10:00:00Z"
  },
  {
    id: 2,
    username: "user1",
    email: "user1@example.com",
    password: "password123",
    role: "user",
    createdAt: "2024-01-02T11:30:00Z"
  },
  {
    id: 3,
    username: "user2",
    email: "user2@example.com",
    password: "password456",
    role: "user",
    createdAt: "2024-01-03T14:20:00Z"
  }
];

// Простий об’єкт токенів
const tokens = {};

const userModel = {
  getAll: () => {
    return users.map(u => {
      const { password, ...rest } = u;
      return rest;
    });
  },

  findById: (id) => {
    const user = users.find(u => u.id === parseInt(id));
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
  },

  findByEmail: (email) => {
    return users.find(u => u.email === email);
  },

  create: (data) => {
    const newUser = {
      id: users.length ? Math.max(...users.map(u => u.id)) + 1 : 1,
      ...data,
      role: "user",
      createdAt: new Date().toISOString()
    };

    users.push(newUser);

    const { password, ...rest } = newUser;
    return rest;
  },

  update: (id, data) => {
    const index = users.findIndex(u => u.id === parseInt(id));
    if (index === -1) return null;
    users[index] = { ...users[index], ...data };
    const { password, ...rest } = users[index];
    return rest;
  },

  delete: (id) => {
    const idx = users.findIndex(u => u.id === parseInt(id));
    if (idx === -1) return false;
    users.splice(idx, 1);
    return true;
  },

  checkPassword: (user, password) => user.password === password,

  saveToken: (userId, token) => {
    tokens[userId] = token;
  },

  verifyToken: (token) => {
    const userId = Object.keys(tokens).find(key => tokens[key] === token);
    if (!userId) return null;
    return userModel.findById(parseInt(userId));
  }
};

module.exports = userModel;
