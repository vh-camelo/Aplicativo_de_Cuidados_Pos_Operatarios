import { useState, useEffect } from "react";
import { useNavigate } from "react-router";

import {
  TriangleAlert,
  PhoneCall,
  ClipboardList,
  ShieldAlert,
  CircleCheck,
  CircleAlert,
  Thermometer,
  Droplets,
  Activity,
  Bandage,
  Wind,
  HeartPulse,
  Brain,
  Frown,
  Scan,
  Check,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  CalendarDays,
  Clock,
  Hospital,
  Heart,
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { PageHeader } from "../components/ui/PageHeader";
import { SpeakButton } from "../components/ui/SpeakButton";

interface AlertRecord {
  id: string;
  sinais: string[];
  observacao: string;
  data: string;
  hora: string;
}

// Sinais de alerta e suas configurações visuais
const emergencySigns = [
  {
    title: "Febre Alta",
    description: "Temperatura acima de 38°C persistente",
    icon: Thermometer,
  },
  {
    title: "Sangramento Excessivo",
    description: "Sangramento que não para ou piora",
    icon: Droplets,
  },
  {
    title: "Dor Intensa",
    description: "Dor que não melhora com medicação",
    icon: Activity,
  },
  {
    title: "Secreção Purulenta",
    description: "Pus ou secreção com mau cheiro na ferida",
    icon: Bandage,
  },
  {
    title: "Inchaço Excessivo",
    description: "Inchaço que aumenta rapidamente",
    icon: CircleAlert,
  },
  {
    title: "Vermelhidão Crescente",
    description: "Vermelhidão que se espalha pela pele",
    icon: Scan,
  },
  {
    title: "Falta de Ar",
    description: "Dificuldade para respirar ou respiração rápida",
    icon: Wind,
  },
  {
    title: "Náusea e Vômito",
    description: "Náusea e vômito persistentes",
    icon: Frown,
  },
  {
    title: "Abertura da Ferida",
    description: "Pontos ou ferida que se abre",
    icon: Bandage,
  },
  {
    title: "Dor no Peito",
    description: "Dor no peito ou palpitações",
    icon: HeartPulse,
  },
  {
    title: "Confusão Mental",
    description: "Desorientação ou confusão",
    icon: Brain,
  },
  {
    title: "Reação Alérgica",
    description: "Coceira intensa, urticária ou inchaço",
    icon: ShieldAlert,
  },
];

// Situações que exigem atendimento de emergência
const hospitalSigns = [
  "Dificuldade para respirar",
  "Dor no peito ou palpitações fortes",
  "Sangramento intenso que não para",
  "Febre alta (acima de 39°C)",
  "Confusão ou desorientação",
  "Reação alérgica com inchaço na língua ou garganta",
];

// Data de referência local — reinicia às 02h
function getDayKey(): string {
  const now = new Date();

  if (now.getHours() < 2) {
    now.setDate(now.getDate() - 1);
  }

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function WarningSign() {
  const navigate = useNavigate();

  const profileId =
    localStorage.getItem("active_profile") || "";

  const [todayKey, setTodayKey] = useState(getDayKey);

  // Controle da exibição do formulário
  const [showForm, setShowForm] = useState<boolean>(() => {
    const savedDay = localStorage.getItem(
      `${profileId}_alert_day`
    );

    const savedShow = localStorage.getItem(
      `${profileId}_alert_show`
    );

    if (savedDay === getDayKey() && savedShow) {
      return JSON.parse(savedShow);
    }

    return false;
  });

  // Sinais selecionados
  const [sinaisSelecionados, setSinaisSelecionados] =
    useState<string[]>(() => {
      const savedDay = localStorage.getItem(
        `${profileId}_alert_day`
      );

      const savedSinais = localStorage.getItem(
        `${profileId}_alert_sinais`
      );

      if (savedDay === getDayKey() && savedSinais) {
        return JSON.parse(savedSinais);
      }

      return [];
    });

  // Observação adicional
  const [observacao, setObservacao] = useState<string>(() => {
    const savedDay = localStorage.getItem(
      `${profileId}_alert_day`
    );

    const savedObs = localStorage.getItem(
      `${profileId}_alert_obs`
    );

    if (savedDay === getDayKey() && savedObs) {
      return JSON.parse(savedObs);
    }

    return "";
  });

  // Histórico permanente
  const [records, setRecords] = useState<AlertRecord[]>(() => {
    const saved = localStorage.getItem(
      `${profileId}_alert_records`
    );

    return saved ? JSON.parse(saved) : [];
  });

  // Controles exclusivamente visuais
  const [showAllSigns, setShowAllSigns] = useState(false);
  const [showAllRecords, setShowAllRecords] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  // Verifica a mudança do dia
  useEffect(() => {
    const checkDay = () => {
      const currentDay = getDayKey();

      if (currentDay !== todayKey) {
        setShowForm(false);
        setSinaisSelecionados([]);
        setObservacao("");
        setTodayKey(currentDay);
      }
    };

    const interval = window.setInterval(checkDay, 30000);

    window.addEventListener("focus", checkDay);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", checkDay);
    };
  }, [todayKey]);

  // Salvamento automático do formulário
  useEffect(() => {
    localStorage.setItem(
      `${profileId}_alert_day`,
      todayKey
    );

    localStorage.setItem(
      `${profileId}_alert_show`,
      JSON.stringify(showForm)
    );

    localStorage.setItem(
      `${profileId}_alert_sinais`,
      JSON.stringify(sinaisSelecionados)
    );

    localStorage.setItem(
      `${profileId}_alert_obs`,
      JSON.stringify(observacao)
    );
  }, [
    profileId,
    todayKey,
    showForm,
    sinaisSelecionados,
    observacao,
  ]);

  // Salvamento do histórico
  useEffect(() => {
    localStorage.setItem(
      `${profileId}_alert_records`,
      JSON.stringify(records)
    );
  }, [records, profileId]);

  // Feedback temporário de salvamento
  useEffect(() => {
    if (!savedFeedback) return;

    const timeout = window.setTimeout(() => {
      setSavedFeedback(false);
    }, 3000);

    return () => window.clearTimeout(timeout);
  }, [savedFeedback]);

  // Selecionar ou desmarcar um sinal
  const toggleSinal = (title: string) => {
    setSinaisSelecionados((previous) =>
      previous.includes(title)
        ? previous.filter((sinal) => sinal !== title)
        : [...previous, title]
    );
  };

  // Cancelar preenchimento
  const handleCancel = () => {
    setShowForm(false);
    setSinaisSelecionados([]);
    setObservacao("");
  };

  // Registrar sinais ou ausência de sinais
  const handleRegistrar = (semSinais: boolean = false) => {
    if (!semSinais && sinaisSelecionados.length === 0) {
      return;
    }

    const now = new Date();

    const newRecord: AlertRecord = {
      id: Date.now().toString(),

      sinais: semSinais
        ? ["Nenhum sinal apresentado"]
        : [...sinaisSelecionados],

      observacao: semSinais ? "" : observacao.trim(),

      data: now.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }),

      hora: now.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setRecords((previous) => [newRecord, ...previous]);

    setSinaisSelecionados([]);
    setObservacao("");
    setShowForm(false);
    setSavedFeedback(true);
  };

  // Controle da quantidade de itens exibidos
  const visibleSigns = showAllSigns
    ? emergencySigns
    : emergencySigns.slice(0, 4);

  const visibleRecords = showAllRecords
    ? records
    : records.slice(0, 3);

  // Identifica sintomas que podem exigir atendimento imediato
  const hasEmergencySymptoms = sinaisSelecionados.some(
    (sinal) =>
      [
        "Falta de Ar",
        "Dor no Peito",
        "Sangramento Excessivo",
        "Confusão Mental",
      ].includes(sinal)
  );

  return (
    <div className="min-h-screen bg-[#F5F8F6]">

      {/* Cabeçalho reutilizável */}
      <PageHeader
        title="Sinais de alerta"
        subtitle="Saiba quando é necessário buscar ajuda."
        backPath="/menu"
      />

      <main className="max-w-4xl mx-auto px-5 pt-5 pb-8 space-y-6">

        {/* Aviso de segurança */}
        <Card className="
          rounded-2xl
          bg-[#FFF5F3]
          border border-[#F3D7D2]
          shadow-none
        ">

        </Card>


        {/* Registro diário de sinais */}
        <Card className="
  rounded-[20px] bg-white
  border border-[#E2EBE6]
  shadow-[0_2px_8px_rgba(6,95,70,0.04)]
">

          <CardContent className="p-4 space-y-4">
            <div>

              <h2 className="
        text-xl font-bold tracking-tight
        leading-snug text-[#12332C]
      ">
                Apresentou algum sinal de alerta hoje?
              </h2>

              <div className="flex items-center justify-between">

              <SpeakButton
                text="Apresentou algum sinal de alerta hoje? Registre o que está sentindo durante sua recuperação."
                className="!w-10 !h-10"
              />

            </div>

            </div>

            {/* Confirmação de registro */}
            {savedFeedback && (
              <div
                role="status"
                className="
          flex items-start gap-2 p-3
          rounded-xl bg-[#E8F4EE]
          border border-[#B8DCCE]
        "
              >

                <CircleCheck
                  className="w-5 h-5 shrink-0 text-[#047857]"
                />

                <div>
                  <p className="text-sm font-semibold text-[#065F46]">
                    Registro salvo!
                  </p>

                  <p className="mt-1 text-xs text-[#365C50]">
                    Sua informação foi adicionada ao histórico.
                    O registro não é enviado automaticamente
                    à equipe médica.
                  </p>
                </div>

              </div>
            )}


            {/* Botões de resposta */}
            {!showForm && (

              <div className="grid grid-cols-2 gap-3">

                {/* Sim */}
                <button
                  type="button"
                  disabled={savedFeedback}
                  onClick={() => {
                    setSavedFeedback(false);
                    setShowForm(true);
                  }}
                  className="
                    flex flex-col items-center
                    justify-center gap-2 p-4
                    min-h-[100px] rounded-2xl
                    bg-[#FFF5F3]
                    border border-[#F3D7D2]
                    hover:bg-[#FEE2E2]
                    active:scale-[0.98]
                    transition-all duration-200
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#B91C1C]
                    disabled:opacity-60
                  "
                >

                  <CircleAlert
                    className="w-8 h-8 text-[#B91C1C]"
                    strokeWidth={1.7}
                  />

                  <span className="text-sm font-semibold text-[#991B1B]">
                    Sim, tive
                  </span>

                </button>

                {/* Não */}
                <button
                  type="button"
                  disabled={savedFeedback}
                  onClick={() => handleRegistrar(true)}
                  className="
                    flex flex-col items-center
                    justify-center gap-2 p-4
                    min-h-[100px] rounded-2xl
                    bg-[#E8F4EE]
                    border border-[#B8DCCE]
                    hover:bg-[#DDF2E9]
                    active:scale-[0.98]
                    transition-all duration-200
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#065F46]
                    disabled:opacity-60
                  "
                >

                  <CircleCheck
                    className="w-8 h-8 text-[#065F46]"
                    strokeWidth={1.7}
                  />

                  <span className="text-sm font-semibold text-[#065F46]">
                    Não tive
                  </span>

                </button>

              </div>

            )}

            {/* Formulário de registro */}
            {showForm && (

              <div className="space-y-4">

                <div className="border-t border-[#E2EBE6]" />

                <div>

                  <h3 className="text-sm font-semibold text-[#12332C]">
                    Quais sinais você identificou?
                  </h3>

                  <p className="mt-1 text-xs text-[#64748B]">
                    Você pode selecionar mais de uma opção.
                  </p>

                </div>

                {/* Seleção dos sintomas */}
                <div className="space-y-2">

                  {emergencySigns.map((sign) => {
                    const Icon = sign.icon;

                    const selected =
                      sinaisSelecionados.includes(sign.title);

                    return (
                      <div
                        key={sign.title}
                        className="relative"
                      >

                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleSinal(sign.title)}
                          className={`
            w-full flex items-center gap-3
            rounded-xl border p-3 pr-16 text-left
            transition-all duration-200
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#B91C1C]
            ${selected
                              ? "bg-[#FFF5F3] border-[#F3B8AF]"
                              : "bg-white border-[#E2EBE6] hover:bg-[#F5F8F6]"
                            }
          `}
                        >

                          {/* Ícone do sintoma */}
                          <div className="
            w-10 h-10 shrink-0
            rounded-xl bg-[#FDE7DF]
            flex items-center justify-center
          ">
                            <Icon
                              className="w-5 h-5 text-[#B54C38]"
                              strokeWidth={1.8}
                            />
                          </div>

                          {/* Informações */}
                          <div className="flex-1 min-w-0">

                            <h4 className={`
              text-sm font-semibold leading-snug
              ${selected
                                ? "text-[#991B1B]"
                                : "text-[#12332C]"
                              }
            `}>
                              {sign.title}
                            </h4>

                            <p className="
              mt-1 text-xs leading-relaxed
              text-[#64748B]
            ">
                              {sign.description}
                            </p>

                          </div>

                          {/* Indicador de seleção */}
                          <div
                            aria-hidden="true"
                            className={`
              w-5 h-5 shrink-0 rounded-md
              border-2 flex items-center
              justify-center
              ${selected
                                ? "bg-[#B91C1C] border-[#B91C1C]"
                                : "bg-white border-[#CBD5D1]"
                              }
            `}
                          >
                            {selected && (
                              <Check
                                className="w-3.5 h-3.5 text-white"
                                strokeWidth={2.5}
                              />
                            )}
                          </div>

                        </button>

                        {/* Leitura em voz alta */}
                        <div className="
          absolute right-3 top-1/2
          -translate-y-1/2
        ">
                          <SpeakButton
                            text={`${sign.title}. ${sign.description}`}
                            className="!w-10 !h-10"
                          />
                        </div>

                      </div>
                    );
                  })}

                </div>

                {/* Quantidade de sinais selecionados */}
                {sinaisSelecionados.length > 0 && (

                  <div className="
                    flex items-center gap-2
                    rounded-lg bg-[#FFF5F3] px-3 py-2
                  ">

                    <CircleAlert className="w-4 h-4 text-[#B91C1C]" />

                    <p className="text-xs font-medium text-[#991B1B]">
                      {sinaisSelecionados.length}{" "}
                      {sinaisSelecionados.length === 1
                        ? "sinal selecionado"
                        : "sinais selecionados"}
                    </p>

                  </div>

                )}

                {/* Orientação contextual */}
                {hasEmergencySymptoms ? (

                  <div
                    role="alert"
                    className="
                      rounded-xl bg-[#FEE2E2]
                      border border-[#FECACA] p-4
                      space-y-3
                    "
                  >


                  </div>

                ) : sinaisSelecionados.length > 0 ? (

                  <div className="
                    rounded-xl bg-[#FFF5F3]
                    border border-[#F3D7D2] p-3
                  ">

                    <p className="text-sm leading-relaxed text-[#991B1B]">
                      Entre em contato imediatamente com sua
                      equipe médica para receber orientações.
                      Em caso de sintomas graves ou piora rápida,
                      procure atendimento de emergência.
                    </p>

                  </div>

                ) : null}

                {/* Observação adicional */}
                <div className="space-y-2">

                  <label
                    htmlFor="alert-observation"
                    className="text-sm font-semibold text-[#12332C]"
                  >
                    Observação adicional
                    <span className="ml-1 text-xs font-normal text-[#64748B]">
                      (opcional)
                    </span>
                  </label>

                  <textarea
                    id="alert-observation"
                    value={observacao}
                    onChange={(event) =>
                      setObservacao(event.target.value)
                    }
                    placeholder="Descreva o que está sentindo..."
                    rows={4}
                    className="
                      w-full rounded-xl
                      border border-[#E2EBE6]
                      bg-[#F5F8F6]
                      px-3 py-3 text-sm
                      text-[#12332C]
                      placeholder:text-[#94A3B8]
                      focus:outline-none
                      focus:ring-2
                      focus:ring-[#0D9488]
                      focus:border-transparent
                      resize-y
                    "
                  />

                </div>

                {/* Ações do formulário */}
                <div className="space-y-2">

                  <Button
                    type="button"
                    onClick={() => handleRegistrar(false)}
                    disabled={sinaisSelecionados.length === 0}
                    className="
                      w-full h-12 rounded-xl
                      bg-[#065F46] hover:bg-[#043D30]
                      text-white font-semibold
                      disabled:opacity-50
                    "
                  >

                    <Check className="w-5 h-5 mr-2" />

                    Salvar registro

                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    className="
                      w-full h-12 rounded-xl
                      border-[#E2EBE6]
                      bg-white text-[#64748B]
                      hover:bg-[#F5F8F6]
                    "
                  >
                    Cancelar
                  </Button>

                </div>

              </div>

            )}

          </CardContent>

        </Card>

        {/* Acesso rápido aos contatos de emergência */}
        <Card className="
          group overflow-hidden rounded-2xl
          bg-gradient-to-br
          from-[#B91C1C] to-[#991B1B]
          border-0
          shadow-[0_4px_12px_rgba(185,28,28,0.12)]
        ">

          <button
            type="button"
            onClick={() => navigate("/emergencia")}
            className="
              w-full text-left rounded-2xl
              active:scale-[0.98]
              transition-transform duration-200
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-inset
              focus-visible:ring-white
            "
          >

            <CardContent className="p-4 flex items-center gap-3">

              <div className="
                w-12 h-12 shrink-0 rounded-[14px]
                bg-white/15 border border-white/10
                flex items-center justify-center
              ">

                <PhoneCall
                  className="w-6 h-6 text-white"
                  strokeWidth={1.8}
                />

              </div>

              <div className="flex-1 min-w-0">

                <h2 className="text-base font-semibold text-white">
                  Contatos de emergência
                </h2>
              </div>

              <ChevronRight className="
                w-5 h-5 shrink-0 text-white
                group-hover:translate-x-1
                transition-transform duration-200
              " />

            </CardContent>

          </button>

        </Card>


        {/* Lista educativa dos sinais */}
        <section className="space-y-3">


          <div className="flex items-center justify-between gap-2">

            <h2 className="
    text-xl font-bold tracking-tight
    text-[#12332C]
  ">
              Conheça os sinais
            </h2>

            <div className="flex items-center gap-2">

              <span className="text-xs shrink-0 text-[#64748B]">
                {emergencySigns.length} sinais
              </span>

              <SpeakButton
                text="Conheça os sinais. Saiba quais alterações exigem atenção."
                className="!w-9 !h-9"
              />

            </div>

</div>


          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

            {visibleSigns.map((sign) => {
              const Icon = sign.icon;

              return (
                <Card
                  key={sign.title}
                  className="
        rounded-2xl bg-white
        border border-[#E2EBE6]
        shadow-none
      "
                >
                  <CardContent className="p-3 flex items-center gap-3">

                    {/* Ícone do sintoma */}
                    <div className="
          w-12 h-12 shrink-0
          rounded-[13px] bg-[#FDE7DF]
          flex items-center justify-center
        ">
                      <Icon
                        className="w-6 h-6 text-[#B54C38]"
                        strokeWidth={1.8}
                      />
                    </div>

                    {/* Informações */}
                    <div className="flex-1 min-w-0">

                      <h3 className="text-sm font-semibold text-[#12332C]">
                        {sign.title}
                      </h3>

                      <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                        {sign.description}
                      </p>

                    </div>

                    {/* Leitura em voz alta */}
                    <SpeakButton
                      text={`${sign.title}. ${sign.description}`}
                      className="!w-10 !h-10"
                    />

                  </CardContent>
                </Card>
              );
            })}

          </div>

          {/* Expandir lista */}
          <Button
            type="button"
            variant="outline"
            aria-expanded={showAllSigns}
            onClick={() => setShowAllSigns((previous) => !previous)}
            className="
              w-full h-12 rounded-xl
              bg-transparent border-[#B8DCCE]
              text-[#065F46]
              hover:bg-[#E8F4EE]
              font-medium
            "
          >

            {showAllSigns ? (
              <>
                Mostrar menos
                <ChevronUp className="w-4 h-4 ml-2" />
              </>
            ) : (
              <>
                Ver todos os {emergencySigns.length} sinais
                <ChevronDown className="w-4 h-4 ml-2" />
              </>
            )}

          </Button>

        </section>

        {/* Histórico de registros */}
        <section className="space-y-3">

          <div className="flex items-center justify-between gap-2">

            <h2 className="text-xl font-bold tracking-tight text-[#12332C]">
              Histórico de registros
            </h2>

            <span className="text-xs shrink-0 text-[#64748B]">
              {records.length} registros
            </span>

          </div>

          {/* Estado vazio */}
          {records.length === 0 ? (

            <Card className="
              rounded-2xl bg-white
              border border-dashed border-[#CBDDD3]
              shadow-none
            ">

              <CardContent className="
                px-5 py-8 flex flex-col
                items-center text-center
              ">

                <div className="
                  w-14 h-14 rounded-2xl bg-[#E8F4EE]
                  flex items-center justify-center
                ">

                  <ClipboardList
                    className="w-7 h-7 text-[#0F766E]"
                    strokeWidth={1.6}
                  />

                </div>

                <h3 className="mt-4 text-sm font-semibold text-[#12332C]">
                  Nenhum registro ainda
                </h3>

                <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#64748B]">
                  Seus registros de sinais de alerta
                  aparecerão aqui.
                </p>

              </CardContent>

            </Card>

          ) : (

            <div className="space-y-3">

              {visibleRecords.map((record) => {

                const semSinais =
                  record.sinais.length === 1 &&
                  record.sinais[0] === "Nenhum sinal apresentado";

                return (
                  <Card
                    key={record.id}
                    className="
                      rounded-2xl bg-white
                      border border-[#E2EBE6]
                      shadow-none
                    "
                  >

                    <CardContent className="p-4 space-y-3">

                      {/* Cabeçalho do registro */}
                      <div className="flex items-center gap-3">

                        <div className={`
                          w-11 h-11 shrink-0 rounded-xl
                          flex items-center justify-center
                          ${
                            semSinais
                              ? "bg-[#DDF2E9]"
                              : "bg-[#FDE7DF]"
                          }
                        `}>

                          {semSinais ? (

                            <CircleCheck
                              className="w-6 h-6 text-[#047857]"
                              strokeWidth={1.8}
                            />

                          ) : (

                            <TriangleAlert
                              className="w-6 h-6 text-[#B91C1C]"
                              strokeWidth={1.8}
                            />

                          )}

                        </div>

                        <div className="flex-1 min-w-0">

                          <h3 className={`
                            text-sm font-semibold
                            ${
                              semSinais
                                ? "text-[#065F46]"
                                : "text-[#991B1B]"
                            }
                          `}>

                            {semSinais
                              ? "Nenhum sinal apresentado"
                              : "Sinais relatados"}

                          </h3>

                          <div className="
                            mt-1 flex flex-wrap items-center
                            gap-x-3 gap-y-1
                            text-xs text-[#64748B]
                          ">

                            <span className="flex items-center gap-1">

                              <CalendarDays className="w-3 h-3" />

                              {record.data}

                            </span>

                            <span className="flex items-center gap-1">

                              <Clock className="w-3 h-3" />

                              {record.hora}

                            </span>

                          </div>

                        </div>

                      </div>

                      {/* Sintomas registrados */}
                      {!semSinais && (

                        <div className="flex flex-wrap gap-2">

                          {record.sinais.map((sinal) => (
                            <span
                              key={sinal}
                              className="
                                rounded-lg px-2.5 py-1.5
                                bg-[#FFF5F3]
                                border border-[#F3D7D2]
                                text-xs font-medium
                                text-[#991B1B]
                              "
                            >
                              {sinal}
                            </span>
                          ))}

                        </div>

                      )}

                      {/* Observação do paciente */}
                      {record.observacao && (

                        <div className="
                          rounded-xl bg-[#F5F8F6] p-3
                        ">

                          <p className="mb-1 text-xs font-semibold text-[#365C50]">
                            Observação
                          </p>

                          <p className="
                            text-sm leading-relaxed
                            text-[#64748B]
                            whitespace-pre-wrap break-words
                          ">
                            {record.observacao}
                          </p>

                        </div>

                      )}

                    </CardContent>

                  </Card>
                );
              })}

            </div>

          )}

          {/* Expandir histórico */}
          {records.length > 3 && (

            <Button
              type="button"
              variant="outline"
              aria-expanded={showAllRecords}
              onClick={() =>
                setShowAllRecords((previous) => !previous)
              }
              className="
                w-full h-12 rounded-xl
                bg-transparent border-[#B8DCCE]
                text-[#065F46]
                hover:bg-[#E8F4EE]
              "
            >

              {showAllRecords ? (
                <>
                  Mostrar menos
                  <ChevronUp className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  Ver histórico completo
                  <ChevronDown className="w-4 h-4 ml-2" />
                </>
              )}

            </Button>

          )}

        </section>

        {/* Rodapé institucional */}
        <footer className="flex items-center justify-center gap-2">

          <Heart
            className="w-4 h-4 text-[#0D9488]"
            strokeWidth={1.8}
          />

          <p className="text-xs text-[#64748B]">
            CuidaPós — Informação que cuida!
          </p>

        </footer>

      </main>

    </div>
  );
}
