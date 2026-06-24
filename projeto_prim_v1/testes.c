#include "grafo.h"
#include "prim.h"

#include <assert.h>
#include <stdio.h>

static void adicionarArestaTestada(
    Grafo *grafo,
    int origem,
    int destino,
    int peso
)
{
    assert(grafo != NULL);
    assert(adicionarAresta(grafo, origem, destino, peso) == 1);
}

static const NoAresta *encontrarAresta(
    const Grafo *grafo,
    int origem,
    int destino
)
{
    const NoAresta *atual = grafo->vertices[origem].inicio;

    while (atual != NULL && atual->destino != destino) {
        atual = atual->proximo;
    }

    return atual;
}

static int contarArestasDirecionadas(const Grafo *grafo)
{
    int quantidade = 0;
    int i;

    for (i = 0; i < grafo->quantidadeVertices; i++) {
        const NoAresta *atual = grafo->vertices[i].inicio;

        while (atual != NULL) {
            quantidade++;
            atual = atual->proximo;
        }
    }

    return quantidade;
}

static void testarGrafoPrincipal(void)
{
    Grafo *grafo = criarGrafo(5);
    ResultadoPrim *resultado;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, 2);
    adicionarArestaTestada(grafo, 0, 2, 3);
    adicionarArestaTestada(grafo, 1, 2, 1);
    adicionarArestaTestada(grafo, 1, 3, 4);
    adicionarArestaTestada(grafo, 2, 3, 5);
    adicionarArestaTestada(grafo, 2, 4, 6);
    adicionarArestaTestada(grafo, 3, 4, 2);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 1);
    assert(resultado->custoTotal == 9);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarGrafoDesconectado(void)
{
    Grafo *grafo = criarGrafo(4);
    ResultadoPrim *resultado;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, 7);
    adicionarArestaTestada(grafo, 2, 3, 4);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 0);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarUmVertice(void)
{
    Grafo *grafo = criarGrafo(1);
    ResultadoPrim *resultado;

    assert(grafo != NULL);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 1);
    assert(resultado->custoTotal == 0);
    assert(resultado->pai[0] == -1);
    assert(resultado->pesoConexao[0] == 0);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarDoisVertices(void)
{
    Grafo *grafo = criarGrafo(2);
    ResultadoPrim *resultado;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, 8);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 1);
    assert(resultado->custoTotal == 8);
    assert(resultado->pai[1] == 0);
    assert(resultado->pesoConexao[1] == 8);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarPesoZero(void)
{
    Grafo *grafo = criarGrafo(3);
    ResultadoPrim *resultado;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, 0);
    adicionarArestaTestada(grafo, 1, 2, 5);
    adicionarArestaTestada(grafo, 0, 2, 9);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 1);
    assert(resultado->custoTotal == 5);
    assert(resultado->pesoConexao[1] == 0);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarPesoNegativo(void)
{
    Grafo *grafo = criarGrafo(3);
    ResultadoPrim *resultado;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, -2);
    adicionarArestaTestada(grafo, 1, 2, 3);
    adicionarArestaTestada(grafo, 0, 2, 4);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 1);
    assert(resultado->custoTotal == 1);
    assert(resultado->pesoConexao[1] == -2);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarPesosIguais(void)
{
    Grafo *grafo = criarGrafo(4);
    ResultadoPrim *resultado;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, 1);
    adicionarArestaTestada(grafo, 0, 2, 1);
    adicionarArestaTestada(grafo, 1, 3, 1);
    adicionarArestaTestada(grafo, 2, 3, 1);
    adicionarArestaTestada(grafo, 1, 2, 2);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 1);
    assert(resultado->custoTotal == 3);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarVerticeInicialInvalido(void)
{
    Grafo *grafo = criarGrafo(2);
    ResultadoPrim *resultado;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, 4);

    resultado = executarPrim(grafo, 2, 0);
    assert(resultado == NULL);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void testarArestaDuplicada(void)
{
    Grafo *grafo = criarGrafo(2);
    ResultadoPrim *resultado;
    const NoAresta *ida;
    const NoAresta *volta;

    assert(grafo != NULL);
    adicionarArestaTestada(grafo, 0, 1, 10);
    assert(contarArestasDirecionadas(grafo) == 2);

    /* A politica do projeto atualiza o peso sem criar novos nos. */
    adicionarArestaTestada(grafo, 0, 1, 3);
    assert(contarArestasDirecionadas(grafo) == 2);

    ida = encontrarAresta(grafo, 0, 1);
    volta = encontrarAresta(grafo, 1, 0);
    assert(ida != NULL);
    assert(volta != NULL);
    assert(ida->peso == 3);
    assert(volta->peso == 3);

    resultado = executarPrim(grafo, 0, 0);
    assert(resultado != NULL);
    assert(resultado->conectado == 1);
    assert(resultado->custoTotal == 3);

    liberarResultadoPrim(resultado);
    liberarGrafo(grafo);
}

static void executarTeste(const char *nome, void (*teste)(void))
{
    printf("[TESTE] %s\n", nome);
    teste();
    printf("[OK]    %s\n", nome);
}

int main(void)
{
    executarTeste("grafo principal com custo 9", testarGrafoPrincipal);
    executarTeste("grafo desconectado", testarGrafoDesconectado);
    executarTeste("grafo com um vertice", testarUmVertice);
    executarTeste("grafo com dois vertices", testarDoisVertices);
    executarTeste("aresta com peso zero", testarPesoZero);
    executarTeste("aresta com peso negativo", testarPesoNegativo);
    executarTeste("arestas com pesos iguais", testarPesosIguais);
    executarTeste("vertice inicial invalido", testarVerticeInicialInvalido);
    executarTeste("insercao de aresta duplicada", testarArestaDuplicada);

    printf("\nTodos os 9 testes passaram.\n");
    return 0;
}
