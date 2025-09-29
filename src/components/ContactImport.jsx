import React, { useState } from "react";
import { motion } from "framer-motion";
import { Contact } from "@/entities/Contact";
import { ExtractDataFromUploadedFile, UploadFile } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Upload, FileText, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ContactImport({ onImport, onCancel }) {
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
    }
  };

  const handleImport = async () => {
    if (!file) return;

    setImporting(true);
    setError(null);

    try {
      const { file_url } = await UploadFile({ file });
      
      const result = await ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "object",
          properties: {
            contacts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  first_name: { type: "string" },
                  last_name: { type: "string" },
                  email: { type: "string" },
                  company: { type: "string" },
                  phone: { type: "string" }
                },
                required: ["first_name", "email"]
              }
            }
          }
        }
      });

      if (result.status === "success" && result.output?.contacts) {
        await Contact.bulkCreate(result.output.contacts);
        setSuccess(true);
        setTimeout(() => {
          onImport();
          onCancel();
        }, 2000);
      } else {
        throw new Error("Não foi possível extrair os dados do arquivo");
      }
    } catch (error) {
      setError("Erro ao importar contatos. Verifique o formato do arquivo.");
    } finally {
      setImporting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md"
      >
        <Card className="bg-white shadow-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl font-bold">Importar Contatos</CardTitle>
            <Button variant="ghost" size="icon" onClick={onCancel}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {!success ? (
              <>
                <div className="text-center">
                  <p className="text-slate-600 mb-4">
                    Faça upload de um arquivo CSV ou Excel com os contatos
                  </p>
                  <div className="text-sm text-slate-500">
                    Colunas esperadas: first_name, last_name, email, company, phone
                  </div>
                </div>

                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <div className="text-lg font-medium text-slate-700 mb-2">
                      {file ? file.name : "Selecione um arquivo"}
                    </div>
                    <div className="text-sm text-slate-500">
                      CSV, Excel (máx. 10MB)
                    </div>
                  </label>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={onCancel}>
                    Cancelar
                  </Button>
                  <Button 
                    onClick={handleImport} 
                    disabled={!file || importing}
                    className="bg-gradient-to-r from-green-600 to-green-700"
                  >
                    {importing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        Importando...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Importar
                      </>
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  Importação Concluída!
                </h3>
                <p className="text-slate-600">
                  Os contatos foram importados com sucesso.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}