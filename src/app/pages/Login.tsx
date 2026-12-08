
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Heart, LoaderCircle } from "lucide-react";

// Logomarcas institucionais
import logoUepa from "../components/assets/logo_uepa.png";
import logoCapes from "../components/assets/logo_capes.png";
import logoCipe from "../components/assets/logo_cipe.png"

interface Profile {
  id: string;
  nome: string;
}

// Tempo de exibição da tela de abertura
const SPLASH_DURATION = 5000;

export function Login() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedProfiles = localStorage.getItem("profiles");

      let profiles: Profile[] = [];

      try {
        const parsed = savedProfiles
          ? JSON.parse(savedProfiles)
          : [];

        profiles = Array.isArray(parsed)
          ? parsed.filter(
              (profile) =>
                profile &&
                typeof profile.id === "string" &&
                profile.id.trim() !== ""
            )
          : [];
      } catch {
        profiles = [];
      }

      // Verifica se existe um perfil cadastrado
      if (profiles.length > 0) {
        const activeProfileId =
          localStorage.getItem("active_profile");

        // Prioriza o perfil que já estava ativo
        const profile =
          profiles.find((p) => p.id === activeProfileId) ||
          profiles[0];

        // Define automaticamente o perfil ativo
        localStorage.setItem("active_profile", profile.id);

        // Direciona para o menu principal
        navigate("/menu", { replace: true });
      } else {
        // Remove uma possível referência antiga
        localStorage.removeItem("active_profile");

        // Primeiro acesso: realiza o cadastro
        navigate("/setup", { replace: true });
      }
    }, SPLASH_DURATION);

    // Cancela o temporizador ao desmontar a página
    return () => window.clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center overflow-hidden bg-gradient-to-br from-[#043D30] to-[#065F46]">

      {/* Ondas decorativas */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M390 180C180 300 350 580 0 844H390V180Z"
          fill="#0D9488"
          fillOpacity="0.40"
        />

        <path
          d="M390 430C200 400 320 720 120 844H390V430Z"
          fill="#14B8A6"
          fillOpacity="0.20"
        />
      </svg>

      {/* Área principal da tela */}
      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-5 py-8">

        {/* Identidade visual */}
        <div className="flex flex-col items-center text-center">

          {/* Logotipo */}
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-white/10">
            <Heart
              className="h-12 w-12 text-white"
              strokeWidth={1.8}
            />
          </div>

          {/* Nome do aplicativo */}
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white">
            Cuida
            <span className="text-[#99E8D5]">
              Pós
            </span>
          </h1>

          {/* Slogan */}
          <p className="mt-2 text-sm text-[#DDF2E9]">
            Informação que cuida!
          </p>

          {/* Detalhe decorativo */}
          <div className="mt-5 h-1 w-10 rounded-full bg-[#F47765]" />

          {/* Indicador de carregamento */}
          <div
            role="status"
            className="mt-10 flex items-center gap-3 text-sm text-[#DDF2E9]"
          >
            <LoaderCircle
              aria-hidden="true"
              className="h-5 w-5 animate-spin"
            />

            <span>Preparando seu aplicativo...</span>
          </div>

        </div>
      </main>

      {/* Logomarcas institucionais */}
      <footer
        aria-label="Instituições vinculadas ao projeto"
        className="relative z-10 flex w-full shrink-0 justify-center px-4"
        style={{
          paddingBottom:
            "calc(48px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        {/* Contêiner branco das logomarcas */}
        <div className="flex w-fit max-w-full items-center justify-center gap-4 rounded-2xl bg-white px-4 py-3 min-[360px]:gap-5 min-[360px]:px-5">

          {/* UEPA */}
          <img
            src={logoUepa}
            alt="Universidade do Estado do Pará — UEPA"
            className="h-14 w-14 shrink-0 object-contain min-[360px]:h-[72px] min-[360px]:w-[72px]"
          />

          {/* CAPES */}
          <img
            src={logoCapes}
            alt="Coordenação de Aperfeiçoamento de Pessoal de Nível Superior — CAPES"
            className="h-14 w-14 shrink-0 object-contain min-[360px]:h-[72px] min-[360px]:w-[72px]"
          />

          {/* CIPE */}
          <img
            src={logoCipe}
            alt="CIPE"
            className="h-14 w-14 shrink-0 object-contain min-[360px]:h-[72px] min-[360px]:w-[72px]"
          />

        </div>
      </footer>

    </div>
  );
}
