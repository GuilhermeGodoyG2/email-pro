const mockEmailsSent = [
  {
    id: 1,
    campaign_id: 1,
    contact_id: 1,
    status: "delivered",
    sent_date: "2024-01-01T10:00:00Z",
    delivered_date: "2024-01-01T10:05:00Z",
    opened_date: "2024-01-01T11:00:00Z",
    clicked_date: null
  },
  {
    id: 2,
    campaign_id: 1,
    contact_id: 2,
    status: "opened",
    sent_date: "2024-01-01T10:00:00Z",
    delivered_date: "2024-01-01T10:05:00Z",
    opened_date: "2024-01-01T12:00:00Z",
    clicked_date: "2024-01-01T12:30:00Z"
  }
];

export const EmailSent = {
  list: (sort = "") => {
    return Promise.resolve([...mockEmailsSent].sort((a, b) => {
      if (sort.startsWith("-")) {
        const field = sort.slice(1);
        return new Date(b[field]) - new Date(a[field]);
      }
      return 0;
    }));
  },
  create: (data) => {
    const newEmail = { ...data, id: Date.now() };
    mockEmailsSent.push(newEmail);
    return Promise.resolve(newEmail);
  },
  update: (id, data) => {
    const index = mockEmailsSent.findIndex(e => e.id === id);
    if (index !== -1) {
      mockEmailsSent[index] = { ...mockEmailsSent[index], ...data };
      return Promise.resolve(mockEmailsSent[index]);
    }
    return Promise.reject(new Error("Email not found"));
  },
  delete: (id) => {
    const index = mockEmailsSent.findIndex(e => e.id === id);
    if (index !== -1) {
      mockEmailsSent.splice(index, 1);
      return Promise.resolve();
    }
    return Promise.reject(new Error("Email not found"));
  }
};