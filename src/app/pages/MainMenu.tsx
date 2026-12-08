import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  Heart,
  ArrowRight,
  CalendarCheck,
  Pencil,
  FileDown,
  ChevronRight,
} from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import jsPDF from "jspdf";
import bandeide from "../components/assets/icone_bandeide.svg"
import checklist from "../components/assets/checklist.svg"
import controleDor from "../components/assets/controle_da_dor.svg"
import alerta from "../components/assets/sinais_de_alerta_vermelho.svg"
import contato from "../components/assets/contatos_emergencia_sos.svg"
import { SpeakButton } from "../components/ui/SpeakButton";


interface PatientInfo {
  nome: string;
  dataCirurgia: string;
  tipoCirurgia: string;
  proximaConsulta: string;
  prontuario: string;
}

interface PainRecord {
  id: number;
  level: number;
  time: string;
  date: string;
}

interface Medication {
  id: string;
  nome: string;
  dose: string;
  horarios: string[];
  horarioInicial?: string;
  frequenciaHoras?: number;
}

interface AlertRecord {
  id: string;
  sinais: string[];
  observacao: string;
  data: string;
  hora: string;
}

function calcularDiasRecuperacao(dataCirurgia: string): number {
  if (!dataCirurgia) return 0;
  const cirurgia = new Date(dataCirurgia);
  const hoje = new Date();
  const diff = hoje.getTime() - cirurgia.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function formatarData(data: string): string {
  if (!data) return "Não informada";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function MainMenu() {
  const navigate = useNavigate();
  const profileId = localStorage.getItem("active_profile") || "";
  const hasActiveProfile = (() => {
    try {
      const profiles = JSON.parse(localStorage.getItem("profiles") || "[]");
      return Boolean(profileId) && Array.isArray(profiles) &&
        profiles.some((p: { id: string } | null) => p?.id === profileId);
    } catch {
      return false;
    }
  })();

  const [patientInfo, setPatientInfo] = useState<PatientInfo>(() => {
    const saved = hasActiveProfile ? localStorage.getItem(`${profileId}_patient_info`) : null;
    return saved ? JSON.parse(saved) : {
      nome: "Paciente",
      dataCirurgia: "",
      tipoCirurgia: "",
      proximaConsulta: "",
      prontuario: "Não informado",
    };
  });

  const [showEditModal, setShowEditModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);

  const [editForm, setEditForm] = useState<PatientInfo>({
    nome: patientInfo.nome || "",
    dataCirurgia: patientInfo.dataCirurgia || "",
    tipoCirurgia: patientInfo.tipoCirurgia || "",
    proximaConsulta: patientInfo.proximaConsulta || "",
    prontuario: patientInfo.prontuario || "",
  });

  useEffect(() => {
    if (!hasActiveProfile) {
      navigate("/", { replace: true });
      return;
    }
    localStorage.setItem(`${profileId}_patient_info`, JSON.stringify(patientInfo));
  }, [patientInfo, profileId, hasActiveProfile, navigate]);

  const handleOpenEdit = () => {
    setEditForm({
      nome: patientInfo.nome || "",
      dataCirurgia: patientInfo.dataCirurgia || "",
      tipoCirurgia: patientInfo.tipoCirurgia || "",
      proximaConsulta: patientInfo.proximaConsulta || "",
      prontuario: patientInfo.prontuario || "",
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!hasActiveProfile) return;
    setPatientInfo(editForm);
    const savedProfiles = localStorage.getItem("profiles");
    if (savedProfiles) {
      const profiles = JSON.parse(savedProfiles);
      const updated = profiles.map((p: { id: string; nome: string }) =>
        p.id === profileId ? { ...p, nome: editForm.nome } : p
      );
      localStorage.setItem("profiles", JSON.stringify(updated));
    }
    setShowEditModal(false);
  };

  const handleFinishTreatment = () => {
    if (!hasActiveProfile) return;

    // Exclui somente os dados do paciente atual.
    const profiles = JSON.parse(localStorage.getItem("profiles") || "[]");
    const updated = profiles.filter((p: { id: string }) => p.id !== profileId);
    const keys = Object.keys(localStorage).filter((key) =>
      key.startsWith(`${profileId}_`)
    );
    keys.forEach((key) => localStorage.removeItem(key));

    localStorage.setItem("profiles", JSON.stringify(updated));
    localStorage.removeItem("active_profile");
    // O Login decide entre cadastro novo e um perfil antigo preservado.
    navigate("/", { replace: true });
  };

  const handleGenerateReport = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    const addLine = (text: string, fontSize = 11, isBold = false) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", isBold ? "bold" : "normal");
      const lines = doc.splitTextToSize(text, pageWidth - 30);
      doc.text(lines, 15, y);
      y += 7 * lines.length;
    };

    const addSeparator = () => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.setDrawColor(200, 200, 200);
      doc.line(15, y, pageWidth - 15, y);
      y += 6;
    };

    const addSection = (title: string) => {
      y += 4;
      doc.setFillColor(59, 130, 246);
      doc.rect(15, y - 5, pageWidth - 30, 10, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(title, 18, y + 2);
      doc.setTextColor(0, 0, 0);
      y += 12;
    };

    // ── Cabeçalho ──────────────────────────────────────────────────
    doc.setFillColor(37, 99, 235);
    doc.rect(0, 0, pageWidth, 35, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Relatório de Recuperação Pós-Operatória", pageWidth / 2, 15, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Gerado em: ${new Date().toLocaleDateString("pt-BR")} às ${new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`, pageWidth / 2, 25, { align: "center" });
    doc.setTextColor(0, 0, 0);
    y = 45;

    // ── Dados do paciente ──────────────────────────────────────────
    addSection("Dados do Paciente");
    addLine(`Nome: ${patientInfo.nome}`, 11, true);
    addLine(`Tipo de Cirurgia: ${patientInfo.tipoCirurgia || "Não informado"}`);
    addLine(`Data da Cirurgia: ${formatarData(patientInfo.dataCirurgia)}`);
    addLine(`Dias de Recuperação: ${calcularDiasRecuperacao(patientInfo.dataCirurgia)} dias`);
    addLine(`Próxima Consulta: ${patientInfo.proximaConsulta ? formatarData(patientInfo.proximaConsulta) : "Não informada"}`);

    // ── Medicamentos ───────────────────────────────────────────────
    addSection("Medicamentos em Uso");
    const medications: Medication[] = JSON.parse(localStorage.getItem(`${profileId}_medications`) || "[]");
    if (medications.length === 0) {
      addLine("Nenhum medicamento cadastrado.");
    } else {
      medications.forEach((med, i) => {
        addLine(`${i + 1}. ${med.nome}${med.dose ? ` — ${med.dose}` : ""}`, 11, true);
        if (med.frequenciaHoras && med.horarioInicial) {
          addLine(`   Frequência: a cada ${med.frequenciaHoras}h, iniciando às ${med.horarioInicial}`);
        } else if (med.horarios.length > 0) {
          addLine(`   Horários: ${med.horarios.join(", ")}`);
        }
        y += 2;
      });
    }

    // ── Histórico de dor ───────────────────────────────────────────
    addSection("Histórico de Nível de Dor");
    const painRecords: PainRecord[] = JSON.parse(localStorage.getItem(`${profileId}_pain_records`) || "[]");
    if (painRecords.length === 0) {
      addLine("Nenhum registro de dor encontrado.");
    } else {
      const media = Math.round(painRecords.reduce((s, r) => s + r.level, 0) / painRecords.length);
      const maior = Math.max(...painRecords.map(r => r.level));
      const menor = Math.min(...painRecords.map(r => r.level));
      addLine(`Registros: ${painRecords.length}  |  Média: ${media}  |  Maior: ${maior}  |  Menor: ${menor}`);
      addSeparator();
      painRecords.forEach(record => {
        const descricao = record.level <= 3 ? "Leve" : record.level <= 6 ? "Moderada" : "Forte";
        addLine(`• ${record.date} às ${record.time} — Nível ${record.level}/10 (${descricao})`);
      });
    }

    // ── Sinais de alerta ───────────────────────────────────────────
    addSection("Histórico de Sinais de Alerta");
    const alertRecords: AlertRecord[] = JSON.parse(localStorage.getItem(`${profileId}_alert_records`) || "[]");
    if (alertRecords.length === 0) {
      addLine("Nenhum sinal de alerta registrado.");
    } else {
      alertRecords.forEach(record => {
        addLine(`• ${record.data} às ${record.hora}`, 11, true);
        addLine(`  Sinais: ${record.sinais.join(", ")}`);
        if (record.observacao) {
          addLine(`  Observação: ${record.observacao}`);
        }
        y += 2;
      });
    }

    // ── Rodapé ─────────────────────────────────────────────────────
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${totalPages} — Relatório gerado pelo app Cuidados Pós-Operatórios`,
        pageWidth / 2,
        290,
        { align: "center" }
      );
    }

    // Baixa o arquivo
    const nomeArquivo = `relatorio_${patientInfo.nome.replace(/\s+/g, "_")}_${new Date().toLocaleDateString("pt-BR").replace(/\//g, "-")}.pdf`;
    doc.save(nomeArquivo);
  };

  const diasRecuperacao = calcularDiasRecuperacao(patientInfo.dataCirurgia);


  const menuItems = [
    {
      title: "Cuidados pós-operatórios",
      description: "Instruções e recomendações",
      icon: bandeide,
      path: "/cuidados",
      iconColor: "text-[#065F46]",
      iconBg: "bg-[#DDF2E9]",
    },
    {
      title: "Checklist diário",
      description: "Registre suas atividades",
      icon: checklist,
      path: "/checklist",
      iconColor: "text-[#0D9488]",
      iconBg: "bg-[#CCFBF1]",
    },
    {
      title: "Controle da dor",
      description: "Registre e monitore sua dor",
      icon: controleDor,
      path: "/dor",
      iconColor: "text-[#B54C38]",
      iconBg: "bg-[#FDE7DF]",
    },
    {
      title: "Sinais de alerta",
      description: "Saiba quando procurar ajuda",
      icon: alerta,
      path: "/alertas",
      iconColor: "text-[#B91C1C]",
      iconBg: "bg-[#FEE2E2]",
    },
    {
      title: "Contato de emergência",
      description: "Acesse os números importantes",
      icon: contato,
      path: "/emergencia",
      iconColor: "text-[#B91C1C]",
      iconBg: "bg-[#FEE2E2]",
      fullWidth: true,
      emergency: true,
    },
  ];


  if (!hasActiveProfile) return null;

  return (
    <div className="min-h-screen bg-[#F5F8F6]">

      {/* Header */}
      <div>
        {/* Header — Orgânico Premium */}
        <header className="relative isolate overflow-hidden bg-gradient-to-br from-[#043D30] to-[#065F46] rounded-b-[32px]">

          {/* Formas orgânicas decorativas */}
          <div
            className="absolute inset-0 pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
            <svg
              className="absolute bottom-0 right-0 w-full h-full"
              viewBox="0 0 390 220"
              preserveAspectRatio="none"
              fill="none"
            >
              {/* Primeira camada */}
              <path
                d="M390 15C275 45 320 140 95 220H390V15Z"
                fill="#0D9488"
                fillOpacity="0.40"
              />

              {/* Segunda camada */}
              <path
                d="M390 95C290 90 295 175 205 220H390V95Z"
                fill="#14B8A6"
                fillOpacity="0.20"
              />
            </svg>
          </div>

          {/* Conteúdo do cabeçalho */}
          <div className="relative z-10 max-w-4xl mx-auto px-5 pt-6 pb-10">

            {/* Identidade visual */}
            <div className="flex items-center justify-between gap-4">

              {/* Logotipo */}
              <div className="flex items-center gap-3 min-w-0">

                {/* Símbolo da marca */}
                <div className="w-12 h-12 shrink-0 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                  <Heart
                    className="w-6 h-6 text-white"
                    strokeWidth={1.8}
                  />
                </div>

                {/* Nome e slogan */}
                <div>
                  <h1 className="text-2xl font-bold tracking-tight leading-tight text-white">
                    Cuida
                    <span className="text-[#99E8D5]">Pós</span>
                  </h1>
                </div>

              </div>

            </div>

            {/* Boas-vindas */}
            <div className="mt-8">

              <h2 className="text-[28px] sm:text-3xl font-bold tracking-tight leading-tight text-white">
                Olá, {patientInfo.nome}!
              </h2>

              {/* Detalhe em coral */}
              <div className="mt-4 w-8 h-1 rounded-full bg-[#F47765]" />

            </div>

          </div>
        </header>
        <div className="relative z-20 max-w-4xl mx-auto px-5 -mt-7">

          <Card className="mb-6 rounded-[20px] bg-white border border-[#E2EBE6] shadow-[0_4px_20px_rgba(6,95,70,0.08)]">

            <CardContent className="p-4">

              {/* Informações da recuperação */}
              <div className="flex items-center gap-3">

                {/* Ícone */}
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#DDF2E9] flex items-center justify-center">
                  <CalendarCheck
                    className="w-7 h-7 text-[#065F46]"
                    strokeWidth={1.8}
                  />
                </div>

                {/* Textos */}
                <div className="flex-1 min-w-0">

                  <h2 className="text-base font-semibold text-[#12332C]">
                    Sua recuperação
                  </h2>

                  {diasRecuperacao > 0 ? (
                    <>
                      <p className="mt-1 text-2xl font-bold tracking-tight text-[#065F46]">
                        {diasRecuperacao}º dia
                      </p>

                      <p className="text-sm text-[#64748B]">
                        De pós-operatório
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                      Data da cirurgia não informada
                    </p>
                  )}

                </div>

                {/* Edição quando a data já estiver informada */}
                {diasRecuperacao > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleOpenEdit}
                    aria-label="Editar data da cirurgia"
                    className="w-12 h-12 shrink-0 rounded-xl bg-[#F0F7F3] text-[#065F46] hover:bg-[#DDF2E9] hover:text-[#065F46]"
                  >
                    <Pencil
                      className="w-5 h-5"
                      strokeWidth={1.8}
                    />
                  </Button>
                )}

              </div>

              {/* Botão principal quando não houver data */}
              {diasRecuperacao <= 0 && (
                <Button
                  onClick={handleOpenEdit}
                  className="relative mt-4 w-full h-12 rounded-xl bg-[#047857] hover:bg-[#065F46] text-white text-sm font-semibold transition-colors duration-200"
                >
                  <span className="px-6">
                    Informar data da cirurgia
                  </span>

                  <ArrowRight
                    className="absolute right-4 w-5 h-5"
                    strokeWidth={1.8}
                  />
                </Button>
              )}

            </CardContent>

          </Card>

        </div>

        {/* Menu Grid */}
        <section className="max-w-4xl mx-auto px-5 pb-1">

          {/* Título da seção */}
          <div className="mb-5">


            <p className="mt-1 text-sm text-[#64748B]">
              Orientações para o seu pós-operatório:
            </p>

          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-2 gap-3">

            {menuItems.map((item) => {


              return (
                <Card
                  key={item.path}
                  className={`
            group relative overflow-hidden
            rounded-2xl border
            transition-all duration-200
            shadow-[0_2px_8px_rgba(6,95,70,0.04)]
            hover:shadow-[0_4px_16px_rgba(6,95,70,0.10)]
            ${item.fullWidth ? "col-span-2" : ""}
            ${item.emergency
                      ? "bg-[#FFF5F3] border-[#F3D7D2]"
                      : "bg-white border-[#E2EBE6] hover:border-[#B8DCCE]"
                    }
          `}
                >

                  <button
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="
              block w-full h-full text-left
              rounded-2xl
              active:scale-[0.98]
              transition-transform duration-200
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-inset
              focus-visible:ring-[#065F46]
            "
                  >

                    <CardContent
                      className={`
                p-4 h-full
                ${item.fullWidth
                          ? "flex items-center gap-3"
                          : "flex flex-col items-center text-center gap-3 min-h-[156px]"
                        }
              `}
                    >

                      {/* Área do ícone */}
                      <div
                        className={`
                  flex items-start
                  ${item.fullWidth
                            ? "shrink-0"
                            : "w-full justify-center"
                          }
                `}
                      >

                        <div
                          className={`
                    ${item.iconBg}
                    w-[80px] h-[80px]
                    rounded-[14px]
                    flex items-center justify-center
                    shrink-0
                  `}
                        >
                          <img src={item.icon}
                            className="w-15 h-15 object-contain"
                          />
                        </div>

                        {/* Seta dos cards menores */}
                        {!item.fullWidth && (
                          <ChevronRight
                            className="
                      w-4 h-4 text-slate-400
                      group-hover:text-[#065F46]
                      group-hover:translate-x-0.5
                      transition-all duration-200
                      absolute top-4 right-4
                    "
                          />
                          
                        )}

                      </div>

                      {/* Informações da funcionalidade */}
                      <div className="flex-1 min-w-0">

                        <h3
                          className={`
                    text-sm sm:text-base
                    font-semibold leading-snug
                    ${item.emergency
                              ? "text-[#991B1B]"
                              : "text-[#12332C]"
                            }
                  `}
                        >
                          {item.title}
                        </h3>

                      </div>

                      {/* Seta do card horizontal */}
                      {item.fullWidth && (
                        <ChevronRight
                          className={`
                    w-5 h-5 shrink-0
                    ${item.emergency
                              ? "text-[#B91C1C]"
                              : "text-slate-400"
                            }
                    group-hover:translate-x-1
                    transition-transform duration-200
                  `}
                        />
                      )}

                    <SpeakButton text={item.title} />
                    </CardContent>

                  </button>

                </Card>
              );
            })}

          </div>

        </section>
        {/* Botão Enviar Relatório */}
        <Card
          className="mt-4 mx-5 cursor-pointer border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-colors"
          onClick={handleGenerateReport}
        >
          <CardContent className="py-4">
            <div className="flex items-center justify-center gap-2">
              <FileDown className="w-5 h-5 text-emerald-700" />
              <p className="text-center text-emerald-700 font-medium">
                Enviar Relatório
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Botão finalizar tratamento */}
        <Card
          className="mt-4 cursor-pointer border-2 border-dashed border-gray-300 hover:border-red-400 hover:bg-red-50 transition-colors"
          onClick={() => setShowFinishModal(true)}
        >
          <CardContent className="py-4">
            <p className="text-center text-gray-500 hover:text-red-500 font-medium transition-colors">
              Tratamento Finalizado?
            </p>
          </CardContent>
        </Card>

      </div>

      {/* Modal de editar informações */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowEditModal(false)} />
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md mx-4 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Editar Informações</h2>
            <p className="text-sm text-gray-500">Atualize suas informações de recuperação.</p>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Nome</Label>
                <Input
                  value={editForm.nome}
                  onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })}
                  placeholder="Seu nome completo"
                />
              </div>
              <div className="space-y-2">
                <Label>Data da Cirurgia</Label>
                <Input
                  type="date"
                  value={editForm.dataCirurgia}
                  onChange={(e) => setEditForm({ ...editForm, dataCirurgia: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo de Cirurgia</Label>
                <Input
                  value={editForm.tipoCirurgia}
                  onChange={(e) => setEditForm({ ...editForm, tipoCirurgia: e.target.value })}
                  placeholder="Ex: Apendicectomia, Cesárea..."
                />
              </div>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                Cancelar
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSaveEdit}>
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de finalizar tratamento */}
      {showFinishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowFinishModal(false)} />
          <div className="relative bg-white rounded-lg shadow-lg w-full max-w-md mx-4 p-6 space-y-4">
            <h2 className="text-lg font-semibold">Finalizar Tratamento</h2>
            <p className="text-sm text-gray-500">Seu tratamento já encerrou?</p>
            <p className="text-sm text-gray-500">
              Ao confirmar, todos os dados deste perfil serão apagados e o app voltará
              ao início. Essa ação não pode ser desfeita.
            </p>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowFinishModal(false)}>
                Cancelar
              </Button>
              <Button className="bg-red-600 hover:bg-red-700" onClick={handleFinishTreatment}>
                Sim, finalizar
              </Button>
            </div>
          </div>
        </div>
      )}



    </div>
  );
}