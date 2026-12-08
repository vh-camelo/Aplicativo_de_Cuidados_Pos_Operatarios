import { useState, useEffect, useRef } from "react";
import { useBlocker, useBeforeUnload } from "react-router";

import {
  Check,
  Save,
  Pill,
  Activity,
  Footprints,
  Bandage,
  ClipboardList,
  Wind,
  Smile,
  Laugh,
  Meh,
  Frown,
  CalendarDays,
  HeartHandshake,
  Heart,
  ChevronDown,
  Clock,
} from "lucide-react";

import { Card, CardContent } from "../components/ui/card";
import { PageHeader } from "../components/ui/PageHeader";
import { SpeakButton } from "../components/ui/SpeakButton";

interface SubItem {
  id: string;
  label: string;
  selected: boolean;
}

interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
  subItems?: SubItem[];
  isExclusive?: boolean;
}

interface Medication {
  id: string;
  nome: string;
  dose: string;
  horarios: string[];
  horarioInicial?: string;
  frequenciaHoras?: number;
}

interface MedicationCheck {
  id: string;
  label: string;
  completed: boolean;
}

// Atividades padrão
const defaultItems: ChecklistItem[] = [
  {
    id: "1",
    label: "Tomei os medicamentos prescritos",
    completed: false,
  },
  {
    id: "2",
    label: "Registrei meu nível de dor",
    completed: false,
  },
  {
    id: "3",
    label: "Caminhei ou me movimentei conforme orientação",
    completed: false,
  },
  {
    id: "4",
    label: "Observações da minha ferida cirúrgica",
    completed: false,
    subItems: [
      { id: "4-1", label: "Tem vermelhidão", selected: false },
      { id: "4-2", label: "Tem secreção", selected: false },
      { id: "4-3", label: "Tem abertura dos pontos", selected: false },
      { id: "4-4", label: "Não tem alterações", selected: false },
    ],
  },
  {
    id: "5",
    label: "Fiz o curativo",
    completed: false,
  },
  {
    id: "6",
    label: "Evacuei hoje",
    completed: false,
  },
  {
    id: "7",
    label: "Estou eliminando gases normalmente",
    completed: false,
  },
  {
    id: "8",
    label: "Como você se sentiu hoje?",
    completed: false,
    isExclusive: true,
    subItems: [
      { id: "8-1", label: "Muito bem", selected: false },
      { id: "8-2", label: "Bem", selected: false },
      { id: "8-3", label: "Regular", selected: false },
      { id: "8-4", label: "Mal", selected: false },
    ],
  },
];

// Configurações visuais das atividades
const itemStyles = {
  "1": {
    icon: Pill,
    color: "text-[#065F46]",
    bg: "bg-[#DDF2E9]",
  },
  "2": {
    icon: Activity,
    color: "text-[#B54C38]",
    bg: "bg-[#FDE7DF]",
  },
  "3": {
    icon: Footprints,
    color: "text-[#0F766E]",
    bg: "bg-[#CCFBF1]",
  },
  "4": {
    icon: Bandage,
    color: "text-[#065F46]",
    bg: "bg-[#DDF2E9]",
  },
  "5": {
    icon: Bandage,
    color: "text-[#065F46]",
    bg: "bg-[#DDF2E9]",
  },
  "6": {
    icon: ClipboardList,
    color: "text-[#0F766E]",
    bg: "bg-[#CCFBF1]",
  },
  "7": {
    icon: Wind,
    color: "text-[#0F766E]",
    bg: "bg-[#CCFBF1]",
  },
  "8": {
    icon: Smile,
    color: "text-[#B54C38]",
    bg: "bg-[#FDE7DF]",
  },
};

// Configurações visuais do bem-estar
const moodStyles = {
  "8-1": {
    icon: Laugh,
    color: "text-[#047857]",
    bg: "bg-[#DDF2E9]",
  },
  "8-2": {
    icon: Smile,
    color: "text-[#0F766E]",
    bg: "bg-[#CCFBF1]",
  },
  "8-3": {
    icon: Meh,
    color: "text-[#A16207]",
    bg: "bg-[#FEF3C7]",
  },
  "8-4": {
    icon: Frown,
    color: "text-[#B54C38]",
    bg: "bg-[#FDE7DF]",
  },
};

// Dia de referência — reinicia às 02h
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

// Formatação da data
function formatDay(dayKey: string): string {
  const [year, month, day] = dayKey.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString(
    "pt-BR",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
    }
  );
}

// Geração das atividades de medicamentos
function generateMedItems(
  medications: Medication[]
): MedicationCheck[] {
  const items: MedicationCheck[] = [];

  medications.forEach((med) => {
    const horarios = med.horarios || [];

    horarios.forEach((horario) => {
      items.push({
        id: `med_${med.id}_${horario}`,
        label: `${med.nome}${med.dose ? ` — ${med.dose}` : ""} • ${horario}`,
        completed: false,
      });
    });
  });

  return items;
}

// Indicador circular reutilizável nesta página
function CircularProgress({ value }: { value: number }) {
  const radius = 39;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - value / 100);

  return (
    <div
      className="relative w-24 h-24 shrink-0"
      role="progressbar"
      aria-label="Progresso do checklist diário"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg
        viewBox="0 0 96 96"
        className="w-full h-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="#E8F4EE"
          strokeWidth="8"
        />

        <circle
          cx="48"
          cy="48"
          r={radius}
          fill="none"
          stroke="#0D9488"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-500 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold text-[#065F46]">
          {Math.round(value)}%
        </span>
      </div>
    </div>
  );
}

// Indicador de conclusão
function CheckIndicator({
  completed,
}: {
  completed: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`
        w-6 h-6 shrink-0 rounded-full
        border-2 flex items-center justify-center
        transition-all duration-200
        ${
          completed
            ? "bg-[#047857] border-[#047857]"
            : "bg-white border-[#CBD5D1]"
        }
      `}
    >
      {completed && (
        <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
      )}
    </div>
  );
}

export function Checklist() {
  const profileId = localStorage.getItem("active_profile") || "";

  const getMedications = (): Medication[] => {
    const saved = localStorage.getItem(`${profileId}_medications`);
    return saved ? JSON.parse(saved) : [];
  };

  const [todayKey, setTodayKey] = useState(getDayKey);

  const savedDay = localStorage.getItem(
    `${profileId}_checklist_day`
  );

  const isNewDay = savedDay !== todayKey;

  const [items, setItems] = useState<ChecklistItem[]>(() => {
    const savedItems = localStorage.getItem(
      `${profileId}_checklist_items`
    );

    if (!isNewDay && savedItems) {
      return JSON.parse(savedItems);
    }

    return defaultItems;
  });

  const [medItems, setMedItems] = useState<MedicationCheck[]>(() => {
    const savedMedItems = localStorage.getItem(
      `${profileId}_checklist_med_items`
    );

    if (!isNewDay && savedMedItems) {
      return JSON.parse(savedMedItems);
    }

    return generateMedItems(getMedications());
  });

  const snapshot = JSON.stringify({ items, medItems });
  const [savedSnapshot, setSavedSnapshot] = useState(snapshot);
  const [saveError, setSaveError] = useState("");
  const hasChanges = snapshot !== savedSnapshot;
  const blocker = useBlocker(hasChanges);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useBeforeUnload((event) => {
    if (hasChanges) {
      event.preventDefault();
      event.returnValue = "";
    }
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (blocker.state === "blocked" && dialog && !dialog.open) {
      dialog.showModal();
    } else if (blocker.state !== "blocked" && dialog?.open) {
      dialog.close();
    }
  }, [blocker.state]);

  // Renova o checklist às 02h, inclusive com a página aberta.
  const resetDay = (day: string) => {
    const nextItems = defaultItems;
    const nextMeds = generateMedItems(getMedications());
    setItems(nextItems);
    setMedItems(nextMeds);
    setTodayKey(day);
    setSavedSnapshot(JSON.stringify({ items: nextItems, medItems: nextMeds }));
    setSaveError("");
  };

  useEffect(() => {
    const checkDay = () => {
      const day = getDayKey();
      if (day !== todayKey) resetDay(day);
    };
    const interval = window.setInterval(checkDay, 1000);
    window.addEventListener("focus", checkDay);
    document.addEventListener("visibilitychange", checkDay);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", checkDay);
      document.removeEventListener("visibilitychange", checkDay);
    };
  }, [todayKey, profileId]);

  const saveChanges = (): boolean => {
    const day = getDayKey();
    if (day !== todayKey) {
      resetDay(day);
      setSaveError("Um novo dia começou. Registre as atividades de hoje.");
      return false;
    }
    try {
      if (!profileId) throw new Error("Perfil não encontrado");
      localStorage.setItem(`${profileId}_checklist_items`, JSON.stringify(items));
      localStorage.setItem(`${profileId}_checklist_med_items`, JSON.stringify(medItems));
      localStorage.setItem(`${profileId}_checklist_day`, todayKey);
      setSavedSnapshot(snapshot);
      setSaveError("");
      return true;
    } catch {
      setSaveError("Não foi possível salvar. Tente novamente.");
      return false;
    }
  };

  // Alterna atividade
  const toggleItem = (id: string) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  // Alterna as opções internas
  const toggleSubItem = (itemId: string, subId: string) => {
    setItems((previous) =>
      previous.map((item) => {
        if (item.id !== itemId || !item.subItems) {
          return item;
        }

        const target = item.subItems.find(
          (sub) => sub.id === subId
        );

        if (!target) return item;

        const nextSelected = !target.selected;

        const updatedSubs = item.subItems.map((sub) => {
          // Bem-estar: somente uma opção
          if (item.isExclusive) {
            return {
              ...sub,
              selected: sub.id === subId && nextSelected,
            };
          }

          // Ferida: "Não tem alterações" é incompatível
          // com as demais opções
          if (itemId === "4" && nextSelected) {
            if (subId === "4-4") {
              return {
                ...sub,
                selected: sub.id === "4-4",
              };
            }

            if (sub.id === "4-4") {
              return { ...sub, selected: false };
            }
          }

          return sub.id === subId
            ? { ...sub, selected: nextSelected }
            : sub;
        });

        return {
          ...item,
          subItems: updatedSubs,
        };
      })
    );
  };

  // Alterna medicamento
  const toggleMedItem = (id: string) => {
    setMedItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  // Atividades com perguntas precisam de uma resposta
  const isItemComplete = (item: ChecklistItem) => {
    if (!item.completed) return false;

    if (item.subItems?.length) {
      return item.subItems.some((sub) => sub.selected);
    }

    return true;
  };

  // Indicadores
  const completedTasks = items.filter(isItemComplete).length;

  const completedMeds = medItems.filter(
    (item) => item.completed
  ).length;

  const completedCount = completedTasks + completedMeds;
  const totalCount = items.length + medItems.length;

  const progress =
    totalCount > 0
      ? (completedCount / totalCount) * 100
      : 0;

  return (
    <div className="min-h-screen bg-[#F5F8F6]">

      {/* Cabeçalho */}
      <PageHeader
        title="Checklist diário"
        subtitle="Pequenos cuidados, todos os dias."
        backPath="/menu"
      />

      <main className="max-w-4xl mx-auto px-5 pt-5 pb-8">

        {/* Data atual */}
        <div className="mb-5 flex items-center justify-between gap-3">

          <div>
            <p className="text-xs font-medium tracking-wider text-[#64748B]">
              SEUS CUIDADOS DE HOJE
            </p>

            <h2 className="mt-1 text-lg font-bold capitalize text-[#12332C]">
              {formatDay(todayKey)}
            </h2>
          </div>

          <div className="w-11 h-11 shrink-0 rounded-xl bg-[#DDF2E9] flex items-center justify-center">
            <CalendarDays
              className="w-5 h-5 text-[#065F46]"
              strokeWidth={1.8}
            />
          </div>

        </div>

        {/* Salvamento manual */}
        <div className="mb-5">
          <button type="button" disabled={!hasChanges}
            onClick={saveChanges}
            className="flex w-full min-h-12 items-center justify-center gap-2 rounded-xl bg-[#065F46] px-4 py-3 font-semibold text-white disabled:bg-[#DDF2E9] disabled:text-[#065F46]">
            {hasChanges ? <Save className="h-5 w-5" /> : <Check className="h-5 w-5" />}
            {hasChanges ? "Salvar alterações" : "Nenhuma alteração pendente"}
          </button>
          <p role="status" className={`mt-2 text-center text-xs ${hasChanges ? "text-[#A16207]" : "text-[#047857]"}`}>
            {hasChanges ? "Você possui alterações não salvas." : "Seu checklist está atualizado."}
          </p>
          {saveError && <p role="alert" className="mt-2 text-center text-sm text-[#991B1B]">{saveError}</p>}
        </div>

        {/* Progresso diário */}
        <Card className="mb-6 rounded-[20px] border border-[#E2EBE6] bg-white shadow-[0_2px_8px_rgba(6,95,70,0.04)]">

          <CardContent className="p-4">

            <div className="flex items-center justify-between gap-3">

              <div className="flex-1 min-w-0">

                <h2 className="text-base font-semibold text-[#12332C]">
                  Seu progresso diário
                </h2>

                <p className="mt-1 text-sm text-[#64748B]">
                  {completedCount} de {totalCount} atividades concluídas
                </p>

              </div>

              <CircularProgress value={progress} />
              <SpeakButton text={`seu progesso hoje é de ${progress} porcento`} />

            </div>

            <div className="mt-4 border-t border-[#E2EBE6] pt-3 flex items-center gap-2">

              <Clock className="w-4 h-4 shrink-0 text-[#64748B]" />

              <p className="text-xs text-[#64748B]">
                O checklist é renovado diariamente às 02h.
              </p>

            </div>

          </CardContent>

        </Card>

        {/* Medicamentos */}
        {medItems.length > 0 && (
          <section className="mb-6">

            <div className="mb-3 flex items-center justify-between">

              <h2 className="text-xl font-bold tracking-tight text-[#12332C]">
                Medicamentos
              </h2>

              <span className="text-xs text-[#64748B]">
                {completedMeds}/{medItems.length} concluídos
              </span>
              

            </div>

            <div className="space-y-3">
            
              {medItems.map((item) => (
                <Card
                  key={item.id}
                  className={`
                    overflow-hidden rounded-2xl border
                    shadow-none transition-colors
                    ${
                      item.completed
                        ? "bg-[#EDF7F1] border-[#B8DCCE]"
                        : "bg-white border-[#E2EBE6]"
                    }
                  `}
                >
                  

                  <button
                    type="button"
                    aria-pressed={item.completed}
                    onClick={() => toggleMedItem(item.id)}
                    className="w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#065F46]"
                  >

                    <CardContent className="p-3 flex items-center gap-3">

                      <div className="w-11 h-11 shrink-0 rounded-xl bg-[#DDF2E9] flex items-center justify-center">
                        <Pill
                          className="w-5 h-5 text-[#065F46]"
                          strokeWidth={1.8}
                        />
                      </div>

                      <div className="flex-1 min-w-0">

                        <p className="text-sm font-semibold leading-snug text-[#12332C]">
                          {item.label}
                        </p>

                        <p className={`mt-1 text-xs ${
                          item.completed
                            ? "text-[#047857]"
                            : "text-[#64748B]"
                        }`}>
                          {item.completed
                            ? "Medicamento registrado"
                            : "Aguardando registro"}
                        </p>

                      </div>
                      

                      <CheckIndicator completed={item.completed} />

                    </CardContent>

                  </button>
                  

                </Card>
              ))}

            </div>

          </section>
        )}

        {/* Atividades diárias */}
        <section>

          <div className="mb-3 flex items-center justify-between gap-2">

            <h2 className="text-xl font-bold tracking-tight text-[#12332C]">
              Minhas atividades
            </h2>

            <span className="text-xs text-[#64748B]">
              {items.length - completedTasks} pendentes
            </span>
            <SpeakButton text={`marque aqui suas atividades, você tem ${items.length - completedTasks} pendentes`} />

          </div>

          <div className="space-y-3">

            {items.map((item) => {
              const style =
                itemStyles[item.id as keyof typeof itemStyles] ||
                itemStyles["1"];

              const Icon = style.icon;
              const completed = isItemComplete(item);

              return (
                <Card
                  key={item.id}
                  className={`
                    overflow-hidden rounded-2xl border
                    shadow-none transition-colors duration-200
                    ${completed
                      ? "bg-[#EDF7F1] border-[#B8DCCE]"
                      : "bg-white border-[#E2EBE6]"
                    }
                  `}
                >


                  {/* Área principal da atividade */}
                  <div className="relative">

                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={
                        item.subItems ? item.completed : undefined
                      }
                      aria-pressed={
                        !item.subItems ? item.completed : undefined
                      }
                      className="
      w-full text-left rounded-2xl
      focus-visible:outline-none
      focus-visible:ring-2
      focus-visible:ring-inset
      focus-visible:ring-[#065F46]
    "
                    >

                      <CardContent className="p-3 pr-24 flex items-center gap-3">

                        {/* Ícone */}
                        <div className={`
        ${style.bg}
        w-11 h-11 shrink-0 rounded-[13px]
        flex items-center justify-center
      `}>
                          <Icon
                            className={`w-6 h-6 ${style.color}`}
                            strokeWidth={1.8}
                          />
                        </div>

                        {/* Informações */}
                        <div className="flex-1 min-w-0">

                          <h3 className="text-sm font-semibold leading-snug text-[#12332C]">
                            {item.label}
                          </h3>

                          <p className={`mt-1 text-xs ${completed
                              ? "text-[#047857]"
                              : "text-[#64748B]"
                            }`}>
                            {completed
                              ? "Registrado"
                              : item.subItems
                                ? "Toque para responder"
                                : "Pendente"}
                          </p>

                        </div>

                        {/* Indicador */}
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">

                          {item.subItems && !completed ? (
                            <ChevronDown
                              className={`
              w-5 h-5 shrink-0 text-[#64748B]
              transition-transform duration-200
              ${item.completed ? "rotate-180" : ""}
            `}
                            />
                          ) : (
                            <CheckIndicator completed={completed} />
                          )}

                        </div>

                      </CardContent>

                    </button>

                    {/* Leitura em voz alta */}
                    <div className="absolute right-11 top-1/2 -translate-y-1/2">

                      <SpeakButton
                        text={item.label}
                        className="!w-10 !h-10"
                      />

                    </div>

                  </div>


                  {/* Opções internas */}
                  {item.subItems && item.completed && (

                    <div className="px-3 pb-3">

                      <div className="mb-3 border-t border-[#D5E9DF]" />

                      {/* Avaliação do bem-estar */}
                      {item.id === "8" ? (

                        <div className="grid grid-cols-2 gap-2">

                          {item.subItems.map((sub) => {
                            const mood =
                              moodStyles[sub.id as keyof typeof moodStyles] ||
                              moodStyles["8-2"];

                            const MoodIcon = mood.icon;

                            return (
                              <button
                                key={sub.id}
                                type="button"
                                aria-pressed={sub.selected}
                                onClick={() =>
                                  toggleSubItem(item.id, sub.id)
                                }
                                className={`
                                  flex flex-col items-center
                                  justify-center gap-2 p-3
                                  rounded-xl border
                                  transition-all duration-200
                                  focus-visible:outline-none
                                  focus-visible:ring-2
                                  focus-visible:ring-[#065F46]
                                  ${
                                    sub.selected
                                      ? `${mood.bg} border-[#0D9488]`
                                      : "bg-white border-[#E2EBE6]"
                                  }
                                `}
                              >

                                <MoodIcon
                                  className={`w-8 h-8 ${mood.color}`}
                                  strokeWidth={1.6}
                                />

                                <span className="text-sm font-medium text-[#12332C]">
                                  {sub.label}
                                </span>

                                {sub.selected && (
                                  <span className="flex items-center gap-1 text-xs text-[#047857]">
                                    <Check className="w-3 h-3" />
                                    Selecionado
                                  </span>
                                )}

                              </button>
                            );
                          })}

                        </div>

                      ) : (

                        /* Observação da ferida */
                        <div className="space-y-2">

                          <p className="mb-2 text-xs font-medium text-[#365C50]">
                            O que você observou?
                          </p>

                          {item.subItems.map((sub) => {
                            const isAlert =
                              item.id === "4" && sub.id !== "4-4";

                            return (
                              <button
                                key={sub.id}
                                type="button"
                                aria-pressed={sub.selected}
                                onClick={() =>
                                  toggleSubItem(item.id, sub.id)
                                }
                                className={`
                                  w-full flex items-center gap-3
                                  rounded-xl border p-3 text-left
                                  transition-all duration-200
                                  focus-visible:outline-none
                                  focus-visible:ring-2
                                  focus-visible:ring-[#065F46]
                                  ${
                                    sub.selected
                                      ? isAlert
                                        ? "bg-[#FFF5F3] border-[#F3D7D2]"
                                        : "bg-[#DDF2E9] border-[#B8DCCE]"
                                      : "bg-white border-[#E2EBE6]"
                                  }
                                `}
                              >

                                <div className={`
                                  w-5 h-5 shrink-0 rounded-md
                                  border-2 flex items-center justify-center
                                  ${
                                    sub.selected
                                      ? isAlert
                                        ? "bg-[#B54C38] border-[#B54C38]"
                                        : "bg-[#047857] border-[#047857]"
                                      : "border-[#CBD5D1]"
                                  }
                                `}>

                                  {sub.selected && (
                                    <Check className="w-3 h-3 text-white" />
                                  )}

                                </div>

                                <span className={`text-sm ${
                                  sub.selected && isAlert
                                    ? "text-[#B54C38] font-medium"
                                    : "text-[#365C50]"
                                }`}>
                                  {sub.label}
                                </span>

                              </button>
                            );
                          })}

                          {item.id === "4" &&
                            item.subItems.some(
                              (sub) =>
                                sub.id !== "4-4" && sub.selected
                            ) && (

                              <div
                                role="status"
                                className="rounded-xl bg-[#FFF5F3] border border-[#F3D7D2] p-3"
                              >
                                <p className="text-xs leading-relaxed text-[#991B1B]">
                                  Você registrou uma alteração na ferida.
                                  Entre em contato com sua equipe de saúde
                                  para receber orientações.
                                </p>
                              </div>

                            )}

                        </div>

                      )}

                    </div>

                  )}

                </Card>
              );
            })}

          </div>

        </section>


        {/* Rodapé institucional */}
        <footer className="mt-6 flex items-center justify-center gap-2">

          <Heart
            className="w-4 h-4 text-[#0D9488]"
            strokeWidth={1.8}
          />

          <p className="text-xs text-[#64748B]">
            CuidaPós — Informação que cuida!
          </p>

        </footer>

      </main>

      <dialog ref={dialogRef} aria-labelledby="checklist-save-title"
        onCancel={(event) => { event.preventDefault(); if (blocker.state === "blocked") blocker.reset(); }}
        className="fixed inset-0 m-auto w-[calc(100%-32px)] max-w-sm rounded-2xl border-0 bg-white p-5 shadow-xl backdrop:bg-black/50">
        <div className="flex flex-col gap-3 text-center">
          <Save aria-hidden="true" className="mx-auto h-8 w-8 text-[#065F46]" />
          <h2 id="checklist-save-title" className="text-lg font-bold text-[#12332C]">Deseja salvar as alterações?</h2>
          <p className="text-sm text-[#64748B]">Você realizou alterações no seu checklist que ainda não foram salvas.</p>
          {saveError && <p role="alert" className="text-sm text-[#991B1B]">{saveError}</p>}
          <button type="button" className="rounded-xl bg-[#065F46] p-3 font-semibold text-white"
            onClick={() => { if (blocker.state === "blocked" && saveChanges()) blocker.proceed(); }}>Salvar e sair</button>
          <button type="button" className="rounded-xl bg-[#FDE7DF] p-3 font-semibold text-[#B54C38]"
            onClick={() => { if (blocker.state === "blocked") blocker.proceed(); }}>Sair sem salvar</button>
          <button type="button" autoFocus className="rounded-xl p-3 font-medium text-[#64748B]"
            onClick={() => { if (blocker.state === "blocked") blocker.reset(); }}>Continuar no checklist</button>
        </div>
      </dialog>
    </div>
  );
}
