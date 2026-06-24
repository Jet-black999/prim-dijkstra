# Prim Web V1 em JavaScript

Aplicacao didatica do algoritmo denominado neste projeto como
**Prim-Dijkstra**: o algoritmo de Prim para obter uma arvore geradora minima.
Nao se trata do algoritmo de Dijkstra para caminhos minimos.

Uma explicacao detalhada da implementacao completa esta em
[`ARQUITETURA_END_TO_END.md`](ARQUITETURA_END_TO_END.md).

Esta versao usa somente HTML, CSS, JavaScript ES6 e SVG. Ela e independente de:

- `projeto_prim_v1`, a implementacao academica em C;
- `prim_web`, a implementacao C/WebAssembly;
- React, backend, Emscripten e bibliotecas externas.

## Arquitetura

```text
Interface HTML/CSS
        |
ControladorAplicacao
        |
GrafoVisual
        |
PrimService
        |
Prim.js
        |
ResultadoPrim + historico
        |
ControladorExecucao
        |
SVG + painel textual
```

O algoritmo nao conhece o DOM. Ele calcula a arvore e gera eventos imutaveis.
A animacao SVG e o historico textual consomem os mesmos eventos.

## Prim-Dijkstra

O grafo e ponderado e nao direcionado. `GrafoVisual` produz uma lista de
adjacencia em que cada aresta aparece nos dois sentidos.

O algoritmo usa:

```text
chave[v]    menor peso conhecido para conectar v a arvore
pai[v]      vertice que conectara v
naArvore[v] indica se v ja foi inserido definitivamente
```

A atualizacao central e:

```javascript
if (!naArvore.get(v) && peso < chave.get(v)) {
    chave.set(v, peso);
    pai.set(v, u);
}
```

Nao existe `distancia[u] + peso`. Essa soma pertence ao Dijkstra de caminhos
minimos.

A escolha do proximo vertice usa busca linear. A complexidade do calculo e
`O(V² + E)`, frequentemente apresentada como `O(V²)`.

## Execucao progressiva

Ao executar, o algoritmo retorna:

```javascript
{
    conectado,
    custoTotal,
    raizId,
    paisPorId,
    pesosPorId,
    arestasArvore,
    passos
}
```

O historico registra:

- inicio;
- vertice selecionado;
- vertice confirmado;
- aresta analisada;
- chave atualizada;
- aresta rejeitada;
- fim da iteracao;
- grafo desconectado;
- resultado final.

Cada passo guarda um snapshot de `chave`, `pai`, `naArvore`, custo parcial,
vertices inseridos e arestas confirmadas.

Controles disponiveis:

- reproduzir e pausar;
- passo anterior e proximo;
- reiniciar;
- ir ao resultado;
- velocidades lenta, normal e rapida.

Enquanto a execucao esta reproduzindo ou pausada, a edicao do grafo fica
bloqueada. Ao concluir, o usuario pode editar novamente. Qualquer alteracao
invalida o resultado e o historico anteriores.

## Interface

A aplicacao permite:

- criar e mover vertices;
- criar, editar e excluir arestas;
- usar pesos positivos, zero e negativos;
- escolher o vertice inicial;
- carregar o exemplo de cinco vertices;
- acompanhar o SVG e o historico textual;
- consultar `chave`, `pai` e `naArvore`;
- detectar grafo desconectado;
- recalcular depois de alterar um peso.

O limite visual e de 100 vertices. O modulo `Prim.js` nao possui um limite
artificial proprio.

## Testes

```bash
make test
make check
```

Os testes cobrem:

- grafo principal com custo 9;
- grafo desconectado;
- um e dois vertices;
- peso zero e negativo;
- pesos iguais;
- vertice inicial invalido;
- IDs esparsos;
- exatamente `V - 1` arestas;
- diferenca entre Prim e Dijkstra;
- snapshots imutaveis;
- eventos do historico;
- limite de 100 vertices;
- navegacao e bloqueio do controlador de execucao.

## Execucao

```bash
cd "/home/lazyboy/programacao /Prim-Djisktra/Prim_web_v1"
make test
make serve
```

Por padrao:

```text
http://localhost:8001
```

Para usar outra porta:

```bash
make serve PORT=9000
```
