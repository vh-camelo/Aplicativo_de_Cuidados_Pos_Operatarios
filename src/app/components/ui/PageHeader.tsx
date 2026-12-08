
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { SpeakButton } from "./SpeakButton";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backPath?: string;
  showBack?: boolean;
  showAccent?: boolean;
  onBack?: () => void;
  showSpeak?: boolean;
}

export function PageHeader({
  title,
  subtitle,
  backPath,
  showBack = true,
  showAccent = true,
  onBack,
  showSpeak = true,
}: PageHeaderProps) {

  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  return (
    <header
      className="
        relative isolate overflow-hidden
        bg-gradient-to-br
        from-[#043D30] to-[#065F46]
        rounded-b-[28px]
      "
    >

      {/* Formas orgânicas decorativas */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <svg
          className="absolute bottom-0 right-0 w-full h-full"
          viewBox="0 0 390 184"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* Primeira camada */}
          <path
            d="M390 0C280 20 320 110 100 184H390Z"
            fill="#0D9488"
            fillOpacity="0.40"
          />

          {/* Segunda camada */}
          <path
            d="M390 65C300 60 300 145 220 184H390Z"
            fill="#14B8A6"
            fillOpacity="0.20"
          />
        </svg>
      </div>

      {/* Conteúdo do cabeçalho */}
      <div className="relative z-10 max-w-4xl mx-auto px-5 pt-4 pb-7">

        {/* Botão voltar */}
        {showBack && (
          <button
            type="button"
            onClick={handleBack}
            className="
        group flex items-center gap-3
        rounded-xl text-[#DDF2E9]
        hover:text-white
        transition-colors duration-200
        focus-visible:outline-none
        focus-visible:ring-2
        focus-visible:ring-white
      "
          >
            <div className="
        w-12 h-12 rounded-xl
        bg-white/10 border border-white/10
        flex items-center justify-center
      ">
              <ArrowLeft
                className="w-5 h-5"
                strokeWidth={1.8}
              />
            </div>

            <span className="text-sm font-medium">
              Voltar
            </span>
          </button>
        )}

        {/* Leitura do cabeçalho */}
        {showSpeak && (
          <SpeakButton
            text={[title].filter(Boolean).join(". ")}
            className="
        ml-auto
        !w-12 !h-12
        !bg-white/10
        !text-white
        border border-white/10
        hover:!bg-white/20
        focus-visible:!ring-white
      "
          />
        )}

        {/* Título da página */}
        <h1
          className="
            text-2xl sm:text-3xl
            font-bold tracking-tight
            leading-tight text-white
            break-words
          "
        >
          {title}
        </h1>

        {/* Subtítulo opcional */}
        {subtitle && (
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#DDF2E9]">
            {subtitle}
          </p>
        )}

        {/* Detalhe decorativo em coral */}
        {showAccent && (
          <div
            className="mt-4 w-8 h-1 rounded-full bg-[#F47765]"
            aria-hidden="true"
          />
        )}


      </div>
    </header>
  );
}
