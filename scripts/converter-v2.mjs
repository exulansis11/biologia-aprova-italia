import { readFile, readdir, writeFile } from "node:fs/promises";

const directory = new URL("../src/data/curso/licoes/", import.meta.url);
const sectionTitles = {
  "l-citoscheletro": [
    "Uma rede que se remodela",
    "Actina e córtex celular",
    "Microtúbulos e transporte",
    "Filamentos intermediários e resistência",
    "Centro organizador e centríolos",
  ],
  "l-golgi": [
    "Cisternas e vesículas",
    "Polaridade e maturação",
    "Destinos e acrossomo",
  ],
  "l-lipidi": [
    "Funções gerais das membranas",
    "Componentes da membrana plasmática",
    "Proteínas, açúcares e lipídios: proporções",
    "Organização e propriedades da bicamada",
    "Monocamadas e lipossomos",
    "Aplicações farmacológicas dos lipossomos",
    "Fluidez, composição e assimetria",
    "Proteínas da membrana plasmática",
    "Interações e confinamento das proteínas",
    "Açúcares da membrana plasmática",
    "Funções dos glicanos: extravasamento e grupos ABO",
    "Funções e estrutura da membrana",
    "Tráfego vesicular",
  ],
  "l-lisosomi-perossisomi": [
    "Digestão em um compartimento ácido",
    "Origem das diferentes cargas",
    "Peroxissomos e reações oxidativas",
  ],
  "l-mitocondri-struttura": [
    "Duas membranas e dois espaços",
    "Número, dinâmica e patrimônio genético",
    "Energia e outras funções",
    "Evidências da endossimbiose",
  ],
  "l-mitocondri": [
    "Introdução às mitocôndrias",
    "Características gerais das organelas",
    "Crescimento e translocação de proteínas",
    "Sequências-sinal e translocadores",
    "Complexos TOM, TIM, SAM e OXA",
    "Precursores desdobrados",
    "Passagem pelas membranas mitocondriais",
    "Energia necessária para a importação",
    "Papel da Hsp70 mitocondrial",
    "Inserção na membrana externa: porinas",
    "Vias da membrana interna e do espaço intermembranar",
    "Transporte de metabólitos e proteínas transportadoras",
  ],
  "l-mosaico": [
    "Formação espontânea e propriedades dinâmicas",
    "Modelo do mosaico fluido",
    "Assimetria da membrana",
    "Ancoragem das proteínas de membrana",
    "Glicosilação das proteínas transmembrana",
    "Revestimento de carboidratos",
    "Observação do glicocálix ao microscópio",
  ],
  "l-nucleo-involucro": [
    "Organização interna do núcleo",
    "Membrana dupla e espaço perinuclear",
    "Continuidade com o retículo e poros",
  ],
  "l-nucleo": [
    "Envoltório nuclear",
    "Nucléolo",
    "Poros nucleares",
    "Sinais de localização nuclear",
    "Importinas, exportinas e nucleoporinas FG",
    "Papel de Ran na direção do transporte",
    "Ciclo de importação nuclear",
    "Ciclo de exportação nuclear",
    "Exportação de RNAs",
    "Regulação da importação: NFAT",
    "Regulação da importação: SREBP e SCAP",
    "Regulação da importação: receptores nucleares",
    "Regulação da importação: NF-κB",
  ],
  "l-perossisomi": [
    "Características gerais dos peroxissomos",
    "Reações oxidativas nos peroxissomos",
    "Oxidação de ácidos graxos e biossíntese",
    "Adaptação e funções nos vegetais",
    "Funções biossintéticas, catabólicas e de desintoxicação",
    "Importação de proteínas e biogênese dos peroxissomos",
    "Doenças relacionadas aos peroxissomos",
    "Síndrome de Zellweger",
    "Perda da função peroxissomal na síndrome de Zellweger",
    "Mecanismo molecular da doença",
    "Outras doenças peroxissomais",
    "Origem e proliferação dos peroxissomos",
  ],
  "l-plastidi": [
    "Cloroplasto nas células vegetais",
    "Do proplastídio aos tipos especializados",
    "Envoltório, estroma e tilacoides",
    "Endossimbiose primária e secundária",
  ],
  "l-re-ribosomi": [
    "Continuidade e geometria do retículo",
    "Ribossomos livres e associados ao retículo",
    "Do RER ao Golgi",
    "Retículo liso e divisão do trabalho",
  ],
};

function convertBlock(block) {
  if ("formula" in block)
    return { formula: block.formula, legenda: block.legenda_pt };
  if ("prova" in block) return block;
  if ("lista_it" in block) return { texto: block.pt, lista_it: block.lista_it };
  return { texto: block.pt, texto_it: block.it };
}

function convertQuestion({
  id,
  tipo,
  q,
  q_pt,
  opts,
  opts_pt,
  acc,
  acc_pt,
  ...rest
}) {
  return {
    id,
    tipo,
    q: q_pt,
    q_it: q,
    ...(opts && { opts: opts_pt, opts_it: opts }),
    ...(acc && { acc: Array.isArray(acc_pt) ? acc_pt : [acc_pt], acc_it: acc }),
    ...rest,
  };
}

let converted = 0;
for (const file of (await readdir(directory))
  .filter((f) => f.endsWith(".json"))
  .sort()) {
  const url = new URL(file, directory);
  const guide = JSON.parse(await readFile(url, "utf8"));
  if (guide.versao === 2) continue;
  const titles = sectionTitles[guide.id];
  if (titles?.length !== guide.secoes.length)
    throw new Error(`Títulos de seção incompatíveis em ${file}.`);
  const result = {
    id: guide.id,
    versao: 2,
    abertura: guide.abertura_pt,
    ...(guide.relacionadas && { relacionadas: guide.relacionadas }),
    secoes: guide.secoes.map(({ titulo, blocos, modelo }, index) => ({
      titulo: titles[index],
      titulo_it: titulo,
      blocos: [...blocos.map(convertBlock), ...(modelo ? [{ modelo }] : [])],
    })),
    resumo: guide.resumo_pt,
    vocabulario: [],
    img_pedidos: [],
    quiz: guide.quiz.map(convertQuestion),
    flashcards: guide.flashcards.map(
      ({ frente_pt, verso_pt, it, frente_it }) => ({
        frente: frente_pt,
        verso: verso_pt,
        ...(it ? { it } : !/\?/.test(frente_it) ? { it: frente_it } : {}),
      }),
    ),
  };
  await writeFile(url, JSON.stringify(result, null, 2) + "\n");
  converted++;
}
console.log(`${converted} lições convertidas para v2.`);
