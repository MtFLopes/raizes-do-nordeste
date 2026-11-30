
// Elementos da página
const unidade = document.getElementById("unidade");
const listaProdutos = document.getElementById("lista-produtos");
const busca = document.getElementById("busca-produtos");

// Estado da aplicação
let unidadeSelecionada = "";
let categoriaSelecionada = "todos";
let carrinho = [];

// Dados simulados
const produtos = [
    {
        id: 1,
        nome: "Caipirinha de limão",
        preco: 18,
        categoria: "bebidas",
        unidades: ["recife", "salvador", "fortaleza"]
    },
    {
        id: 2,
        nome: "Caipirinha de maracujá",
        preco: 20,
        categoria: "bebidas",
        unidades: ["recife", "salvador"]
    }

    // Adicione os demais produtos dos wireframes aqui.
];

// Formatação monetária
function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Navegação entre telas
function mostrarTela(id) {
    document.querySelectorAll("#app > section")
        .forEach(secao => {
            secao.hidden = secao.id !== id;
        });

    window.scrollTo(0, 0);
}

// Seleção da unidade
document.getElementById("btn-continuar")
    .addEventListener("click", () => {

        if (!unidade.value) {
            document.getElementById("erro-unidade")
                .textContent = "Selecione uma unidade.";
            return;
        }

        unidadeSelecionada = unidade.value;

        document.getElementById("erro-unidade")
            .textContent = "";

        document.getElementById("titulo-unidade")
            .textContent = "Unidade: " +
                unidade.options[unidade.selectedIndex].text;

        renderizarProdutos();
        mostrarTela("tela-cardapio");
    });

// Renderização do cardápio
function renderizarProdutos() {

    const pesquisa = busca.value.toLowerCase();

    const filtrados = produtos.filter(produto =>
        produto.unidades.includes(unidadeSelecionada) &&
        (
            categoriaSelecionada === "todos" ||
            produto.categoria === categoriaSelecionada
        ) &&
        produto.nome.toLowerCase().includes(pesquisa)
    );

    listaProdutos.innerHTML = "";

    if (filtrados.length === 0) {
        listaProdutos.textContent =
            "Nenhum produto encontrado.";
        return;
    }

    filtrados.forEach(produto => {

        const card = document.createElement("article");
        card.className = "produto";

        card.innerHTML = `
            <h3>${produto.nome}</h3>
            <p>${formatarPreco(produto.preco)}</p>
            <button data-id="${produto.id}">
                Adicionar
            </button>
        `;

        listaProdutos.appendChild(card);
    });
}

// Filtro por categoria
document.querySelectorAll("[data-categoria]")
    .forEach(botao => {
        botao.addEventListener("click", () => {
            categoriaSelecionada = botao.dataset.categoria;
            renderizarProdutos();
        });
    });

// Busca de produtos
busca.addEventListener("input", renderizarProdutos);

// Adicionar produtos ao carrinho
listaProdutos.addEventListener("click", evento => {

    const botao = evento.target.closest("button[data-id]");

    if (!botao) return;

    const id = Number(botao.dataset.id);

    const produto = produtos.find(item => item.id === id);

    if (!produto) return;

    const existente = carrinho.find(item => item.id === id);

    if (existente) {
        existente.quantidade++;
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    atualizarCarrinho();
});

// Atualizar os produtos e valores do carrinho
function atualizarCarrinho() {

    const lista = document.getElementById("itens-carrinho");

    lista.innerHTML = "";

    let subtotal = 0;

    if (carrinho.length === 0) {
        lista.textContent = "Seu carrinho está vazio.";
    }

    carrinho.forEach(item => {

        subtotal += item.preco * item.quantidade;

        const card = document.createElement("article");

        card.className = "item-carrinho";

        card.innerHTML = `
            <h3>${item.nome}</h3>
            <p>Preço: ${formatarPreco(item.preco)}</p>
            <div class="controles-quantidade">
    <button data-acao="diminuir" data-id="${item.id}">−</button>

    <span>${item.quantidade}</span>

    <button data-acao="aumentar" data-id="${item.id}">+</button>

    <button class="btn-remover" data-acao="remover" data-id="${item.id}">
        Remover
    </button>
</div>
            <p>Total: ${formatarPreco(
                item.preco * item.quantidade
            )}</p>
        `;

        lista.appendChild(card);
    });

    document.getElementById("subtotal").textContent =
        formatarPreco(subtotal);

    const descontoAplicado = Math.min(descontoAtivo, subtotal);

document.getElementById("desconto").textContent =
    formatarPreco(descontoAplicado);

document.getElementById("total").textContent =
    formatarPreco(subtotal - descontoAplicado);

    document.getElementById("btn-carrinho").textContent =
        `Ver carrinho (${carrinho.reduce(
            (total, item) => total + item.quantidade, 0
        )})`;

    document.getElementById("btn-pagamento").disabled =
        carrinho.length === 0;
}

// Abrir carrinho
document.getElementById("btn-carrinho")
    .addEventListener("click", () => {
        atualizarCarrinho();
        mostrarTela("tela-carrinho");
    });

// Retornar ao cardápio
document.getElementById("btn-voltar-cardapio")
    .addEventListener("click", () => {
        mostrarTela("tela-cardapio");
    });

// Gerenciar quantidades do carrinho
document.getElementById("itens-carrinho")
    .addEventListener("click", evento => {

        const botao = evento.target.closest("[data-acao]");

        if (!botao) return;

        const id = Number(botao.dataset.id);
        const acao = botao.dataset.acao;

        const item = carrinho.find(produto => produto.id === id);

        if (!item) return;

        if (acao === "aumentar") {
            item.quantidade++;
        }

        if (acao === "diminuir" && item.quantidade > 1) {
            item.quantidade--;
        }

        if (acao === "remover") {
            carrinho = carrinho.filter(produto => produto.id !== id);
        }

        atualizarCarrinho();
    });

// Abrir tela de pagamento
document.getElementById("btn-pagamento")
    .addEventListener("click", () => {

        if (carrinho.length === 0) return;

        document.getElementById("valor-pagamento")
            .textContent = document.getElementById("total")
            .textContent;

        mostrarTela("tela-pagamento");
    });

// Retornar ao carrinho
document.getElementById("btn-retornar-carrinho")
    .addEventListener("click", () => {
        mostrarTela("tela-carrinho");
    });

// Exemplo de processamento simulado
function simularPagamento(forma, resultado) {
    if (!forma) {
        return {
            sucesso: false,
            mensagem: "Selecione uma forma de pagamento."
        };
    }

    return {
        sucesso: resultado === "aprovado",
        mensagem: resultado === "aprovado"
            ? "Pagamento aprovado!"
            : "Pagamento recusado!"
    };
}

document.getElementById("btn-confirmar-pagamento")
    .addEventListener("click", () => {

        const forma = document.querySelector(
            'input[name="pagamento"]:checked'
        );

        const erro = document.getElementById("erro-pagamento");

        if (!forma) {
            erro.textContent = "Selecione uma forma de pagamento.";
            return;
        }

        if (carrinho.length === 0) {
            erro.textContent = "Seu carrinho está vazio.";
            return;
        }

        erro.textContent = "";

        const resultado = document.getElementById(
            "resultado-simulacao"
        ).value;

        const pagamento = simularPagamento(
            forma.value,
            resultado
        );

        if (pagamento.sucesso) {
            descontoAtivo = 0;
            carrinho = [];
            atualizarCarrinho();
            mostrarTela("tela-aprovado");
        } else {
            mostrarTela("tela-recusado");
        }
    });

document.getElementById("btn-tentar-novamente")
    .addEventListener("click", () => {
        mostrarTela("tela-pagamento");
    });

document.getElementById("btn-recusado-carrinho")
    .addEventListener("click", () => {
        mostrarTela("tela-carrinho");
    });

document.getElementById("btn-aprovado-cardapio")
    .addEventListener("click", () => {
        mostrarTela("tela-cardapio");
    });

// Estado simulado do pedido
let statusPedido = 0;

function atualizarStatusPedido() {

    const etapas = document.querySelectorAll("[data-etapa]");

    etapas.forEach((etapa, indice) => {

        etapa.classList.toggle(
            "concluida",
            indice < statusPedido
        );

        etapa.classList.toggle(
            "ativa",
            indice === statusPedido
        );

        etapa.querySelector("span").textContent =
            indice < statusPedido ? "✓" : indice + 1;
    });

    const previsoes = [
        "15 a 20 minutos",
        "10 a 15 minutos",
        "Disponível para retirada",
        "Pedido entregue"
    ];

    document.getElementById("previsao-pedido")
        .textContent = previsoes[statusPedido];

    document.getElementById("btn-avancar-status")
        .disabled = statusPedido === 3;
}

// Abrir acompanhamento
document.getElementById("btn-acompanhar")
    .addEventListener("click", () => {

        statusPedido = 0;

        atualizarStatusPedido();

        mostrarTela("tela-acompanhamento");
    });

// Simular atualização do status
document.getElementById("btn-avancar-status")
    .addEventListener("click", () => {

        if (statusPedido < 3) {
            statusPedido++;
            atualizarStatusPedido();
        }
    });

// Retornar ao cardápio
document.getElementById("btn-acompanhamento-voltar")
    .addEventListener("click", () => {
        mostrarTela("tela-cardapio");
    });

// Estado da conta simulada
let usuarioLogado = null;
let usuarioCadastrado = null;
let receberPromocoes = false;

// Navegacao entre as telas de conta
document.getElementById("btn-login")
    .addEventListener("click", () => {
        mostrarTela("tela-login");
    });

document.getElementById("btn-criar-conta")
    .addEventListener("click", () => {
        mostrarTela("tela-cadastro");
    });

document.getElementById("btn-voltar-login")
    .addEventListener("click", () => {
        mostrarTela("tela-login");
    });

document.getElementById("btn-visitante")
    .addEventListener("click", () => {
        mostrarTela("tela-cardapio");
    });

// Recuperacao de senha simulada
document.getElementById("btn-esqueci-senha")
    .addEventListener("click", () => {
        document.getElementById("mensagem-login")
            .textContent = "Recuperação de senha simulada.";
    });

// Exemplo de login com conta de demonstracao
document.getElementById("form-login")
    .addEventListener("submit", evento => {

        evento.preventDefault();

        const email = document.getElementById("login-email").value;
        const senha = document.getElementById("login-senha").value;

        if (email === "cliente@teste.com" && senha === "123456") {

            usuarioLogado = {
                nome: "Cliente",
                email: email
            };

            document.getElementById("btn-login")
                .textContent = "Olá, Cliente";

            document.getElementById("mensagem-login")
                .textContent = "";

            evento.target.reset();

            mostrarTela("tela-cardapio");

        } else {

            document.getElementById("mensagem-login")
                .textContent = "E-mail ou senha inválidos.";
        }
    });

// Dados simulados do programa de fidelidade
let pontos = 250;
let descontoAtivo = 0;

const recompensas = [
    { id: 1, pontos: 100, desconto: 10 },
    { id: 2, pontos: 200, desconto: 20 },
    { id: 3, pontos: 300, desconto: 30 }
];

function renderizarRecompensas() {

    document.getElementById("saldo-pontos")
        .textContent = `${pontos} pontos`;

    const lista = document.getElementById("lista-recompensas");

    lista.innerHTML = "";

    recompensas.forEach(recompensa => {

        const disponivel = pontos >= recompensa.pontos;

        const card = document.createElement("article");

        card.className = "recompensa";

        card.innerHTML = `
            <h3>Desconto de ${formatarPreco(recompensa.desconto)}</h3>

            <p>${recompensa.pontos} pontos</p>

            <button
                data-recompensa="${recompensa.id}"
                ${disponivel ? "" : "disabled"}>
                ${disponivel ? "Resgatar" : "Indisponível"}
            </button>
        `;

        lista.appendChild(card);
    });
}

document.getElementById("btn-fidelidade")
    .addEventListener("click", () => {

        renderizarRecompensas();

        mostrarTela("tela-fidelidade");
    });

document.getElementById("btn-fidelidade-voltar")
    .addEventListener("click", () => {

        mostrarTela("tela-cardapio");
    });

// Abrir tela de privacidade
document.getElementById("btn-privacidade")
    .addEventListener("click", () => {

        document.getElementById("preferencia-promocoes")
            .checked = receberPromocoes;

        mostrarTela("tela-privacidade");
    });

// Salvar preferencias de privacidade
document.getElementById("btn-salvar-preferencias")
    .addEventListener("click", () => {

        receberPromocoes = document.getElementById(
            "preferencia-promocoes"
        ).checked;

        document.getElementById("mensagem-privacidade")
            .textContent = "Preferências salvas com sucesso!";
    });

// Retornar ao cardapio
document.getElementById("btn-privacidade-voltar")
    .addEventListener("click", () => {

        mostrarTela("tela-cardapio");
    });

// Validacao do cadastro
document.getElementById("form-cadastro")
    .addEventListener("submit", evento => {

        evento.preventDefault();

        const nome = document.getElementById("cadastro-nome").value.trim();
        const email = document.getElementById("cadastro-email").value.trim();
        const senha = document.getElementById("cadastro-senha").value;
        const confirmar = document.getElementById("confirmar-senha").value;

        const mensagem = document.getElementById("mensagem-cadastro");

        if (!nome || !email || !senha) {
            mensagem.textContent = "Preencha todos os campos.";
            return;
        }

        if (senha.length < 6) {
            mensagem.textContent = "A senha deve ter pelo menos 6 caracteres.";
            return;
        }

        if (senha !== confirmar) {
            mensagem.textContent = "As senhas não coincidem.";
            return;
        }

        if (!document.getElementById("aceite-privacidade").checked) {
            mensagem.textContent = "Leia a Política de Privacidade.";
            return;
        }

        // Cadastro simulado em memoria
        usuarioCadastrado = {
            nome: nome,
            email: email
        };

        receberPromocoes = document.getElementById(
            "aceite-promocoes"
        ).checked;

        mensagem.style.color = "green";
        mensagem.textContent = "Cadastro realizado com sucesso!";

        evento.target.reset();
    });

// Resgatar recompensas
document.getElementById("lista-recompensas")
    .addEventListener("click", evento => {

        const botao = evento.target.closest("[data-recompensa]");

        if (!botao) return;

        const id = Number(botao.dataset.recompensa);

        const recompensa = recompensas.find(
            item => item.id === id
        );

        if (!recompensa) return;

        const mensagem = document.getElementById(
            "mensagem-fidelidade"
        );

        if (pontos < recompensa.pontos) {
            mensagem.textContent = "Pontos insuficientes.";
            return;
        }

        if (descontoAtivo > 0) {
            mensagem.textContent =
                "Você já possui um desconto ativo.";
            return;
        }

        pontos -= recompensa.pontos;

        descontoAtivo = recompensa.desconto;

        mensagem.textContent =
            "Recompensa resgatada com sucesso!";

        renderizarRecompensas();
        atualizarCarrinho();
    });

// Exclusao simulada de dados
document.getElementById("btn-excluir-dados")
    .addEventListener("click", () => {

        const confirmar = window.confirm(
            "Deseja realmente excluir seus dados?"
        );

        if (!confirmar) return;

        usuarioLogado = null;
        usuarioCadastrado = null;
        receberPromocoes = false;
        pontos = 0;
        descontoAtivo = 0;
        carrinho = [];

        document.getElementById("form-cadastro").reset();
        document.getElementById("form-login").reset();

        document.getElementById("preferencia-promocoes")
            .checked = false;

        document.getElementById("btn-login")
            .textContent = "Minha conta";

        document.getElementById("mensagem-privacidade")
            .textContent = "Dados simulados excluídos com sucesso!";

        atualizarCarrinho();
        renderizarRecompensas();
    });
