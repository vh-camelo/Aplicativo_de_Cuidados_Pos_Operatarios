# CuidaPós — Informação que cuida!

![React](https://img.shields.io/badge/React-TypeScript-087EA4)
![Vite](https://img.shields.io/badge/Build-Vite-646CFF)
![Vercel](https://img.shields.io/badge/Hospedagem-Vercel-000000)

## Sobre o projeto

O **CuidaPós** é um aplicativo web de apoio à recuperação pós-operatória domiciliar, desenvolvido para facilitar o acesso a orientações educativas e auxiliar o paciente na organização dos cuidados diários após a cirurgia.

O projeto possui finalidade acadêmica e educativa, com interface responsiva voltada especialmente para dispositivos móveis. Reúne recursos de acompanhamento da recuperação, autocuidado, acessibilidade e organização de informações em um único ambiente.

> **Aviso:** o CuidaPós não substitui a avaliação, o acompanhamento ou as orientações da equipe de saúde. Em caso de emergência, procure atendimento médico ou ligue para o SAMU (192).

## Funcionalidades

- **Tela de abertura:** identidade visual própria, logomarcas institucionais da UEPA, CAPES e CIPE e redirecionamento automático.
- **Cadastro individual:** registro simplificado do nome, data e tipo de cirurgia, com recuperação automática do perfil cadastrado no dispositivo.
- **Painel principal:** acompanhamento dos dias de recuperação e acesso às funcionalidades do aplicativo.
- **Cuidados pós-operatórios:** orientações educativas sobre exercícios respiratórios, curativos, mobilidade, ostomias, drenos e monitoramento da recuperação, com suporte a vídeos.
- **Controle da dor:** registro da intensidade da dor, escala visual com expressões faciais e acompanhamento dos registros anteriores.
- **Sinais de alerta:** orientações sobre manifestações que exigem atenção e registro de sinais apresentados durante a recuperação.
- **Checklist diário:** acompanhamento das atividades de autocuidado, indicador de progresso e botão de salvamento manual.
- **Proteção contra alterações acidentais:** confirmação ao sair do checklist com alterações não salvas, permitindo salvar, descartar ou continuar editando. Renovação diária às 02h, conforme o horário local do dispositivo.
- **Contatos de emergência:** consulta e edição de contatos assistenciais e acesso a números de emergência.
- **Relatório em PDF:** geração local de relatório de recuperação para compartilhamento pelo paciente.
- **Finalização do tratamento:** opção de encerrar o acompanhamento e excluir os dados do perfil mediante confirmação.

## Interface e acessibilidade

- Layout responsivo, com prioridade para telas de celulares.
- Identidade visual em tons de verde-esmeralda, turquesa e coral.
- Ilustrações e ícones para facilitar a identificação das funcionalidades.
- Leitura de textos em voz alta por meio de botões de áudio, conforme o suporte do navegador.
- Barra de navegação inferior e navegação por gestos nas telas principais.

## Privacidade e armazenamento

A versão atual não utiliza banco de dados remoto nem autenticação de usuários. Os registros são armazenados no `localStorage` do navegador, associados ao perfil local.

Os dados não são sincronizados entre dispositivos e podem ser perdidos se o usuário limpar os dados do navegador. O armazenamento local não constitui, por si só, uma solução de segurança adequada para dados clínicos sensíveis.

A geração do relatório em PDF ocorre no navegador. O compartilhamento é de responsabilidade do usuário. Para demonstrações acadêmicas, devem ser utilizados dados fictícios.

## Tecnologias utilizadas

| Tecnologia | Finalidade |
| --- | --- |
| [React](https://react.dev/) | Desenvolvimento da interface |
| [TypeScript](https://www.typescriptlang.org/) | Tipagem e organização do código |
| [Vite](https://vite.dev/) | Ambiente de desenvolvimento e compilação |
| [Tailwind CSS](https://tailwindcss.com/) | Estilização e responsividade |
| [React Router](https://reactrouter.com/) | Navegação entre páginas |
| [shadcn/ui](https://ui.shadcn.com/) e Radix UI | Componentes de interface |
| [Lucide](https://lucide.dev/) | Ícones |
| [jsPDF](https://github.com/parallax/jsPDF) | Geração de relatórios em PDF |
| localStorage | Persistência local dos registros |
| Web Speech API | Leitura de textos em voz alta |
| Git e GitHub | Controle de versão |
| [Vercel](https://vercel.com/) | Hospedagem e publicação |

## Páginas do aplicativo

| Rota | Tela |
| --- | --- |
| `/` | Tela de abertura |
| `/setup` | Cadastro do paciente |
| `/menu` | Painel principal |
| `/cuidados` | Cuidados pós-operatórios |
| `/dor` | Controle da dor |
| `/alertas` | Sinais de alerta |
| `/checklist` | Checklist diário |
| `/emergencia` | Contatos de emergência |

## Como executar localmente

**Pré-requisitos:** Git e Node.js com npm (preferencialmente uma versão LTS compatível com as dependências do projeto).

```bash
git clone https://github.com/vh-camelo/Aplicativo_de_Cuidados_P-s_Operat-rios.git
cd Aplicativo_de_Cuidados_P-s_Operat-rios
npm ci
npm run dev
```

Acesse o endereço informado pelo Vite no terminal, normalmente `http://localhost:5173`.

Para gerar e testar a compilação de produção:

```bash
npm run build
npm run preview
```

## Hospedagem e atualização

O CuidaPós está hospedado na Vercel, integrada ao repositório GitHub. Novos commits enviados à branch `main` iniciam uma nova implantação automática. Após uma compilação bem-sucedida, a versão de produção é atualizada no mesmo endereço de acesso.

## Próximas etapas

- Transformar o aplicativo em PWA (Progressive Web App), permitindo instalação em dispositivos móveis.
- Implementar e validar recursos de acesso offline.
- Ampliar os conteúdos educativos e os testes automatizados.
- Avaliar a implementação de autenticação, armazenamento remoto seguro e sincronização entre dispositivos.
- Avaliar formas seguras de compartilhamento de informações com profissionais de saúde, considerando a LGPD.

## Autoria e desenvolvimento

**Desenvolvedor:** [vh-camelo](https://github.com/vh-camelo).

Responsável pelo desenvolvimento e evolução do CuidaPós, incluindo a implementação das interfaces, funcionalidades, regras de negócio, navegação, acessibilidade, armazenamento local, integração com GitHub e publicação na Vercel.

O projeto utiliza bibliotecas, componentes e recursos de terceiros. Seus respectivos direitos, licenças e atribuições devem ser respeitados, conforme o arquivo [`ATTRIBUTIONS.md`](./ATTRIBUTIONS.md). As logomarcas institucionais pertencem às respectivas instituições.

---

**CuidaPós — Informação que cuida!**
