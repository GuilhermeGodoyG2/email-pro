const mockCampaigns = [
  {
    id: 1,
    name: "Campanha de Lançamento",
    subject: "Novo produto disponível!",
    content: "<h1>Bem-vindo ao nosso novo produto!</h1>",
    status: "sent",
    scheduled_date: null,
    target_tags: ["cliente"],
    total_recipients: 100,
    sent_count: 95,
    delivered_count: 90,
    opened_count: 45,
    clicked_count: 10,
    created_date: "2024-01-01T00:00:00Z"
  },
  {
    id: 2,
    name: "Newsletter Janeiro",
    subject: "Atualizações do mês",
    content: "<h1>Veja as novidades de janeiro</h1>",
    status: "draft",
    scheduled_date: "2024-01-15T10:00:00Z",
    target_tags: ["prospect"],
    total_recipients: 50,
    sent_count: 0,
    delivered_count: 0,
    opened_count: 0,
    clicked_count: 0,
    created_date: "2024-01-02T00:00:00Z"
  }
];

export const Campaign = {
  list: (sort = "") => {
    return Promise.resolve([...mockCampaigns].sort((a, b) => {
      if (sort.startsWith("-")) {
        const field = sort.slice(1);
        return new Date(b[field]) - new Date(a[field]);
      }
      return 0;
    }));
  },
  create: (data) => {
    const newCampaign = { ...data, id: Date.now() };
    mockCampaigns.push(newCampaign);
    return Promise.resolve(newCampaign);
  },
  update: (id, data) => {
    const index = mockCampaigns.findIndex(c => c.id === id);
    if (index !== -1) {
      mockCampaigns[index] = { ...mockCampaigns[index], ...data };
      return Promise.resolve(mockCampaigns[index]);
    }
    return Promise.reject(new Error("Campaign not found"));
  },
  delete: (id) => {
    const index = mockCampaigns.findIndex(c => c.id === id);
    if (index !== -1) {
      mockCampaigns.splice(index, 1);
      return Promise.resolve();
    }
    return Promise.reject(new Error("Campaign not found"));
  }
};