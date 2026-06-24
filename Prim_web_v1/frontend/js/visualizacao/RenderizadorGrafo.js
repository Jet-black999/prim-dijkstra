const SVG_NS = "http://www.w3.org/2000/svg";

function criarElementoSvg(nome, atributos = {}) {
    const elemento = document.createElementNS(SVG_NS, nome);

    for (const [atributo, valor] of Object.entries(atributos)) {
        elemento.setAttribute(atributo, String(valor));
    }

    return elemento;
}

export class RenderizadorGrafo {
    constructor(svg, grafo, eventos = {}) {
        this.svg = svg;
        this.grafo = grafo;
        this.eventos = eventos;
        this.arraste = null;
        this.#configurarEventosBase();
    }

    renderizar() {
        this.svg.replaceChildren();

        for (const aresta of this.grafo.arestas.values()) {
            this.#desenharAresta(aresta);
        }

        for (const vertice of this.grafo.vertices.values()) {
            this.#desenharVertice(vertice);
        }
    }

    atualizarPosicaoVertice(verticeId) {
        const vertice = this.grafo.obterVertice(verticeId);
        const grupoVertice = this.svg.querySelector(
            `[data-vertice-id="${verticeId}"]`
        );

        if (vertice === null || grupoVertice === null) {
            return;
        }

        grupoVertice.setAttribute(
            "transform",
            `translate(${vertice.x} ${vertice.y})`
        );

        for (const aresta of this.grafo.arestas.values()) {
            if (aresta.origemId === verticeId || aresta.destinoId === verticeId) {
                this.#atualizarGeometriaAresta(aresta);
            }
        }
    }

    obterPontoSvg(evento) {
        const ponto = this.svg.createSVGPoint();
        ponto.x = evento.clientX;
        ponto.y = evento.clientY;

        const matriz = this.svg.getScreenCTM();
        if (matriz === null) {
            return { x: 0, y: 0 };
        }

        const convertido = ponto.matrixTransform(matriz.inverse());
        return {
            x: Math.max(28, Math.min(832, convertido.x)),
            y: Math.max(28, Math.min(512, convertido.y))
        };
    }

    #configurarEventosBase() {
        this.svg.addEventListener("pointerdown", (evento) => {
            if (evento.target === this.svg) {
                this.eventos.aoClicarFundo?.(this.obterPontoSvg(evento));
            }
        });

        this.svg.addEventListener("pointermove", (evento) => {
            if (this.arraste === null) {
                return;
            }

            const ponto = this.obterPontoSvg(evento);
            this.eventos.aoArrastarVertice?.(this.arraste.verticeId, ponto);
        });

        const encerrarArraste = (evento) => {
            if (this.arraste !== null) {
                this.svg.releasePointerCapture?.(evento.pointerId);
                this.arraste = null;
            }
        };

        this.svg.addEventListener("pointerup", encerrarArraste);
        this.svg.addEventListener("pointercancel", encerrarArraste);
    }

    #desenharAresta(aresta) {
        const grupo = criarElementoSvg("g", {
            class: `aresta ${aresta.estado}`,
            "data-aresta-id": aresta.id
        });
        const linha = criarElementoSvg("line", { class: "aresta-linha" });
        const hitbox = criarElementoSvg("line", { class: "aresta-hitbox" });
        const fundoPeso = criarElementoSvg("rect", {
            class: "aresta-peso-fundo",
            width: 42,
            height: 28,
            rx: 5,
            ry: 5
        });
        const peso = criarElementoSvg("text", { class: "aresta-peso" });

        peso.textContent = String(aresta.peso);
        grupo.append(linha, hitbox, fundoPeso, peso);
        grupo.addEventListener("pointerdown", (evento) => {
            evento.stopPropagation();
            this.eventos.aoClicarAresta?.(aresta.id);
        });
        this.svg.append(grupo);
        this.#atualizarGeometriaAresta(aresta);
    }

    #atualizarGeometriaAresta(aresta) {
        const origem = this.grafo.obterVertice(aresta.origemId);
        const destino = this.grafo.obterVertice(aresta.destinoId);
        const grupo = this.svg.querySelector(
            `[data-aresta-id="${aresta.id}"]`
        );

        if (origem === null || destino === null || grupo === null) {
            return;
        }

        const meioX = (origem.x + destino.x) / 2;
        const meioY = (origem.y + destino.y) / 2;
        const larguraPeso = Math.max(42, String(aresta.peso).length * 10 + 18);

        for (const linha of grupo.querySelectorAll("line")) {
            linha.setAttribute("x1", origem.x);
            linha.setAttribute("y1", origem.y);
            linha.setAttribute("x2", destino.x);
            linha.setAttribute("y2", destino.y);
        }

        const fundo = grupo.querySelector(".aresta-peso-fundo");
        fundo.setAttribute("x", meioX - larguraPeso / 2);
        fundo.setAttribute("y", meioY - 14);
        fundo.setAttribute("width", larguraPeso);

        const texto = grupo.querySelector(".aresta-peso");
        texto.setAttribute("x", meioX);
        texto.setAttribute("y", meioY);
        texto.textContent = String(aresta.peso);
    }

    #desenharVertice(vertice) {
        const grupo = criarElementoSvg("g", {
            class: `vertice ${vertice.estado}`,
            transform: `translate(${vertice.x} ${vertice.y})`,
            "data-vertice-id": vertice.id
        });
        const circulo = criarElementoSvg("circle", {
            class: "vertice-circulo",
            r: 25
        });
        const texto = criarElementoSvg("text", {
            class: "vertice-texto",
            y: 1
        });

        texto.textContent = String(vertice.id);
        grupo.append(circulo, texto);

        grupo.addEventListener("pointerdown", (evento) => {
            evento.stopPropagation();
            const podeArrastar = this.eventos.aoPressionarVertice?.(vertice.id);

            if (podeArrastar) {
                this.arraste = {
                    verticeId: vertice.id,
                    pointerId: evento.pointerId
                };
                this.svg.setPointerCapture?.(evento.pointerId);
            }
        });

        this.svg.append(grupo);
    }
}
