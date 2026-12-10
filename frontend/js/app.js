const API = "/api/gastos";

const form = document.getElementById("form-gasto");
const tbody = document.querySelector("#tabela-gastos tbody");
const btnRegistrar = document.getElementById("btn-registrar");
const btnGraficos = document.getElementById("btn-graficos");
const btnTema = document.getElementById("btn-tema");
const abaRegistrar = document.getElementById("aba-registrar");
const abaGraficos = document.getElementById("aba-graficos");
const cardTotal = document.getElementById("card-total");
const toast = document.getElementById("toast");
const campoBusca = document.getElementById("busca");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroMes = document.getElementById("filtro-mes");
const btnLimpar = document.getElementById("btn-limpar");
const resumoFiltro = document.getElementById("resumo-filtro");
const metaValor = document.getElementById("meta-valor");
const btnMeta = document.getElementById("btn-meta");
const barraProgresso = document.getElementById("barra-progresso");
const metaTexto = document.getElementById("meta-texto");

let graficoCategoria = null;
let graficoMensal = null;
let temporizadorToast = null;
let todosGastos = [];
let ordem = { campo: "id", direcao: "desc" };
let gastoDoMes = 0;


function formatarReais(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function formatarData(dataISO) {
  const [ano, mes, dia] = String(dataISO).slice(0, 10).split("-");
  return `${dia}/${mes}/${ano}`;
}

function definirDataHoje() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  document.getElementById("data").value = `${ano}-${mes}-${dia}`;
}

function mesAtual() {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  return `${hoje.getFullYear()}-${mes}`;
}

function mostrarAviso(texto, tipo = "sucesso") {
  toast.textContent = texto;
  toast.className = `toast ${tipo} visivel`;
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => {
    toast.classList.remove("visivel");
  }, 3000);
}


function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  btnTema.textContent = tema === "claro" ? "Modo escuro" : "Modo claro";
  localStorage.setItem("tema", tema);
  if (!abaGraficos.hidden) {
    carregarResumo();
  }
}

btnTema.addEventListener("click", () => {
  const atual = document.documentElement.dataset.tema;
  aplicarTema(atual === "claro" ? "escuro" : "claro");
});


function mostrarAba(nome) {
  const registrar = nome === "registrar";
  abaRegistrar.hidden = !registrar;
  abaGraficos.hidden = registrar;
  btnRegistrar.classList.toggle("ativo", registrar);
  btnGraficos.classList.toggle("ativo", !registrar);
  if (!registrar) {
    carregarResumo();
  }
}

btnRegistrar.addEventListener("click", () => mostrarAba("registrar"));
btnGraficos.addEventListener("click", () => mostrarAba("graficos"));


function criarCelula(texto) {
  const td = document.createElement("td");
  td.textContent = texto;
  return td;
}

async function carregarTabela() {
  const resp = await fetch(API);
  todosGastos = await resp.json();
  renderizarTabela();
}

function renderizarTabela() {
  const texto = campoBusca.value.trim().toLowerCase();
  const categoria = filtroCategoria.value;
  const mes = filtroMes.value;

  const lista = todosGastos.filter((g) => {
    const bateTexto = String(g.descricao).toLowerCase().includes(texto);
    const bateCategoria = !categoria || g.categoria === categoria;
    const bateMes = !mes || String(g.data).slice(0, 7) === mes;
    return bateTexto && bateCategoria && bateMes;
  });

  const fator = ordem.direcao === "asc" ? 1 : -1;
  lista.sort((a, b) => {
    const va = a[ordem.campo];
    const vb = b[ordem.campo];
    if (typeof va === "string") {
      return va.localeCompare(vb, "pt-BR") * fator;
    }
    return (va - vb) * fator;
  });

  document.querySelectorAll("th[data-campo]").forEach((th) => {
    th.classList.remove("asc", "desc");
    if (th.dataset.campo === ordem.campo) {
      th.classList.add(ordem.direcao);
    }
  });

  const total = lista.reduce((soma, g) => soma + Number(g.valor), 0);
  resumoFiltro.textContent = `${lista.length} gasto(s) • ${formatarReais(total)}`;

  tbody.innerHTML = "";

  lista.forEach((g) => {
    const tr = document.createElement("tr");
    tr.appendChild(criarCelula(formatarData(g.data)));
    tr.appendChild(criarCelula(g.descricao));
    tr.appendChild(criarCelula(g.categoria));
    tr.appendChild(criarCelula(formatarReais(g.valor)));

    const tdApagar = document.createElement("td");
    const btnApagar = document.createElement("button");
    btnApagar.textContent = "Apagar";
    btnApagar.className = "btn-apagar";
    btnApagar.addEventListener("click", () => apagarGasto(g.id));
    tdApagar.appendChild(btnApagar);
    tr.appendChild(tdApagar);

    tbody.appendChild(tr);
  });
}

document.querySelectorAll("#categoria option").forEach((op) => {
  filtroCategoria.appendChild(new Option(op.textContent, op.textContent));
});

campoBusca.addEventListener("input", renderizarTabela);
filtroCategoria.addEventListener("change", renderizarTabela);
filtroMes.addEventListener("change", renderizarTabela);

btnLimpar.addEventListener("click", () => {
  campoBusca.value = "";
  filtroCategoria.value = "";
  filtroMes.value = "";
  renderizarTabela();
});

document.querySelectorAll("th[data-campo]").forEach((th) => {
  th.addEventListener("click", () => {
    const campo = th.dataset.campo;
    if (ordem.campo === campo) {
      ordem.direcao = ordem.direcao === "asc" ? "desc" : "asc";
    } else {
      ordem = { campo: campo, direcao: "asc" };
    }
    renderizarTabela();
  });
});


async function apagarGasto(id) {
  if (!confirm("Apagar este gasto?")) {
    return;
  }
  try {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    carregarTabela();
    mostrarAviso("Gasto apagado.");
  } catch (e) {
    mostrarAviso("Não foi possível falar com o servidor.", "erro");
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const dados = {
    descricao: document.getElementById("descricao").value,
    valor: Number(document.getElementById("valor").value),
    categoria: document.getElementById("categoria").value,
    data: document.getElementById("data").value,
  };

  try {
    const resp = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dados),
    });

    if (resp.ok) {
      form.reset();
      definirDataHoje();
      carregarTabela();
      mostrarAviso("Gasto adicionado!");
    } else {
      const erro = await resp.json();
      mostrarAviso(erro.erro, "erro");
    }
  } catch (e) {
    mostrarAviso("Não foi possível falar com o servidor.", "erro");
  }
});


function atualizarMeta() {
  const meta = Number(localStorage.getItem("meta")) || 0;
  metaValor.value = meta || "";

  if (!meta) {
    barraProgresso.style.width = "0%";
    metaTexto.textContent = "Defina uma meta mensal para acompanhar seus gastos.";
    return;
  }

  const percentual = (gastoDoMes / meta) * 100;
  let cor = "var(--sucesso)";
  let situacao = "Dentro da meta";

  if (percentual >= 100) {
    cor = "var(--perigo)";
    situacao = "Meta ultrapassada";
  } else if (percentual >= 70) {
    cor = "var(--aviso)";
    situacao = "Perto do limite";
  }

  barraProgresso.style.width = Math.min(percentual, 100) + "%";
  barraProgresso.style.background = cor;
  metaTexto.textContent =
    `${Math.round(percentual)}% usado: ${formatarReais(gastoDoMes)} de ${formatarReais(meta)} (${situacao})`;
}

btnMeta.addEventListener("click", () => {
  const valor = Number(metaValor.value);
  if (valor > 0) {
    localStorage.setItem("meta", valor);
    mostrarAviso("Meta salva!");
  } else {
    localStorage.removeItem("meta");
    mostrarAviso("Meta removida.");
  }
  atualizarMeta();
});


async function carregarResumo() {
  const resp = await fetch("/api/resumo");
  const resumo = await resp.json();

  cardTotal.textContent = "Total gasto: " + formatarReais(resumo.total);

  const posicao = resumo.meses.labels.indexOf(mesAtual());
  gastoDoMes = posicao >= 0 ? resumo.meses.valores[posicao] : 0;
  atualizarMeta();

  const estilo = getComputedStyle(document.documentElement);
  Chart.defaults.color = estilo.getPropertyValue("--texto-suave").trim();
  Chart.defaults.borderColor = estilo.getPropertyValue("--borda").trim();
  const corLinha = estilo.getPropertyValue("--primaria").trim();

  if (graficoCategoria) {
    graficoCategoria.destroy();
  }
  if (graficoMensal) {
    graficoMensal.destroy();
  }

  graficoCategoria = new Chart(document.getElementById("grafico-categoria"), {
    type: "doughnut",
    data: {
      labels: resumo.categorias.labels,
      datasets: [
        {
          data: resumo.categorias.valores,
          backgroundColor: [
            "#22D3EE", "#34D399", "#FBBF24", "#A78BFA",
            "#F472B6", "#F87171", "#60A5FA",
          ],
          borderWidth: 0,
        },
      ],
    },
    options: {
      aspectRatio: 2.6,
      plugins: { legend: { position: "right" } },
    },
  });

  graficoMensal = new Chart(document.getElementById("grafico-mensal"), {
    type: "line",
    data: {
      labels: resumo.meses.labels,
      datasets: [
        {
          label: "Gasto por mês (R$)",
          data: resumo.meses.valores,
          borderColor: corLinha,
          backgroundColor: corLinha,
          pointRadius: 5,
          tension: 0.3,
        },
      ],
    },
    options: {
      aspectRatio: 2.6,
      scales: { y: { beginAtZero: true } },
    },
  });
}


aplicarTema(localStorage.getItem("tema") || "escuro");
definirDataHoje();
carregarTabela();