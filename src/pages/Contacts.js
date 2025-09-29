
import React, { useState, useEffect } from "react";
import { Contact } from "../entities/Contact";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Plus, Search, Upload, Users, Trash2, Edit, Tag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import ContactForm from "../components/contacts/ContactForm";
import ContactImport from "../components/contacts/ContactImport";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [selectedTag, setSelectedTag] = useState("all");

  useEffect(() => {
    loadContacts();
  }, []);

  useEffect(() => {
    let filtered = contacts;

    if (searchTerm) {
      filtered = filtered.filter(contact => 
        contact.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (contact.company && contact.company.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedTag !== "all") {
      filtered = filtered.filter(contact => 
        contact.tags && contact.tags.includes(selectedTag)
      );
    }

    setFilteredContacts(filtered);
  }, [contacts, searchTerm, selectedTag]);

  const loadContacts = async () => {
    const data = await Contact.list("-created_date");
    setContacts(data);
  };

  const handleContactSave = async (contactData) => {
    if (selectedContact) {
      await Contact.update(selectedContact.id, contactData);
    } else {
      await Contact.create(contactData);
    }
    setShowForm(false);
    setSelectedContact(null);
    loadContacts();
  };

  const handleEdit = (contact) => {
    setSelectedContact(contact);
    setShowForm(true);
  };

  const handleDelete = async (contactId) => {
    if (window.confirm("Tem certeza que deseja excluir este contato?")) {
      await Contact.delete(contactId);
      loadContacts();
    }
  };

  const getAllTags = () => {
    const tags = new Set();
    contacts.forEach(contact => {
      if (contact.tags) {
        contact.tags.forEach(tag => tags.add(tag));
      }
    });
    return Array.from(tags);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-yellow-100 text-yellow-800';
      case 'unsubscribed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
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
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Contatos</h1>
            <p className="text-slate-600">Gerencie sua lista de contatos para email marketing</p>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <Button 
              variant="outline" 
              onClick={() => setShowImport(true)}
              className="flex-1 md:flex-none"
            >
              <Upload className="w-4 h-4 mr-2" />
              Importar
            </Button>
            <Button 
              onClick={() => setShowForm(true)}
              className="flex-1 md:flex-none bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
            >
              <Plus className="w-4 h-4 mr-2" />
              Novo Contato
            </Button>
          </div>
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
              <CardTitle className="text-sm font-medium text-slate-600">Total de Contatos</CardTitle>
              <Users className="w-5 h-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">{contacts.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Ativos</CardTitle>
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {contacts.filter(c => c.status === 'active').length}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Descadastrados</CardTitle>
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {contacts.filter(c => c.status === 'unsubscribed').length}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Tags</CardTitle>
              <Tag className="w-5 h-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {getAllTags().length}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Filtros */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Buscar contatos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2 overflow-x-auto">
                  <Button
                    variant={selectedTag === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedTag("all")}
                  >
                    Todos
                  </Button>
                  {getAllTags().map((tag) => (
                    <Button
                      key={tag}
                      variant={selectedTag === tag ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTag(tag)}
                    >
                      {tag}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Lista de Contatos */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <div className="min-w-full">
                  <div className="bg-slate-50 px-6 py-4 border-b">
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4 font-medium text-slate-700">
                      <div className="md:col-span-2">Nome</div>
                      <div>Email</div>
                      <div>Empresa</div>
                      <div>Status</div>
                      <div>Ações</div>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    <AnimatePresence>
                      {filteredContacts.map((contact) => (
                        <motion.div
                          key={contact.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="px-6 py-4 hover:bg-slate-50/50 transition-colors"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                            <div className="md:col-span-2">
                              <div className="font-medium text-slate-900">
                                {contact.first_name} {contact.last_name}
                              </div>
                              {contact.tags && contact.tags.length > 0 && (
                                <div className="flex gap-1 mt-2">
                                  {contact.tags.slice(0, 2).map((tag) => (
                                    <Badge key={tag} variant="secondary" className="text-xs">
                                      {tag}
                                    </Badge>
                                  ))}
                                  {contact.tags.length > 2 && (
                                    <Badge variant="outline" className="text-xs">
                                      +{contact.tags.length - 2}
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </div>
                            <div className="text-slate-600">{contact.email}</div>
                            <div className="text-slate-600">{contact.company || '-'}</div>
                            <div>
                              <Badge className={getStatusColor(contact.status)}>
                                {contact.status === 'active' ? 'Ativo' : 
                                 contact.status === 'inactive' ? 'Inativo' : 'Descadastrado'}
                              </Badge>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(contact)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(contact.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </div>
              {filteredContacts.length === 0 && (
                <div className="text-center py-12">
                  <Users className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2">Nenhum contato encontrado</h3>
                  <p className="text-slate-600">Comece adicionando seus primeiros contatos</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Modais */}
        <AnimatePresence>
          {showForm && (
            <ContactForm
              contact={selectedContact}
              onSave={handleContactSave}
              onCancel={() => {
                setShowForm(false);
                setSelectedContact(null);
              }}
            />
          )}
          {showImport && (
            <ContactImport
              onImport={loadContacts}
              onCancel={() => setShowImport(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
