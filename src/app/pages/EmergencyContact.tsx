import { useState } from "react";

import {
  Phone,
  PhoneCall,
  Hospital,
  Stethoscope,
  HeartPulse,
  Clock,
  MapPin,
  Ambulance,
  Flame,
  CalendarDays,
  CalendarCheck,
  ClipboardList,
  HeartHandshake,
  CircleCheck,
  ExternalLink,
  Heart,
} from "lucide-react";

import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { PageHeader } from "../components/ui/PageHeader";
import { SpeakButton } from "../components/ui/SpeakButton";

interface Contact {
  name: string;
  role: string;
  phone: string;
  hours: string;
  address?: string;
  icon: "user" | "hospital" | "phone";
  color: string;
}

interface PatientInfo {
  dataCirurgia: string;
  tipoCirurgia: string;
  proximaConsulta: string;
}

// Contatos iniciais
const defaultContacts: Contact[] = [
  {
    name: "SAMU EMERGÊNCIA",
    role: "Emergência Médica",
    phone: "192",
    hours: "24 horas",
    icon: "phone",
    color: "bg-red-500",
  },
  {
    name: "BOMBEIROS",
    role: "BOMBEIROS",
    phone: "193",
    hours: "24 horas",
    icon: "phone",
    color: "bg-red-500",
  },
];

const defaultPatientInfo: PatientInfo = {
  dataCirurgia: "Não informada",
  tipoCirurgia: "Não informado",
  proximaConsulta: "Não informada",
};

// Serviços públicos de emergência
const emergencyServices = [
  {
    name: "SAMU",
    role: "Emergência médica",
    phone: "192",
    hours: "24 horas",
    icon: Ambulance,
    primary: true,
  },
  {
    name: "Bombeiros",
    role: "Resgate e salvamento",
    phone: "193",
    hours: "24 horas",
    icon: Flame,
    primary: false,
  },
];

// Orientações gerais
const tips = [
  "Mantenha estes contatos salvos no seu celular.",
  "Em emergências médicas graves, ligue 192 (SAMU) imediatamente.",
  "Tenha seu número de prontuário e suas informações médicas em mãos.",
  "Não hesite em buscar ajuda se tiver dúvidas.",
];

// Recuperação segura dos dados locais
function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);

    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

// Retorna somente os números do telefone
function getPhoneDigits(phone: string) {
  return (phone || "").replace(/\D/g, "");
}

// Verifica se o telefone está preenchido
function isValidPhone(phone: string) {
  const digits = getPhoneDigits(phone);

  if (digits === "192" || digits === "193") {
    return true;
  }

  return (
    digits.length >= 10 &&
    digits.length <= 13 &&
    !/^0+$/.test(digits) &&
    !digits.startsWith("00")
  );
}

// Verifica se uma informação foi preenchida
function isInformed(value?: string) {
  const normalized = value?.trim().toLowerCase();

  if (!normalized) return false;

  return ![
    "não informado",
    "não informada",
    "endereço não informado",
    "horário não informado",
    "telefone não informado",
  ].includes(normalized);
}

// Ícones da equipe de cuidado
function getIcon(type: Contact["icon"]) {
  if (type === "user") return Stethoscope;
  if (type === "hospital") return Hospital;

  return HeartPulse;
}

// Identifica os serviços públicos já armazenados
function isPublicEmergencyContact(contact: Contact) {
  const phone = getPhoneDigits(contact.phone);
  const name = contact.name.trim().toLowerCase();

  return (
    phone === "192" ||
    phone === "193" ||
    name === "samu" ||
    name.includes("bombeiros")
  );
}

// Formatação de datas no padrão brasileiro
function formatDate(value?: string) {
  if (!isInformed(value)) {
    return "Não informada";
  }

  const date = value!.trim();

  // Evita alterações de data por fuso horário
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split("-");

    return `${day}/${month}/${year}`;
  }

  return date;
}

export function EmergencyContact() {
  const profileId =
    localStorage.getItem("active_profile") || "";

  // Recupera os contatos do perfil ativo
  const [contacts] = useState<Contact[]>(() => {
    const saved = readStorage<Contact[]>(
      `${profileId}_emergency_contacts`,
      defaultContacts
    );

    return Array.isArray(saved)
      ? saved
      : defaultContacts;
  });

  // Recupera as informações do paciente
  const [patientInfo] = useState<PatientInfo>(() => {
    const saved = readStorage<PatientInfo>(
      `${profileId}_patient_info`,
      defaultPatientInfo
    );

    return {
      ...defaultPatientInfo,
      ...saved,
    };
  });

  // Separa os contatos da equipe dos serviços públicos
  const careContacts = contacts.filter(
    (contact) => !isPublicEmergencyContact(contact)
  );

  // Localiza o hospital sem depender da posição no array
  const hospitalContact = careContacts.find(
    (contact) => contact.icon === "hospital"
  );

  const hospitalAddress = hospitalContact?.address;

  const hasHospitalAddress =
    isInformed(hospitalAddress);

  // Abre o discador do dispositivo
  const handleCall = (phone: string) => {
    if (!isValidPhone(phone)) return;

    window.location.href =
      `tel:${getPhoneDigits(phone)}`;
  };

  // Abre a localização do hospital no Google Maps
  const handleOpenMap = () => {
    if (!hospitalContact || !hasHospitalAddress) {
      return;
    }

    const query = [
      hospitalContact.name,
      hospitalContact.address,
    ]
      .filter(Boolean)
      .join(", ");

    const url =
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

    window.open(
      url,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // Informações exibidas no resumo do paciente
  const patientDetails = [
    {
      label: "Data da cirurgia",
      value: formatDate(patientInfo.dataCirurgia),
      icon: CalendarDays,
    },
    {
      label: "Tipo de cirurgia",
      value: isInformed(patientInfo.tipoCirurgia)
        ? patientInfo.tipoCirurgia
        : "Não informado",
      icon: ClipboardList,
    },
    {
      label: "Próxima consulta",
      value: formatDate(patientInfo.proximaConsulta),
      icon: CalendarCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F8F6]">

      {/* Cabeçalho reutilizável */}
      <PageHeader
        title="Contatos de emergência"
        subtitle="Encontre ajuda quando precisar."
        backPath="/menu"
      />

      <main className="max-w-4xl mx-auto px-5 pt-5 pb-8 space-y-6">


        {/* Serviços públicos de emergência */}
        <section className="space-y-3">

          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold tracking-tight text-[#12332C]">Serviços de emergência</h2>
              <p className="mt-1 text-sm text-[#64748B]">Atendimento disponível 24 horas.</p>
            </div>
            <SpeakButton text="Serviços de emergência." />
          </div>

          <div className="grid grid-cols-2 gap-3">

            {emergencyServices.map((service) => {
              const Icon = service.icon;

              return (
                <Card
                  key={service.phone}
                  className={`
                    overflow-hidden rounded-[20px]
                    ${
                      service.primary
                        ? "bg-gradient-to-br from-[#B91C1C] to-[#991B1B] border-0 shadow-[0_4px_12px_rgba(185,28,28,0.12)]"
                        : "bg-white border border-[#F3D7D2] shadow-none"
                    }
                  `}
                >

                  <CardContent className="p-3 sm:p-4 h-full flex flex-col gap-3">

                    {/* Ícone */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className={`
                      w-12 h-12 rounded-[14px]
                      flex items-center justify-center
                      ${
                        service.primary
                          ? "bg-white/15 border border-white/10"
                          : "bg-[#FDE7DF]"
                      }
                    `}>

                      <Icon
                        className={`
                          w-7 h-7
                          ${
                            service.primary
                              ? "text-white"
                              : "text-[#B91C1C]"
                          }
                        `}
                        strokeWidth={1.8}
                      />

                    </div>
                      <SpeakButton
                        text={`${service.name}.`}
                        className={service.primary ? "!bg-white/15 !text-white hover:!bg-white/25 focus-visible:!ring-white" : ""}
                      />
                    </div>

                    {/* Nome e número */}
                    <div>

                      <h3 className={`
                        text-sm sm:text-base font-semibold
                        ${
                          service.primary
                            ? "text-white"
                            : "text-[#12332C]"
                        }
                      `}>
                        {service.name}
                      </h3>

                      <p className={`
                        mt-1 text-4xl font-bold
                        tracking-tight tabular-nums
                        ${
                          service.primary
                            ? "text-white"
                            : "text-[#B91C1C]"
                        }
                      `}>
                        {service.phone}
                      </p>

                      <p className={`
                        mt-1 text-xs leading-relaxed
                        ${
                          service.primary
                            ? "text-red-100"
                            : "text-[#64748B]"
                        }
                      `}>
                        {service.role}
                      </p>

                    </div>

                    {/* Disponibilidade */}
                    <div className={`
                      flex items-center gap-1.5
                      text-xs
                      ${
                        service.primary
                          ? "text-red-100"
                          : "text-[#64748B]"
                      }
                    `}>

                      <Clock className="w-3.5 h-3.5 shrink-0" />

                      {service.hours}

                    </div>

                    {/* Botão de ligação */}
                    <Button
                      type="button"
                      aria-label={`Ligar para ${service.name}, ${service.phone}`}
                      onClick={() => handleCall(service.phone)}
                      className={`
                        mt-auto w-full h-12
                        rounded-xl text-sm font-semibold
                        shadow-none
                        active:scale-[0.98]
                        transition-all duration-200
                        ${
                          service.primary
                            ? "bg-white text-[#B91C1C] hover:bg-red-50"
                            : "bg-[#FFF5F3] text-[#B91C1C] border border-[#F3D7D2] hover:bg-[#FEE2E2]"
                        }
                      `}
                    >

                      <PhoneCall className="w-4 h-4 shrink-0" />

                      Ligar agora

                    </Button>

                  </CardContent>

                </Card>
              );
            })}

          </div>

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