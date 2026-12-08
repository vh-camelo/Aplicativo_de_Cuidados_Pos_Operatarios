import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { User, Calendar, Stethoscope, Heart, Check } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent } from "../components/ui/card";

import { PageHeader } from "../components/ui/PageHeader";
import { SpeakButton } from "../components/ui/SpeakButton";

const inputClass = "h-12 rounded-xl border-[#E2EBE6] bg-[#F5F8F6] pl-10 text-[#12332C] focus-visible:ring-[#0D9488]";
const primaryClass = "w-full h-12 rounded-xl bg-[#065F46] hover:bg-[#043D30] text-white font-semibold";

interface Profile {
  id: string;
  nome: string;
}

function getExistingProfile(): Profile | undefined {
  try {
    const parsed = JSON.parse(localStorage.getItem("profiles") || "[]");
    const profiles: Profile[] = Array.isArray(parsed)
      ? parsed.filter((p) => p && typeof p.id === "string" && p.id.trim() !== "")
      : [];
    const activeId = localStorage.getItem("active_profile");
    return profiles.find((p) => p.id === activeId) || profiles[0];
  } catch {
    return undefined;
  }
}

export function Setup() {
  const navigate = useNavigate();

  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    const checkProfile = () => {
      const existing = getExistingProfile();
      if (existing) {
        localStorage.setItem("active_profile", existing.id);
        navigate("/menu", { replace: true });
      } else {
        setCheckingProfile(false);
      }
    };
    checkProfile();
    window.addEventListener("storage", checkProfile);
    return () => window.removeEventListener("storage", checkProfile);
  }, [navigate]);


  const [nome, setNome] = useState("");
  const [dataCirurgia, setDataCirurgia] = useState("");
  const [tipoCirurgia, setTipoCirurgia] = useState("");


  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const existing = getExistingProfile();
    if (existing) {
      localStorage.setItem("active_profile", existing.id);
      navigate("/menu", { replace: true });
      return;
    }
    if (!nome.trim() || !dataCirurgia || !tipoCirurgia.trim()) {
      return;
    }
    const newProfileId = `profile_${Date.now()}`;

    const patientInfo = {
      nome: nome.trim(),
      dataCirurgia,
      tipoCirurgia: tipoCirurgia.trim(),
      proximaConsulta: "",
      prontuario: "Não informado",
    };

    localStorage.setItem(`${newProfileId}_patient_info`, JSON.stringify(patientInfo));


    const profiles: Profile[] = [{ id: newProfileId, nome: nome.trim() }];
    localStorage.setItem("profiles", JSON.stringify(profiles));
    localStorage.setItem("active_profile", newProfileId);

    navigate("/menu", { replace: true });
  };

  if (checkingProfile) return null;

  return (
    <div className="min-h-screen bg-[#F5F8F6]">
      <PageHeader
        title="Cadastro"
        subtitle="Vamos conhecer você."
        showBack={false}
      />
      <main className="max-w-lg mx-auto px-5 pt-5 pb-8 space-y-5">
          <Card className="rounded-2xl border-[#E2EBE6] bg-white shadow-sm">
            <CardContent className="p-4 space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#DDF2E9] flex items-center justify-center shrink-0"><User className="w-6 h-6 text-[#065F46]" /></div>
                <div className="flex-1"><h2 className="font-semibold text-[#12332C]">Dados pessoais</h2><p className="text-sm text-[#64748B]">Preencha suas informações.</p></div>
                <SpeakButton text="Dados pessoais. Preencha seu nome, data e tipo de cirurgia." />
              </div>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="nome" className="text-[#12332C] font-medium">Seu nome</Label>
                    <SpeakButton text="Seu nome" className="!w-10 !h-10" />
                  </div>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B] pointer-events-none" aria-hidden="true" />
                    <Input id="nome" type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Digite seu nome completo" className={inputClass} required />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="dataCirurgia" className="text-[#12332C] font-medium">Data da cirurgia</Label>
                    <SpeakButton text="Data da cirurgia" className="!w-10 !h-10" />
                  </div>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B] pointer-events-none" aria-hidden="true" />
                    <Input id="dataCirurgia" type="date" value={dataCirurgia} onChange={(e) => setDataCirurgia(e.target.value)}  className={inputClass} required />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="tipoCirurgia" className="text-[#12332C] font-medium">Tipo de cirurgia</Label>
                    <SpeakButton text="Tipo de cirurgia" className="!w-10 !h-10" />
                  </div>
                  <div className="relative">
                    <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#64748B] pointer-events-none" aria-hidden="true" />
                    <Input id="tipoCirurgia" type="text" value={tipoCirurgia} onChange={(e) => setTipoCirurgia(e.target.value)} placeholder="Ex: Apendicectomia, Cesárea..." className={inputClass} required />
                  </div>
                </div>
                <Button type="submit" disabled={!nome.trim() || !dataCirurgia || !tipoCirurgia.trim()} className={primaryClass}><Check className="mr-2 w-5 h-5" />Finalizar cadastro</Button>
              </form>
            </CardContent>
          </Card>
        <div className="flex items-center justify-center gap-2 text-xs text-[#64748B]"><Heart className="w-4 h-4 text-[#0D9488]" />CuidaPós · Informação que cuida!</div>
      </main>
    </div>
  );
}
