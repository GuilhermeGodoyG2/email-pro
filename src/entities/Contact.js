const mockContacts = [
  {
    id: 1,
    email: "joao@example.com",
    first_name: "João",
    last_name: "Silva",
    company: "Empresa A",
    phone: "11999999999",
    tags: ["cliente", "vip"],
    status: "active",
    created_date: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    email: "maria@example.com",
    first_name: "Maria",
    last_name: "Santos",
    company: "Empresa B",
    tags: ["prospect"],
    status: "active",
    created_date: "2024-01-02T00:00:00Z"
  }
];

export const Contact = {
  list: (sort = "") => {
    return Promise.resolve([...mockContacts].sort((a, b) => {
      if (sort.startsWith("-")) {
        const field = sort.slice(1);
        return new Date(b[field]) - new Date(a[field]);
      }
      return 0;
    }));
  },
  create: (data) => {
    const newContact = { ...data, id: Date.now() };
    mockContacts.push(newContact);
    return Promise.resolve(newContact);
  },
  update: (id, data) => {
    const index = mockContacts.findIndex(c => c.id === id);
    if (index !== -1) {
      mockContacts[index] = { ...mockContacts[index], ...data };
      return Promise.resolve(mockContacts[index]);
    }
    return Promise.reject(new Error("Contact not found"));
  },
  delete: (id) => {
    const index = mockContacts.findIndex(c => c.id === id);
    if (index !== -1) {
      mockContacts.splice(index, 1);
      return Promise.resolve();
    }
    return Promise.reject(new Error("Contact not found"));
  }
};