import {
  Wind,
  Footprints,
  Droplets,
  Thermometer,
  Bandage,
  CirclePlay,
  HeartHandshake,
  CircleCheck,
  ClipboardList,
  Heart,
} from "lucide-react";

import { Card, CardContent } from "../components/ui/card";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/accordion";

import { PageHeader } from "../components/ui/PageHeader";
import { SpeakButton } from "../components/ui/SpeakButton";

export function PostOperativeCare() {

  const careInstructions = [
    {
      icon: Wind,
      title: "Exercícios respiratórios",
      description: "Orientações de respiração",
      color: "text-[#0F766E]",
      iconBg: "bg-[#CCFBF1]",
      video: "/videos/video_curativo_1.mp4",
      items: [],
    },
    {
      icon: Bandage,
      title: "Cuidados com o curativo",
      description: "Cuidados com a ferida cirúrgica",
      color: "text-[#065F46]",
      iconBg: "bg-[#DDF2E9]",
      video: "/videos/video_curativo_1.mp4",
      items: [
        "Mantenha o curativo limpo e seco",
        "Troque o curativo conforme orientação",
        "Lave as mãos antes e depois de mexer no curativo",
        "Observe sinais de infecção (vermelhidão, calor, secreção)",
      ],
    },
    {
      icon: Droplets,
      title: "Mobilização",
      description: "Orientações específicas de mobilização",
      color: "text-[#0F766E]",
      iconBg: "bg-[#CCFBF1]",
      video: "/videos/video_curativo_1.mp4",
      items: [],
    },
  ];

  // Quantidade de categorias com vídeos
  const videoCount = careInstructions.filter(
    (section) => section.video
  ).length;

  return (
    <div className="min-h-screen bg-[#F5F8F6]">

      {/* Cabeçalho reutilizável */}
      <PageHeader
        title="Cuidados pós-operatórios"
        subtitle="Informação para cuidar de você."
        backPath="/menu"
      />

      {/* Conteúdo principal */}
      <main className="max-w-4xl mx-auto px-5 pt-5 pb-8">



        {/* Título da seção */}
        <div className="mb-4">

          <div className="flex items-center justify-between gap-2">

            <h2 className="text-xl font-bold tracking-tight text-[#12332C]">
              Orientações de cuidados
            </h2>
            <SpeakButton text="Orientações de cuidados" />

            <span className="text-xs text-[#64748B] shrink-0">
              {careInstructions.length} tópicos
            </span>

          </div>

          <div className="mt-2 flex items-center gap-2">

            <CirclePlay
              className="w-4 h-4 text-[#0F766E]"
              strokeWidth={1.8}
            />

            <p className="text-xs text-[#64748B]">
              {videoCount} categorias com vídeos educativos
            </p>

          </div>

        </div>

        {/* Categorias de cuidados */}
        <Accordion
          type="single"
          collapsible
          className="space-y-3"
        >

          {careInstructions.map((section, index) => {

            const Icon = section.icon;

            const instructions = section.items.filter(
              (item) => item.trim() !== ""
            );

            return (
              <AccordionItem
                key={section.title}
                value={`item-${index}`}
                className="border-0"
              >

                <Card
                  className="
                    overflow-hidden rounded-2xl
                    bg-white border border-[#E2EBE6]
                    shadow-[0_2px_8px_rgba(6,95,70,0.04)]
                    transition-all duration-200
                    hover:border-[#B8DCCE]
                    hover:shadow-[0_4px_12px_rgba(6,95,70,0.08)]
                  "
                >

                  {/* Cabeçalho do card */}
                  <AccordionTrigger
                    className="
                      w-full px-4 py-4
                      text-left hover:no-underline
                      gap-3
                      [&>svg]:shrink-0
                      [&>svg]:text-[#64748B]
                    "
                  >

                    <div className="flex items-center gap-3 flex-1 min-w-0">

                      {/* Ícone da categoria */}
                      <div
                        className={`
                          ${section.iconBg}
                          w-12 h-12 shrink-0
                          rounded-[14px]
                          flex items-center justify-center
                        `}
                      >
                        <Icon
                          className={`w-6 h-6 ${section.color}`}
                          strokeWidth={1.8}
                        />
                      </div>

                      {/* Informações da categoria */}
                      <div className="flex-1 min-w-0">

                        <span
                          className="
                            block text-sm sm:text-base
                            font-semibold leading-snug
                            text-[#12332C]
                          "
                        >
                          {section.title}
                        </span>

                        <span className="block mt-1 text-xs leading-relaxed text-[#64748B]">
                          {section.description}
                        </span>

                        {/* Tipo de conteúdo */}
                        <span className="mt-2 flex items-center gap-1.5">

                          {section.video ? (
                            <>
                              <CirclePlay
                                className="w-3.5 h-3.5 text-[#047857]"
                                strokeWidth={1.8}
                              />

                              <span className="text-xs font-medium text-[#047857]">
                                Vídeo educativo
                              </span>
                              <SpeakButton text={section.title} />
                            </>
                          ) : (
                            <>
                              <ClipboardList
                                className="w-3.5 h-3.5 text-[#64748B]"
                                strokeWidth={1.8}
                              />

                              <span className="text-xs font-medium text-[#64748B]">
                                Orientações de leitura
                              </span>
                            </>
                          )}

                        </span>

                      </div>

                    </div>

                  </AccordionTrigger>

                  {/* Conteúdo expandido */}
                  <AccordionContent className="pb-0">

                    <CardContent className="px-4 pt-0 pb-4 space-y-4">

                      {/* Divisor */}
                      <div className="border-t border-[#E2EBE6]" />

                      {/* Player de vídeo */}
                      {section.video && (
                        <div className="space-y-3">

                          <div
                            className="
                              relative aspect-video
                              overflow-hidden rounded-xl
                              bg-[#12332C]
                            "
                          >
                            <video
                              controls
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-contain"
                            >
                              <source
                                src={section.video}
                                type="video/mp4"
                              />

                              Seu navegador não suporta
                              reprodução de vídeo.
                            </video>
                          </div>

                          <div className="flex items-center gap-2">

                            <CirclePlay
                              className="w-4 h-4 shrink-0 text-[#0F766E]"
                            />

                            <span className="text-xs font-medium text-[#64748B]">
                              Assista ao vídeo com atenção.
                            </span>

                          </div>

                        </div>
                      )}

                      {/* Orientações escritas */}
                      {instructions.length > 0 && (
                        <div className="space-y-3">

                          <h3 className="text-sm font-semibold text-[#12332C]">
                            Orientações importantes
                          </h3>

                          <ul className="space-y-2">

                            {instructions.map((item, idx) => (
                              <li
                                key={idx}
                                className="
                                  flex items-start gap-3
                                  rounded-xl bg-[#F5F8F6]
                                  p-3
                                "
                              >

                                <CircleCheck
                                  className="
                                    w-4 h-4 mt-0.5 shrink-0
                                    text-[#0F766E]
                                  "
                                  strokeWidth={1.8}
                                />

                                <span className="text-sm leading-relaxed text-[#365C50]">
                                  {item}
                                </span>

                              </li>
                            ))}

                          </ul>

                        </div>
                      )}

                    </CardContent>

                  </AccordionContent>

                </Card>

              </AccordionItem>
            );
          })}

        </Accordion>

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

    </div>
  );
}
