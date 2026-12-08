
import { useState, useEffect } from "react";

import {
  Activity,
  TrendingDown,
  TrendingUp,
  Check,
  CheckCircle2,
  Clock,
  CalendarDays,
  ClipboardList,
  HeartHandshake,
  TriangleAlert,
  Heart,
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Slider } from "../components/ui/slider";
import { PageHeader } from "../components/ui/PageHeader";

import semDor from "../components/assets/sem_dor.svg";
import dorLeve from "../components/assets/dor_leve.svg";
import dorModerada from "../components/assets/dor_moderada.svg";
import dorForte from "../components/assets/dor_forte.svg";
import dorMuitoForte from "../components/assets/dor_muito_forte.svg";
import { SpeakButton } from "../components/ui/SpeakButton";

interface PainRecord {
  id: number;
  level: number;
  time: string;
  date: string;
}

// Configurações visuais da intensidade da dor
function getPainStyle(level: number) {
  if (level === 0) {
    return {
      image: semDor,
      description: "Sem dor",
      color: "text-[#047857]",
      bg: "bg-[#DDF2E9]",
      border: "border-[#B8DCCE]",
      hex: "#047857",
    };
  }

  if (level <= 3) {
    return {
      image: dorLeve,
      description: "Dor leve",
      color: "text-[#0F766E]",
      bg: "bg-[#CCFBF1]",
      border: "border-[#99E8D5]",
      hex: "#0F766E",
    };
  }

  if (level <= 6) {
    return {
      image: dorModerada,
      description: "Dor moderada",
      color: "text-[#A16207]",
      bg: "bg-[#FEF3C7]",
      border: "border-[#FDE68A]",
      hex: "#A16207",
    };
  }

  if (level <= 8) {
    return {
      image: dorForte,
      description: "Dor forte",
      color: "text-[#C2410C]",
      bg: "bg-[#FFEDD5]",
      border: "border-[#FED7AA]",
      hex: "#C2410C",
    };
  }

  return {
    image: dorMuitoForte,
    description: "Dor muito forte",
    color: "text-[#B91C1C]",
    bg: "bg-[#FEE2E2]",
    border: "border-[#FECACA]",
    hex: "#B91C1C",
  };
}

// Gráfico de evolução da dor
function PainChart({ records }: { records: PainRecord[] }) {
  const orderedRecords = [...records].reverse();

  const width = 340;
  const height = 160;

  const paddingLeft = 28;
  const paddingRight = 16;
  const paddingTop = 16;
  const paddingBottom = 28;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const points = orderedRecords.map((record, index) => {
    const x =
      paddingLeft +
      (index / Math.max(orderedRecords.length - 1, 1)) *
        chartWidth;

    const y =
      paddingTop + chartHeight -
      (record.level / 10) * chartHeight;

    return { x, y, record };
  });

  const linePoints = points
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const areaPoints = points.length
    ? `
      ${points[0].x},${height - paddingBottom}
      ${linePoints}
      ${points[points.length - 1].x},${height - paddingBottom}
    `
    : "";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto overflow-visible"
      role="img"
      aria-label={`Evolução dos níveis de dor, do registro mais antigo ao mais recente: ${orderedRecords.map(r => r.level).join(", ")}`}
    >

      <defs>
        <linearGradient
          id="painChartGradient"
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <stop
            offset="0%"
            stopColor="#0D9488"
            stopOpacity="0.18"
          />

          <stop
            offset="100%"
            stopColor="#0D9488"
            stopOpacity="0.01"
          />
        </linearGradient>
      </defs>

      {/* Linhas horizontais */}
      {[0, 2, 4, 6, 8, 10].map((value) => {
        const y =
          paddingTop + chartHeight -
          (value / 10) * chartHeight;

        return (
          <g key={value}>
            <line
              x1={paddingLeft}
              y1={y}
              x2={width - paddingRight}
              y2={y}
              stroke="#E2EBE6"
              strokeDasharray="4 4"
            />

            <text
              x={paddingLeft - 10}
              y={y + 4}
              fontSize="10"
              textAnchor="end"
              fill="#64748B"
            >
              {value}
            </text>
          </g>
        );
      })}

      {/* Área abaixo da linha */}
      <polygon
        points={areaPoints}
        fill="url(#painChartGradient)"
      />

      {/* Linha de evolução */}
      <polyline
        points={linePoints}
        fill="none"
        stroke="#0D9488"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Pontos dos registros */}
      {points.map((point) => (
        <circle
          key={point.record.id}
          cx={point.x}
          cy={point.y}
          r="4.5"
          fill="white"
          stroke={getPainStyle(point.record.level).hex}
          strokeWidth="2"
        >
          <title>
            {point.record.date} às {point.record.time}
            {" — "}
            Dor: {point.record.level}/10
          </title>
        </circle>
      ))}

      {/* Legendas */}
      <text
        x={paddingLeft}
        y={height - 5}
        fontSize="10"
        fill="#64748B"
      >
        Mais antigo
      </text>

      <text
        x={width - paddingRight}
        y={height - 5}
        fontSize="10"
        textAnchor="end"
        fill="#64748B"
      >
        Mais recente
      </text>

    </svg>
  );
}

export function PainControl() {
  const profileId =
    localStorage.getItem("active_profile") || "";

  const [painLevel, setPainLevel] = useState([3]);

  const [savedFeedback, setSavedFeedback] = useState(false);

  const [records, setRecords] = useState<PainRecord[]>(() => {
    const saved = localStorage.getItem(
      `${profileId}_pain_records`
    );

    return saved ? JSON.parse(saved) : [];
  });

  // Salvamento automático
  useEffect(() => {
    localStorage.setItem(
      `${profileId}_pain_records`,
      JSON.stringify(records)
    );
  }, [records, profileId]);

  // Remove o feedback após alguns segundos
  useEffect(() => {
    if (!savedFeedback) return;

    const timeout = window.setTimeout(() => {
      setSavedFeedback(false);
    }, 2500);

    return () => window.clearTimeout(timeout);
  }, [savedFeedback]);

  // Salvar registro de dor
  const handleSavePainLevel = () => {
    const now = new Date();

    const newRecord: PainRecord = {
      id: Date.now(),
      level: painLevel[0],

      time: now.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),

      date: now.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      }),
    };

    setRecords((previous) =>
      [newRecord, ...previous].slice(0, 10)
    );

    setSavedFeedback(true);
  };

  const currentLevel = painLevel[0];
  const currentStyle = getPainStyle(currentLevel);

  // Estatísticas
  const averagePain =
    records.length > 0
      ? Math.round(
          records.reduce((sum, record) => sum + record.level, 0) /
          records.length
        )
      : 0;

  const minPain =
    records.length > 0
      ? Math.min(...records.map((record) => record.level))
      : 0;

  const maxPain =
    records.length > 0
      ? Math.max(...records.map((record) => record.level))
      : 0;

  const statistics = [
    {
      label: "Média",
      value: averagePain,
      icon: Activity,
      color: "text-[#0F766E]",
      bg: "bg-[#CCFBF1]",
    },
    {
      label: "Menor",
      value: minPain,
      icon: TrendingDown,
      color: "text-[#065F46]",
      bg: "bg-[#DDF2E9]",
    },
    {
      label: "Maior",
      value: maxPain,
      icon: TrendingUp,
      color: "text-[#B54C38]",
      bg: "bg-[#FDE7DF]",
    },
  ];

  const tips = [
    "Tome os analgésicos conforme prescrição médica.",
    "Mantenha-se em repouso adequado.",
    "Aplique gelo ou calor conforme orientação.",
    "Se a dor for superior a 7, entre em contato com seu médico.",
  ];

  return (
    <div className="min-h-screen bg-[#F5F8F6]">

      {/* Cabeçalho reutilizável */}
      <PageHeader
        title="Controle da dor"
        subtitle="Acompanhe como você está se sentindo."
        backPath="/menu"
      />

      <main className="max-w-4xl mx-auto px-5 pt-5 pb-8 space-y-6">

        {/* Registrar intensidade da dor */}
        <Card className="
          rounded-[20px] bg-white
          border border-[#E2EBE6]
          shadow-[0_2px_8px_rgba(6,95,70,0.04)]
        ">

          <CardContent className="p-4 space-y-5">

            {/* Título */}
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#12332C]">
                Como esta sua dor agora?
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-[#64748B]">
                Selecione a intensidade que melhor representa
                o que você está sentindo.
              </p>
              <SpeakButton text="como esta sua dor agora?" />
            </div>

            {/* Indicador visual da dor */}
            <div
              aria-live="polite"
              className={`
                ${currentStyle.bg}
                ${currentStyle.border}
                border rounded-2xl
                flex flex-col items-center justify-center
                py-6 px-4
                transition-colors duration-300
              `}
            >

              {/* Ilustração SVG */}
              <img
                src={currentStyle.image}
                alt={currentStyle.description}
                className="w-24 h-24 object-contain"
              />

              {/* Valor numérico */}
              <div className="mt-3 flex items-baseline gap-1">

                <span className={`
                  text-5xl font-bold tabular-nums
                  tracking-tight ${currentStyle.color}
                `}>
                  {currentLevel}
                </span>

                <span className={`
                  text-lg font-medium ${currentStyle.color}
                `}>
                  /10
                </span>

              </div>

              {/* Descrição da intensidade */}
              <p className={`
                mt-2 text-base font-semibold
                ${currentStyle.color}
              `}>
                {currentStyle.description}
              </p>

            </div>

            {/* Escala de intensidade */}
            <div className="space-y-3">

              <p className="text-sm font-medium text-[#12332C]">
                Intensidade da dor
              </p>

              {/* Slider */}
              <div className="relative py-3">

                <Slider
                  value={painLevel}
                  onValueChange={(value) => {
                    setPainLevel(value);
                    setSavedFeedback(false);
                  }}
                  min={0}
                  max={10}
                  step={1}
                  aria-label="Intensidade da dor de zero a dez"
                  className="
                    w-full
                    [&_[data-slot=slider-track]]:h-3
                    [&_[data-slot=slider-track]]:bg-gradient-to-r
                    [&_[data-slot=slider-track]]:from-[#22A879]
                    [&_[data-slot=slider-track]]:via-[#EAB308]
                    [&_[data-slot=slider-track]]:to-[#DC2626]
                    [&_[data-slot=slider-range]]:bg-transparent
                    [&_[data-slot=slider-thumb]]:size-6
                    [&_[data-slot=slider-thumb]]:bg-white
                    [&_[data-slot=slider-thumb]]:border-2
                    [&_[data-slot=slider-thumb]]:border-[#065F46]
                    [&_[data-slot=slider-thumb]]:shadow-md
                  "
                />

              </div>

              {/* Numeração da escala */}
              <div className="flex items-center justify-between px-1">

                {Array.from({ length: 11 }, (_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Nível de dor ${index}`}
                    aria-pressed={currentLevel === index}
                    onClick={() => {
                      setPainLevel([index]);
                      setSavedFeedback(false);
                    }}
                    className={`
                      min-w-0 flex-1 h-10
                      rounded-md text-xs
                      transition-colors duration-200
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#065F46]
                      ${
                        currentLevel === index
                          ? `${currentStyle.bg} ${currentStyle.color} font-bold`
                          : "text-[#64748B] hover:bg-[#F5F8F6]"
                      }
                    `}
                  >
                    {index}
                  </button>
                ))}

              </div>

              {/* Extremos da escala */}
              <div className="flex items-center justify-between gap-3">

                <span className="text-xs font-medium text-[#047857]">
                  Sem dor
                </span>

                <span className="text-xs font-medium text-[#B91C1C] text-right">
                  Pior dor possível
                </span>

              </div>

            </div>

            {/* Alerta para intensidade elevada */}
            {currentLevel > 7 && (
              <div
                role="status"
                className="
                  flex items-start gap-3
                  rounded-xl p-3
                  bg-[#FFF5F3]
                  border border-[#F3D7D2]
                "
              >

                <TriangleAlert
                  className="w-5 h-5 shrink-0 text-[#B91C1C]"
                  strokeWidth={1.8}
                />

                <div>

                  <h3 className="text-sm font-semibold text-[#991B1B]">
                    Atenção ao nível de dor
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-[#991B1B]">
                    Você indicou uma intensidade elevada de dor.
                    Entre em contato com sua equipe médica
                    para receber orientações.
                  </p>

                </div>

              </div>
            )}

            {/* Botão de registro */}
            <Button
              type="button"
              onClick={handleSavePainLevel}
              disabled={savedFeedback}
              className="
                w-full h-12 rounded-xl
                bg-[#065F46] hover:bg-[#043D30]
                text-white text-sm font-semibold
                shadow-none transition-all duration-200
                active:scale-[0.98]
                disabled:opacity-80
              "
            >

              {savedFeedback ? (
                <>
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Registro salvo!
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 mr-2" />
                  Salvar registro
                </>
              )}

            </Button>

            <span
              role="status"
              className="sr-only"
            >
              {savedFeedback ? "Registro de dor salvo." : ""}
            </span>

          </CardContent>

        </Card>

        {/* Estatísticas */}
        {records.length > 0 && (
          <section className="space-y-3">

            <div>

              <h2 className="text-xl font-bold tracking-tight text-[#12332C]">
                Resumo dos registros
              </h2>

              <p className="mt-1 text-xs text-[#64748B]">
                Com base nos últimos {records.length} registros
              </p>

            </div>

            {/* Cards de estatísticas */}
            <div className="grid grid-cols-3 gap-3">

              {statistics.map((statistic) => {
                const Icon = statistic.icon;

                return (
                  <Card
                    key={statistic.label}
                    className="
                      rounded-2xl bg-white
                      border border-[#E2EBE6]
                      shadow-none
                    "
                  >

                    <CardContent className="p-3 space-y-2">

                      <div className={`
                        ${statistic.bg}
                        w-9 h-9 rounded-xl
                        flex items-center justify-center
                      `}>

                        <Icon
                          className={`w-5 h-5 ${statistic.color}`}
                          strokeWidth={1.8}
                        />

                      </div>

                      <p className="text-xs text-[#64748B]">
                        {statistic.label}
                      </p>

                      <div className="flex items-baseline gap-1">

                        <span className="text-2xl font-bold text-[#12332C]">
                          {statistic.value}
                        </span>

                        <span className="text-xs text-[#64748B]">
                          /10
                        </span>

                      </div>

                    </CardContent>

                  </Card>
                );
              })}

            </div>

            {/* Gráfico de evolução */}
            {records.length >= 2 && (
              <Card className="
                rounded-2xl bg-white
                border border-[#E2EBE6]
                shadow-none
              ">

                <CardContent className="p-4">

                  <div className="flex items-center gap-2 mb-1">

                    <Activity
                      className="w-5 h-5 text-[#0D9488]"
                      strokeWidth={1.8}
                    />

                    <h3 className="text-sm font-semibold text-[#12332C]">
                      Evolução da dor
                    </h3>

                  </div>

                  <p className="mb-4 text-xs text-[#64748B]">
                    Acompanhe a variação entre seus registros.
                  </p>

                  <PainChart records={records} />

                </CardContent>

              </Card>
            )}

          </section>
        )}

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
                  w-14 h-14 rounded-2xl
                  bg-[#E8F4EE]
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
                  Registre seu nível de dor para acompanhar
                  como você está se sentindo durante a recuperação.
                </p>

              </CardContent>

            </Card>

          ) : (

            <div className="space-y-3">

              {records.map((record) => {
                const style = getPainStyle(record.level);

                return (
                  <Card
                    key={record.id}
                    className="
                      rounded-2xl bg-white
                      border border-[#E2EBE6]
                      shadow-none
                    "
                  >

                    <CardContent className="p-3">

                      <div className="flex items-center gap-3">

                        {/* Intensidade */}
                        <div className={`
                          ${style.bg}
                          w-12 h-12 rounded-xl shrink-0
                          flex items-center justify-center
                        `}>

                          <span className={`
                            text-2xl font-bold
                            tabular-nums ${style.color}
                          `}>
                            {record.level}
                          </span>

                        </div>

                        {/* Informações */}
                        <div className="flex-1 min-w-0">

                          <h3 className="text-sm font-semibold text-[#12332C]">
                            {style.description}
                          </h3>

                          <div className="
                            mt-1 flex flex-wrap items-center
                            gap-x-3 gap-y-1
                            text-xs text-[#64748B]
                          ">

                            <span className="flex items-center gap-1">

                              <CalendarDays className="w-3 h-3" />

                              {record.date}

                            </span>

                            <span className="flex items-center gap-1">

                              <Clock className="w-3 h-3" />

                              {record.time}

                            </span>

                          </div>

                        </div>

                        {/* Ilustração correspondente */}
                        <img
                          src={style.image}
                          alt=""
                          className="w-10 h-10 object-contain shrink-0"
                        />

                      </div>

                    </CardContent>

                  </Card>
                );
              })}

            </div>

          )}

        </section>

        {/* Orientações para controle da dor */}
        <Card className="
          rounded-2xl bg-[#E8F4EE]
          border border-[#D5E9DF]
          shadow-none
        ">


        </Card>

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
