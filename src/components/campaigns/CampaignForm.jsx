import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export default function CampaignForm({ campaign, contacts, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    content: '',
    status: 'draft',
    scheduled_date: '',
    target_tags: [],
    total_recipients: contacts.length
  });

  useEffect(() => {
    if (campaign) {
      setFormData(campaign);
    }
  }, [campaign]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4">
          {campaign ? 'Editar Campanha' : 'Nova Campanha'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            name="name"
            placeholder="Nome da campanha"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <Input
            name="subject"
            placeholder="Assunto do email"
            value={formData.subject}
            onChange={handleChange}
            required
          />
          <textarea
            name="content"
            placeholder="Conteúdo HTML do email"
            value={formData.content}
            onChange={handleChange}
            className="w-full h-32 p-2 border border-gray-300 rounded-md"
            required
          />
          <Input
            name="scheduled_date"
            type="datetime-local"
            placeholder="Data de agendamento"
            value={formData.scheduled_date}
            onChange={handleChange}
          />
          <div className="flex gap-2">
            <Button type="submit">
              {campaign ? 'Salvar' : 'Criar'}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}