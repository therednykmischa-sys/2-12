let products = [
  {
    id: 1,
    name: "Ноутбук Dell XPS 13",
    description: "Потужний ультрабук",
    price: 45000,
    category: "electronics",
    inStock: true,
    quantity: 15,
    createdBy: 1,
    createdAt: "2024-01-05T09:00:00Z"
  },
  {
    id: 2,
    name: "iPhone 15",
    description: "Флагман Apple",
    price: 55000,
    category: "electronics",
    inStock: true,
    quantity: 25,
    createdBy: 2,
    createdAt: "2024-01-06T10:30:00Z"
  },
  {
    id: 3,
    name: "Футболка чорна",
    description: "Бавовняна футболка",
    price: 800,
    category: "clothing",
    inStock: true,
    quantity: 50,
    createdBy: 1,
    createdAt: "2024-01-07T11:45:00Z"
  }
];

const productModel = {
  getAll: (filters = {}) => {
    let items = [...products];

    if (filters.category) {
      items = items.filter(p => p.category === filters.category);
    }

    if (filters.inStock !== undefined) {
      items = items.filter(p => p.inStock === (filters.inStock === 'true'));
    }

    if (filters.search) {
      const s = filters.search.toLowerCase();
      items = items.filter(p =>
        p.name.toLowerCase().includes(s) ||
        p.description.toLowerCase().includes(s)
      );
    }

    if (filters.sort) {
      if (filters.sort === "price_asc") items.sort((a, b) => a.price - b.price);
      if (filters.sort === "price_desc") items.sort((a, b) => b.price - a.price);
    }

    const page = parseInt(filters.page) || 1;
    const limit = parseInt(filters.limit) || 10;

    const start = (page - 1) * limit;
    const result = items.slice(start, start + limit);

    return {
      products: result,
      total: items.length,
      page,
      totalPages: Math.ceil(items.length / limit),
      hasNextPage: start + limit < items.length,
      hasPrevPage: start > 0
    };
  },

  findById: (id) => {
    return products.find(p => p.id === parseInt(id));
  },

  create: (data) => {
    const newProduct = {
      id: products.length ? Math.max(...products.map(p => p.id)) + 1 : 1,
      ...data,
      createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    return newProduct;
  },

  update: (id, data) => {
    const idx = products.findIndex(p => p.id === parseInt(id));
    if (idx === -1) return null;
    products[idx] = { ...products[idx], ...data };
    return products[idx];
  },

  delete: (id) => {
    const idx = products.findIndex(p => p.id === parseInt(id));
    if (idx === -1) return false;
    products.splice(idx, 1);
    return true;
  },

  getByUser: (userId) => {
    return products.filter(p => p.createdBy === parseInt(userId));
  }
};

module.exports = productModel;
