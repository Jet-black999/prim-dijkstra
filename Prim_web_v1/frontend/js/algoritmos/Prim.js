import { ResultadoPrim } from "../modelos/ResultadoPrim.js";

function congelarRegistro(registro) {
    return Object.freeze({ ...registro });
}

function criarSnapshot({
    ids,
    chave,
    pai,
    naArvore,
    arestasConfirmadas,
    custoParcial,
    verticeAtualId = null,
    arestaAtualId = null
}) {
    return Object.freeze({
        estadoVertices: Object.freeze(ids.map((verticeId) => congelarRegistro({
            verticeId,
            chave: chave.get(verticeId),
            pai: pai.get(verticeId),
            naArvore: naArvore.get(verticeId)
        }))),
        verticesNaArvore: Object.freeze(
            ids.filter((verticeId) => naArvore.get(verticeId))
        ),
        arestasConfirmadas: Object.freeze([...arestasConfirmadas]),
        custoParcial,
        verticeAtualId,
        arestaAtualId
    });
}

function criarEvento(indice, tipo, descricao, snapshot, detalhes = {}) {
    return Object.freeze({
        indice,
        tipo,
        descricao,
        snapshot,
        detalhes: Object.freeze({ ...detalhes })
    });
}

function encontrarMenorChave(ids, chave, naArvore) {
    let menorId = null;
    let menorValor = Number.POSITIVE_INFINITY;

    for (const verticeId of ids) {
        const valor = chave.get(verticeId);
        if (!naArvore.get(verticeId) && valor < menorValor) {
            menorValor = valor;
            menorId = verticeId;
        }
    }

    return menorId;
}

export function executarPrim(grafo, verticeInicialId) {
    if (grafo === null || typeof grafo !== "object") {
        throw new TypeError("O grafo informado e invalido.");
    }

    const ids = Array.from(grafo.vertices.keys()).sort((a, b) => a - b);
    if (ids.length === 0) {
        throw new RangeError("O grafo deve possuir pelo menos um vertice.");
    }

    if (!grafo.vertices.has(verticeInicialId)) {
        throw new RangeError("O vertice inicial e invalido.");
    }

    const adjacencias = grafo.paraListaAdjacencia();
    const chave = new Map();
    const pai = new Map();
    const pesoConexao = new Map();
    const naArvore = new Map();
    const arestasConfirmadas = [];
    const passos = [];
    let custoParcial = 0;

    for (const verticeId of ids) {
        chave.set(verticeId, Number.POSITIVE_INFINITY);
        pai.set(verticeId, -1);
        pesoConexao.set(verticeId, Number.POSITIVE_INFINITY);
        naArvore.set(verticeId, false);
    }
    chave.set(verticeInicialId, 0);
    pesoConexao.set(verticeInicialId, 0);

    const registrar = (
        tipo,
        descricao,
        verticeAtualId = null,
        arestaAtualId = null,
        detalhes = {}
    ) => {
        const snapshot = criarSnapshot({
            ids,
            chave,
            pai,
            naArvore,
            arestasConfirmadas,
            custoParcial,
            verticeAtualId,
            arestaAtualId
        });
        passos.push(criarEvento(
            passos.length,
            tipo,
            descricao,
            snapshot,
            detalhes
        ));
    };

    registrar(
        "inicio",
        `Prim-Dijkstra iniciado no vertice ${verticeInicialId}.`,
        verticeInicialId
    );

    for (let iteracao = 0; iteracao < ids.length; iteracao++) {
        const u = encontrarMenorChave(ids, chave, naArvore);

        if (u === null || chave.get(u) === Number.POSITIVE_INFINITY) {
            registrar(
                "grafo_desconectado",
                "Nenhum vertice alcancavel pode ser selecionado. "
                    + "O grafo e desconectado."
            );

            return new ResultadoPrim({
                conectado: false,
                custoTotal: null,
                raizId: verticeInicialId,
                paisPorId: new Map(pai),
                pesosPorId: new Map(pesoConexao),
                arestasArvore: [],
                passos
            });
        }

        registrar(
            "vertice_selecionado",
            `Vertice ${u} selecionado por possuir a menor chave fora da arvore.`,
            u,
            null,
            { iteracao: iteracao + 1, chave: chave.get(u) }
        );

        naArvore.set(u, true);

        if (pai.get(u) !== -1) {
            const aresta = grafo.obterArestaEntre(pai.get(u), u);
            custoParcial += chave.get(u);
            pesoConexao.set(u, chave.get(u));
            arestasConfirmadas.push(aresta.id);
        }

        registrar(
            "vertice_confirmado",
            pai.get(u) === -1
                ? `Vertice ${u} confirmado como raiz da arvore.`
                : `Vertice ${u} entrou na arvore por ${pai.get(u)} `
                    + `com peso ${chave.get(u)}.`,
            u,
            pai.get(u) === -1
                ? null
                : grafo.obterArestaEntre(pai.get(u), u).id,
            { iteracao: iteracao + 1 }
        );

        for (const vizinho of adjacencias.get(u)) {
            const v = vizinho.destinoId;

            registrar(
                "aresta_analisada",
                `Analisando a aresta ${u} --(${vizinho.peso})-- ${v}.`,
                u,
                vizinho.arestaId,
                {
                    origemId: u,
                    destinoId: v,
                    peso: vizinho.peso
                }
            );

            if (!naArvore.get(v) && vizinho.peso < chave.get(v)) {
                const chaveAnterior = chave.get(v);
                const paiAnterior = pai.get(v);

                chave.set(v, vizinho.peso);
                pai.set(v, u);
                pesoConexao.set(v, vizinho.peso);

                registrar(
                    "chave_atualizada",
                    `Aresta aceita: chave[${v}] mudou de `
                        + `${formatarChave(chaveAnterior)} para ${vizinho.peso} `
                        + `e pai[${v}] passou de ${paiAnterior} para ${u}.`,
                    u,
                    vizinho.arestaId,
                    {
                        origemId: u,
                        destinoId: v,
                        peso: vizinho.peso,
                        chaveAnterior,
                        novaChave: vizinho.peso,
                        paiAnterior,
                        novoPai: u
                    }
                );
            } else {
                const motivo = naArvore.get(v)
                    ? `o vertice ${v} ja pertence a arvore`
                    : `o peso ${vizinho.peso} nao melhora a chave atual `
                        + `${formatarChave(chave.get(v))}`;

                registrar(
                    "aresta_rejeitada",
                    `Aresta rejeitada porque ${motivo}.`,
                    u,
                    vizinho.arestaId,
                    {
                        origemId: u,
                        destinoId: v,
                        peso: vizinho.peso,
                        motivo
                    }
                );
            }
        }

        registrar(
            "fim_iteracao",
            `Fim da iteracao ${iteracao + 1}.`,
            u,
            null,
            { iteracao: iteracao + 1 }
        );
    }

    const arestasArvore = arestasConfirmadas.map(
        (arestaId) => grafo.obterAresta(arestaId)
    );

    registrar(
        "resultado_final",
        `Arvore geradora minima concluida com custo total ${custoParcial}.`,
        null,
        null,
        {
            custoTotal: custoParcial,
            quantidadeArestas: arestasArvore.length
        }
    );

    return new ResultadoPrim({
        conectado: true,
        custoTotal: custoParcial,
        raizId: verticeInicialId,
        paisPorId: new Map(pai),
        pesosPorId: new Map(pesoConexao),
        arestasArvore,
        passos
    });
}

export function formatarChave(valor) {
    return valor === Number.POSITIVE_INFINITY ? "INF" : String(valor);
}
