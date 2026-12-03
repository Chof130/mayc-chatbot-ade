const chat = document.getElementById("chat");
const options = document.getElementById("options");
const form = document.getElementById("answerForm");
const input = document.getElementById("answer");

const telefone = "5595981294876";

let etapa = 0;

const cliente = {
    credito: "",
    parcela: "",
    horario: "",
    atendimento: ""
};

// Adicionar mensagens
function mensagem(texto, tipo) {
    const div = document.createElement("div");
    div.className = "message " + tipo;
    div.textContent = texto;

    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
}

// Mostrar opções
function mostrarOpcoes(lista) {
    options.innerHTML = "";

    lista.forEach(item => {
        const botao = document.createElement("button");
        botao.textContent = item;

        botao.onclick = () => responder(item);

        options.appendChild(botao);
    });
}

// Iniciar atendimento
function iniciar() {
    mensagem(
        "Olá! Seja muito bem-vindo(a) à Ademicon! 😊\n\n" +
        "Agradecemos por escolher a Ademicon para fazer parte dos seus planos.\n\n" +
        "Sou o assistente virtual e vou ajudar você a organizar seu atendimento.\n\n" +
        "Vamos começar?",
        "bot"
    );

    setTimeout(() => {
        mensagem(
            "Qual tipo de crédito você está procurando?",
            "bot"
        );

        mostrarOpcoes([
            "Imóvel 🏠",
            "Veículo 🚗",
            "Serviços"
        ]);

        etapa = 1;
    }, 500);
}

// Processar respostas
function responder(resposta) {
    mensagem(resposta, "user");
    options.innerHTML = "";

    if (etapa === 1) {
        cliente.credito = resposta;

        mensagem(
            "Excelente escolha! 😊\n\n" +
            "Agora me conte: qual valor de parcela mensal cabe confortavelmente no seu bolso?",
            "bot"
        );

        input.placeholder = "Ex.: R$ 800,00";
        input.type = "text";
        input.inputMode = "decimal";
        input.focus();

        etapa = 2;
        return;
    }

    if (etapa === 2) {
        if (resposta.trim().length < 2) {
            mensagem("Por favor, informe um valor de parcela.", "bot");
            return;
        }

        cliente.parcela = resposta;

        mensagem(
            "Perfeito! Vamos encontrar uma possibilidade adequada ao seu planejamento. 🤝\n\n" +
            "Qual seria o melhor horário para nosso atendimento?",
            "bot"
        );

        mostrarOpcoes([
            "Manhã",
            "Tarde",
            "Noite"
        ]);

        etapa = 3;
        return;
    }

    if (etapa === 3) {
        cliente.horario = resposta;

        mensagem(
            "Ótimo! Agora, como você prefere realizar seu atendimento?",
            "bot"
        );

        mostrarOpcoes([
            "Online 💻",
            "Presencial 🏢"
        ]);

        etapa = 4;
        return;
    }

    if (etapa === 4) {
        cliente.atendimento = resposta;

        finalizar();
    }
}

// Finalizar atendimento
async function finalizar() {
    options.innerHTML = "";
    mensagem("Salvando suas informações...", "bot");

    try {
        const response = await fetch("/api/leads", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(cliente)
        });
        const resultado = await response.json();

        if (!response.ok) {
            throw new Error(resultado.error || "Não foi possível salvar o atendimento.");
        }
    } catch (error) {
        console.error("Erro ao salvar atendimento:", error);
        mensagem(
            "Não foi possível salvar seus dados no momento. Verifique a conexão e tente novamente.",
            "bot"
        );

        const tentarNovamente = document.createElement("button");
        tentarNovamente.textContent = "Tentar salvar novamente";
        tentarNovamente.onclick = finalizar;
        options.appendChild(tentarNovamente);
        return;
    }

    mensagem(
        "Muito obrigado por escolher a Ademicon! ❤️\n\n" +
        "Recebemos suas informações com sucesso.\n\n" +
        "Confira seu resumo:\n\n" +
        "Crédito: " + cliente.credito + "\n" +
        "Parcela desejada: " + cliente.parcela + "\n" +
        "Melhor horário: " + cliente.horario + "\n" +
        "Atendimento: " + cliente.atendimento + "\n\n" +
        "Nossa equipe comercial dará continuidade ao seu atendimento. Vamos conversar?",
        "bot"
    );

    const texto =
        "NOVO LEAD - ADEMICON\n\n" +
        "Olá! Recebi um novo atendimento pelo chatbot.\n\n" +
        "Crédito: " + cliente.credito + "\n" +
        "Parcela desejada: " + cliente.parcela + "\n" +
        "Melhor horário: " + cliente.horario + "\n" +
        "Modalidade: " + cliente.atendimento + "\n\n" +
        "Solicito continuidade do atendimento.";

    const url =
        "https://wa.me/" + telefone +
        "?text=" + encodeURIComponent(texto);

    const botao = document.createElement("button");
    botao.textContent = "Enviar para meu WhatsApp";
    botao.onclick = () => window.open(url, "_blank");

    options.appendChild(botao);

    const reiniciar = document.createElement("button");
    reiniciar.textContent = "Novo atendimento";
    reiniciar.onclick = () => location.reload();

    options.appendChild(reiniciar);

    input.disabled = true;
    document.querySelector(".answer-form button").disabled = true;
}

// Receber texto digitado
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const resposta = input.value.trim();

    if (!resposta || etapa === 1 || etapa === 3 || etapa === 4) {
        return;
    }

    input.value = "";
    responder(resposta);
});

iniciar();