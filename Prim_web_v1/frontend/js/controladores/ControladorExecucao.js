export const ESTADOS_EXECUCAO = Object.freeze({
    INATIVA: "inativa",
    REPRODUZINDO: "reproduzindo",
    PAUSADA: "pausada",
    CONCLUIDA: "concluida"
});

const INTERVALOS = Object.freeze({
    lenta: 1500,
    normal: 900,
    rapida: 350
});

export class ControladorExecucao {
    constructor({
        aoMudarPasso = () => {},
        aoMudarEstado = () => {}
    } = {}) {
        this.aoMudarPasso = aoMudarPasso;
        this.aoMudarEstado = aoMudarEstado;
        this.passos = [];
        this.indiceAtual = -1;
        this.estado = ESTADOS_EXECUCAO.INATIVA;
        this.velocidade = "normal";
        this.temporizador = null;
    }

    iniciar(passos, automatico = true) {
        if (!Array.isArray(passos) || passos.length === 0) {
            throw new TypeError("A execucao precisa possuir pelo menos um passo.");
        }

        this.#cancelarTemporizador();
        this.passos = passos;
        this.indiceAtual = 0;
        this.#notificarPasso();
        this.#definirEstado(
            automatico
                ? ESTADOS_EXECUCAO.REPRODUZINDO
                : ESTADOS_EXECUCAO.PAUSADA
        );

        if (automatico) {
            this.#agendarProximo();
        }
    }

    reproduzir() {
        if (this.passos.length === 0 || this.estado === ESTADOS_EXECUCAO.CONCLUIDA) {
            return;
        }

        this.#definirEstado(ESTADOS_EXECUCAO.REPRODUZINDO);
        this.#agendarProximo();
    }

    pausar() {
        if (this.estado !== ESTADOS_EXECUCAO.REPRODUZINDO) {
            return;
        }

        this.#cancelarTemporizador();
        this.#definirEstado(ESTADOS_EXECUCAO.PAUSADA);
    }

    alternarReproducao() {
        if (this.estado === ESTADOS_EXECUCAO.REPRODUZINDO) {
            this.pausar();
        } else {
            this.reproduzir();
        }
    }

    proximo() {
        this.#cancelarTemporizador();
        if (this.indiceAtual < this.passos.length - 1) {
            this.indiceAtual++;
            this.#notificarPasso();
        }
        this.#atualizarEstadoAposNavegacao();
    }

    anterior() {
        this.#cancelarTemporizador();
        if (this.indiceAtual > 0) {
            this.indiceAtual--;
            this.#notificarPasso();
        }
        this.#definirEstado(ESTADOS_EXECUCAO.PAUSADA);
    }

    reiniciar() {
        if (this.passos.length === 0) {
            return;
        }

        this.#cancelarTemporizador();
        this.indiceAtual = 0;
        this.#notificarPasso();
        this.#definirEstado(ESTADOS_EXECUCAO.PAUSADA);
    }

    irAoResultado() {
        if (this.passos.length === 0) {
            return;
        }

        this.#cancelarTemporizador();
        this.indiceAtual = this.passos.length - 1;
        this.#notificarPasso();
        this.#definirEstado(ESTADOS_EXECUCAO.CONCLUIDA);
    }

    limpar() {
        this.#cancelarTemporizador();
        this.passos = [];
        this.indiceAtual = -1;
        this.#definirEstado(ESTADOS_EXECUCAO.INATIVA);
    }

    definirVelocidade(velocidade) {
        if (!(velocidade in INTERVALOS)) {
            throw new RangeError("Velocidade de execucao invalida.");
        }

        this.velocidade = velocidade;
        if (this.estado === ESTADOS_EXECUCAO.REPRODUZINDO) {
            this.#cancelarTemporizador();
            this.#agendarProximo();
        }
    }

    obterPassoAtual() {
        return this.indiceAtual >= 0 ? this.passos[this.indiceAtual] : null;
    }

    estaBloqueandoEdicao() {
        return this.estado === ESTADOS_EXECUCAO.REPRODUZINDO
            || this.estado === ESTADOS_EXECUCAO.PAUSADA;
    }

    #agendarProximo() {
        this.#cancelarTemporizador();

        if (this.indiceAtual >= this.passos.length - 1) {
            this.#definirEstado(ESTADOS_EXECUCAO.CONCLUIDA);
            return;
        }

        this.temporizador = setTimeout(() => {
            this.temporizador = null;
            this.indiceAtual++;
            this.#notificarPasso();
            this.#agendarProximo();
        }, INTERVALOS[this.velocidade]);
    }

    #atualizarEstadoAposNavegacao() {
        this.#definirEstado(
            this.indiceAtual >= this.passos.length - 1
                ? ESTADOS_EXECUCAO.CONCLUIDA
                : ESTADOS_EXECUCAO.PAUSADA
        );
    }

    #notificarPasso() {
        this.aoMudarPasso(
            this.obterPassoAtual(),
            this.indiceAtual,
            this.passos.length
        );
    }

    #definirEstado(estado) {
        this.estado = estado;
        this.aoMudarEstado(estado);
    }

    #cancelarTemporizador() {
        if (this.temporizador !== null) {
            clearTimeout(this.temporizador);
            this.temporizador = null;
        }
    }
}
