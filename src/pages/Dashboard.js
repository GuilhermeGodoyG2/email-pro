import React, { useState, useEffect } from "react";
import { Contact, Campaign, EmailSent } from "../entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Users, Mail, TrendingUp, Send, Plus, Eye, MousePointer } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion } from "framer-motion";

export default function Dashboard() {
  const [contacts, setContacts] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [emailsSent, setEmailsSent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [contactsData, campaignData, emailsData] = await Promise.all([
        Contact.list(),
        Campaign.list("-created_date"),
        EmailSent.list("-sent_date")
      ]);
      
      setContacts(contactsData);
      setCampaigns(campaignData);
      setEmailsSent(emailsData);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalContacts: contacts.length,
    activeCampaigns: campaigns.filter(c => c.status === 'sent').length,
    totalSent: emailsSent.length,
    deliveryRate: emailsSent.length > 0 ? (emailsSent.filter(e => e.status === 'delivered').length / emailsSent.length * 100).toFixed(1) : 0,
    openRate: emailsSent.length > 0 ? (emailsSent.filter(e => e.status === 'opened').length / emailsSent.length * 100).toFixed(1) : 0,
    clickRate: emailsSent.length > 0 ? (emailsSent.filter(e => e.status === 'clicked').length / emailsSent.length * 100).toFixed(1) : 0
  };

  const chartData = campaigns.slice(0, 7).map(campaign => ({
    name: campaign.name.substring(0, 15) + '...',
    enviados: campaign.sent_count || 0,
    abertos: campaign.opened_count || 0,
    cliques: campaign.clicked_count || 0
  }));

  return (
    <div className="p-6 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Dashboard</h1>
            <p className="text-slate-600">Visão geral das suas campanhas de email marketing</p>
          </div>
          <Link to={createPageUrl("Campaigns")}>
            <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg">
              <Plus className="w-4 h-4 mr-2" />
              Nova Campanha
            </Button>
          </Link>
        </motion.div>

        {/* Estatísticas Principais */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total de Contatos</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats.totalContacts.toLocaleString()}</div>
              <p className="text-xs text-green-600 font-medium">+12% este mês</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Campanhas Ativas</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats.activeCampaigns}</div>
              <p className="text-xs text-blue-600 font-medium">{campaigns.filter(c => c.status === 'scheduled').length} agendadas</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Taxa de Abertura</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats.openRate}%</div>
              <p className="text-xs text-green-600 font-medium">Acima da média</p>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Taxa de Clique</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <MousePointer className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{stats.clickRate}%</div>
              <p className="text-xs text-green-600 font-medium">+2.3% vs. mês anterior</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Gráficos */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg h-96">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Performance das Campanhas</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="enviados" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="abertos" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="cliques" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg h-96">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Campanhas Recentes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {campaigns.slice(0, 6).map((campaign, index) => (
                    <div key={campaign.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                      <div>
                        <h3 className="font-medium text-slate-900">{campaign.name}</h3>
                        <p className="text-sm text-slate-500">{campaign.subject}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-slate-900">{campaign.sent_count || 0} enviados</div>
                        <div className="text-xs text-slate-500">{campaign.status === 'sent' ? 'Enviada' : 'Rascunho'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Ações Rápidas */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid md:grid-cols-3 gap-6"
        >
          <Link to={createPageUrl("Contacts")}>
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer text-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Gerenciar Contatos</h3>
                    <p className="text-blue-100 text-sm">Adicionar e organizar lista</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("Campaigns")}>
            <Card className="bg-gradient-to-r from-green-500 to-green-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer text-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Criar Campanha</h3>
                    <p className="text-green-100 text-sm">Email marketing personalizado</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to={createPageUrl("Reports")}>
            <Card className="bg-gradient-to-r from-purple-500 to-purple-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer text-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Ver Relatórios</h3>
                    <p className="text-purple-100 text-sm">Análise de performance</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}