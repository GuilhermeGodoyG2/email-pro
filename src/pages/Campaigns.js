import React, { useState, useEffect } from "react";
import { Campaign, Contact } from "../entities/all";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Plus, Mail, Calendar, Send, Eye, MoreHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

import CampaignForm from "../components/campaigns/CampaignForm";
import CampaignPreview from "../components/campaigns/CampaignPreview";

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewCampaign, setPreviewCampaign] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [campaignData, contactData] = await Promise.all([
      Campaign.list("-created_date"),
      Contact.list()
    ]);
    setCampaigns(campaignData);
    setContacts(contactData);
  };

  const handleCampaignSave = async (campaignData) => {
    if (selectedCampaign) {
      await Campaign.update(selectedCampaign.id, campaignData);
    } else {
      await Campaign.create(campaignData);
    }
    setShowForm(false);
    setSelectedCampaign(null);
    loadData();
  };

  const handleEdit = (campaign) => {
    setSelectedCampaign(campaign);
    setShowForm(true);
  };

  const handlePreview = (campaign) => {
    setPreviewCampaign(campaign);
    setShowPreview(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'sent': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'draft': return 'Rascunho';
      case 'scheduled': return 'Agendada';
      case 'sent': return 'Enviada';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  };

  return (
    <div className="p-6 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Campanhas</h1>
            <p className="text-slate-600">Crie e gerencie suas campanhas de email marketing</p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Campanha
          </Button>
        </motion.div>

        {/* Estatísticas */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total de Campanhas</CardTitle>
              <Mail className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{campaigns.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Enviadas</CardTitle>
              <Send className="w-5 h-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {campaigns.filter(c => c.status === 'sent').length}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Agendadas</CardTitle>
              <Calendar className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {campaigns.filter(c => c.status === 'scheduled').length}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Taxa Média de Abertura</CardTitle>
              <Eye className="w-5 h-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {campaigns.length > 0 ? 
                  ((campaigns.reduce((sum, c) => sum + (c.opened_count || 0), 0) / 
                    campaigns.reduce((sum, c) => sum + (c.sent_count || 0), 0) * 100) || 0).toFixed(1)
                  : 0}%
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Lista de Campanhas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-slate-900">Suas Campanhas</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-4 p-6">
                <AnimatePresence>
                  {campaigns.map((campaign) => (
                    <motion.div
                      key={campaign.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="border border-slate-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 bg-white"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                              <Mail className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold text-lg text-slate-900">{campaign.name}</h3>
                                <Badge className={getStatusColor(campaign.status)}>
                                  {getStatusText(campaign.status)}
                                </Badge>
                              </div>
                              <p className="text-slate-600 mb-3">{campaign.subject}</p>
                              
                              <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                <div>
                                  <span className="font-medium">Destinatários:</span> {campaign.total_recipients || 0}
                                </div>
                                {campaign.sent_count > 0 && (
                                  <>
                                    <div>
                                      <span className="font-medium">Enviados:</span> {campaign.sent_count}
                                    </div>
                                    <div>
                                      <span className="font-medium">Abertos:</span> {campaign.opened_count || 0}
                                    </div>
                                    <div>
                                      <span className="font-medium">Cliques:</span> {campaign.clicked_count || 0}
                                    </div>
                                  </>
                                )}
                                {campaign.scheduled_date && (
                                  <div>
                                    <span className="font-medium">Agendada para:</span>{' '}
                                    {format(new Date(campaign.scheduled_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePreview(campaign)}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Visualizar
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(campaign)}
                          >
                            Editar
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              
              {campaigns.length === 0 && (
                <div className="text-center py-12">
                  <Mail className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2">Nenhuma campanha criada</h3>
                  <p className="text-slate-600 mb-4">Comece criando sua primeira campanha de email marketing</p>
                  <Button onClick={() => setShowForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Criar Primeira Campanha
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Modais */}
        <AnimatePresence>
          {showForm && (
            <CampaignForm
              campaign={selectedCampaign}
              contacts={contacts}
              onSave={handleCampaignSave}
              onCancel={() => {
                setShowForm(false);
                setSelectedCampaign(null);
              }}
            />
          )}
          {showPreview && (
            <CampaignPreview
              campaign={previewCampaign}
              onClose={() => setShowPreview(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}