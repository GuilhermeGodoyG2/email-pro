import React, { useState, useEffect } from "react";
import { Campaign, Contact, EmailSent } from "../entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Badge } from "../components/ui/badge";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Mail, Eye, MousePointer, Download } from "lucide-react";
import { motion } from "framer-motion";
import { format, subDays, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Reports() {
  const [campaigns, setCampaigns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [emailsSent, setEmailsSent] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState("30");
  const [selectedCampaign, setSelectedCampaign] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [campaignData, contactData, emailsData] = await Promise.all([
      Campaign.list("-created_date"),
      Contact.list(),
      EmailSent.list("-sent_date")
    ]);
    
    setCampaigns(campaignData);
    setContacts(contactData);
    setEmailsSent(emailsData);
  };

  const getFilteredData = () => {
    const daysAgo = parseInt(selectedPeriod);
    const cutoffDate = subDays(new Date(), daysAgo);
    
    let filteredCampaigns = campaigns.filter(campaign => 
      isAfter(new Date(campaign.created_date), cutoffDate)
    );
    
    if (selectedCampaign !== "all") {
      filteredCampaigns = filteredCampaigns.filter(c => c.id === selectedCampaign);
    }
    
    return filteredCampaigns;
  };

  const calculateMetrics = () => {
    const filteredCampaigns = getFilteredData();
    const totalSent = filteredCampaigns.reduce((sum, c) => sum + (c.sent_count || 0), 0);
    const totalOpened = filteredCampaigns.reduce((sum, c) => sum + (c.opened_count || 0), 0);
    const totalClicked = filteredCampaigns.reduce((sum, c) => sum + (c.clicked_count || 0), 0);
    const totalDelivered = filteredCampaigns.reduce((sum, c) => sum + (c.delivered_count || 0), 0);
    
    return {
      totalSent,
      totalOpened,
      totalClicked,
      totalDelivered,
      openRate: totalSent > 0 ? (totalOpened / totalSent * 100).toFixed(1) : 0,
      clickRate: totalSent > 0 ? (totalClicked / totalSent * 100).toFixed(1) : 0,
      deliveryRate: totalSent > 0 ? (totalDelivered / totalSent * 100).toFixed(1) : 0
    };
  };

  const getPerformanceData = () => {
    const filteredCampaigns = getFilteredData().slice(0, 10);
    
    return filteredCampaigns.map(campaign => ({
      name: campaign.name.length > 15 ? campaign.name.substring(0, 15) + '...' : campaign.name,
      enviados: campaign.sent_count || 0,
      abertos: campaign.opened_count || 0,
      cliques: campaign.clicked_count || 0,
      taxa_abertura: campaign.sent_count > 0 ? ((campaign.opened_count || 0) / campaign.sent_count * 100).toFixed(1) : 0
    }));
  };

  const getStatusData = () => {
    return [
      { name: 'Enviadas', value: campaigns.filter(c => c.status === 'sent').length, color: '#10b981' },
      { name: 'Agendadas', value: campaigns.filter(c => c.status === 'scheduled').length, color: '#3b82f6' },
      { name: 'Rascunhos', value: campaigns.filter(c => c.status === 'draft').length, color: '#f59e0b' },
      { name: 'Canceladas', value: campaigns.filter(c => c.status === 'cancelled').length, color: '#ef4444' }
    ];
  };

  const exportReport = () => {
    const metrics = calculateMetrics();
    const data = {
      periodo: `${selectedPeriod} dias`,
      metricas: metrics,
      campanhas: getFilteredData().map(c => ({
        nome: c.name,
        assunto: c.subject,
        enviados: c.sent_count || 0,
        abertos: c.opened_count || 0,
        cliques: c.clicked_count || 0,
        status: c.status
      }))
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio-email-marketing-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const metrics = calculateMetrics();
  const performanceData = getPerformanceData();
  const statusData = getStatusData();

  return (
    <div className="p-6 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Relatórios</h1>
            <p className="text-slate-600">Análise detalhada da performance das suas campanhas</p>
          </div>
          <Button onClick={exportReport} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar Relatório
          </Button>
        </motion.div>

        {/* Filtros */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600">Período</label>
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">Últimos 7 dias</SelectItem>
                      <SelectItem value="30">Últimos 30 dias</SelectItem>
                      <SelectItem value="90">Últimos 90 dias</SelectItem>
                      <SelectItem value="365">Último ano</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600">Campanha</label>
                  <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
                    <SelectTrigger className="w-60">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas as campanhas</SelectItem>
                      {campaigns.map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id}>
                          {campaign.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Métricas Principais */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Emails Enviados</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{metrics.totalSent.toLocaleString()}</div>
              <Badge className="bg-blue-100 text-blue-800 mt-2">
                {getFilteredData().length} campanhas
              </Badge>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Taxa de Entrega</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{metrics.deliveryRate}%</div>
              <div className="text-xs text-green-600 font-medium mt-2">
                {metrics.totalDelivered.toLocaleString()} entregues
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Taxa de Abertura</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{metrics.openRate}%</div>
              <div className="text-xs text-purple-600 font-medium mt-2">
                {metrics.totalOpened.toLocaleString()} abertos
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Taxa de Clique</CardTitle>
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                <MousePointer className="w-5 h-5 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{metrics.clickRate}%</div>
              <div className="text-xs text-orange-600 font-medium mt-2">
                {metrics.totalClicked.toLocaleString()} cliques
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Gráficos */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg h-96">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Performance por Campanha</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                    <YAxis stroke="#64748b" fontSize={12} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="enviados" fill="#3b82f6" name="Enviados" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="abertos" fill="#10b981" name="Abertos" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="cliques" fill="#f59e0b" name="Cliques" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg h-96">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-slate-900">Status das Campanhas</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Taxa de Abertura por Tempo */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Evolução das Taxas de Abertura</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="taxa_abertura" 
                    stroke="#8b5cf6" 
                    strokeWidth={3}
                    name="Taxa de Abertura (%)"
                    dot={{ r: 6, fill: '#8b5cf6' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}